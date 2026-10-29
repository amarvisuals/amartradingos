import os
import time
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from services.api.config import get_settings
from database.models import (
    TradingAccount,
    TradingDeal,
    TradingOrder,
    AccountSnapshot,
    MT5TerminalState,
    SyncCursor,
    AuditEvent,
    generate_uuid,
    utc_now,
)
from shared.schemas.mt5 import MT5StatusResponse, MT5SyncResponse

# Try importing official MetaTrader5 safely
try:
    import MetaTrader5 as mt5
    MT5_AVAILABLE = True
except ImportError:
    mt5 = None
    MT5_AVAILABLE = False


def mask_login(login: Optional[str]) -> Optional[str]:
    if not login:
        return None
    s = str(login)
    if len(s) <= 4:
        return "****"
    return s[:2] + "****" + s[-2:]


def get_terminal_status() -> MT5StatusResponse:
    settings = get_settings()

    # CRITICAL SAFETY ASSERTIONS
    assert not settings.LIVE_EXECUTION_ENABLED, "Live execution is strictly disabled."
    assert settings.MT5_READ_ONLY, "MT5 connector must remain in read-only mode."

    if not MT5_AVAILABLE:
        return MT5StatusResponse(
            mt5_package_installed=False,
            mt5_enabled=settings.MT5_ENABLED,
            mt5_read_only=settings.MT5_READ_ONLY,
            live_execution_enabled=settings.LIVE_EXECUTION_ENABLED,
            terminal_connected=False,
            last_error="MetaTrader5 Python library is not installed or unavailable."
        )

    if not settings.MT5_ENABLED:
        return MT5StatusResponse(
            mt5_package_installed=True,
            mt5_enabled=False,
            mt5_read_only=settings.MT5_READ_ONLY,
            live_execution_enabled=settings.LIVE_EXECUTION_ENABLED,
            terminal_connected=False,
            last_error="MT5 integration is disabled in settings (MT5_ENABLED=false)."
        )

    # If enabled, probe read-only terminal_info
    initialized = mt5.initialize()
    if not initialized:
        err = mt5.last_error()
        return MT5StatusResponse(
            mt5_package_installed=True,
            mt5_enabled=True,
            mt5_read_only=True,
            live_execution_enabled=False,
            terminal_connected=False,
            last_error=f"MT5 terminal failed to initialize: {err}"
        )

    try:
        t_info = mt5.terminal_info()
        acc_info = mt5.account_info()

        server = acc_info.server if acc_info else None
        login = str(acc_info.login) if acc_info else None
        currency = acc_info.currency if acc_info else None
        build = t_info.build if t_info else None
        path = t_info.path if t_info else None

        return MT5StatusResponse(
            mt5_package_installed=True,
            mt5_enabled=True,
            mt5_read_only=True,
            live_execution_enabled=False,
            terminal_connected=True,
            terminal_build=build,
            terminal_path=path,
            connected_server=server,
            connected_login_masked=mask_login(login),
            account_currency=currency,
            last_ping_at=utc_now(),
        )
    finally:
        mt5.shutdown()


def sync_mt5_read_only(account_id: str, db: Session, force_verify: bool = True) -> MT5SyncResponse:
    settings = get_settings()

    # Non-negotiable safety guard
    if settings.LIVE_EXECUTION_ENABLED:
        raise PermissionError("Live execution enabled violation: live orders are prohibited.")
    if not settings.MT5_READ_ONLY:
        raise PermissionError("MT5 read-only flag must be True.")

    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise ValueError("Trading account not found.")

    if not MT5_AVAILABLE:
        raise RuntimeError("MetaTrader5 package is not available.")

    if not settings.MT5_ENABLED:
        raise RuntimeError("MT5 connector is disabled in configuration. Set MT5_ENABLED=true in .env to allow read-only sync.")

    start_time = time.time()

    if not mt5.initialize():
        err = mt5.last_error()
        raise RuntimeError(f"Failed to connect to MT5 terminal: {err}")

    try:
        acc_info = mt5.account_info()
        if not acc_info:
            raise RuntimeError("Could not retrieve account_info from MT5 terminal.")

        connected_server = str(acc_info.server)
        connected_login = str(acc_info.login)

        # STRICT IDENTITY VERIFICATION: Do not attach data to wrong account
        if force_verify and account.login:
            if str(account.login) != connected_login:
                raise ValueError(
                    f"IDENTITY MISMATCH ERROR: MT5 Terminal is logged into {connected_server}:{connected_login}, "
                    f"but target account is {account.account_label} (Login: {account.login}). "
                    "Sync refused to prevent data corruption."
                )

        # 1. Capture snapshot (read-only)
        bal = Decimal(str(acc_info.balance))
        eq = Decimal(str(acc_info.equity))
        margin = Decimal(str(acc_info.margin))
        free_margin = Decimal(str(acc_info.margin_free))
        floating_pl = eq - bal

        positions = mt5.positions_get() or ()
        open_count = len(positions)

        snapshot = AccountSnapshot(
            id=generate_uuid(),
            account_id=account.id,
            timestamp=utc_now(),
            balance=bal,
            equity=eq,
            margin=margin,
            free_margin=free_margin,
            floating_pl=floating_pl,
            open_positions_count=open_count,
            is_reliable=True,
            source="mt5_sync"
        )
        db.add(snapshot)

        # Update account balances
        account.current_balance = bal
        account.current_equity = eq
        account.is_mt5_linked = True

        # 2. Sync deals (read-only history_deals_get)
        # Check sync cursor for safe watermark
        cursor = db.query(SyncCursor).filter(SyncCursor.account_id == account.id).first()
        if not cursor:
            cursor = SyncCursor(
                id=generate_uuid(),
                account_id=account.id,
                watermark_timestamp=utc_now() - timedelta(days=90)
            )
            db.add(cursor)
            db.flush()

        from_date = cursor.watermark_timestamp or (utc_now() - timedelta(days=90))
        to_date = utc_now() + timedelta(days=1)

        deals = mt5.history_deals_get(from_date, to_date) or ()
        existing_tickets = {
            r[0] for r in db.query(TradingDeal.deal_ticket).filter(TradingDeal.account_id == account.id).all()
        }

        deals_synced = 0
        latest_deal_time = cursor.last_deal_time
        for d in deals:
            ticket = str(d.ticket)
            if ticket in existing_tickets:
                continue

            deal_time = datetime.fromtimestamp(d.time, tz=timezone.utc)
            symbol = d.symbol or "BALANCE"
            deal_type_str = "BUY" if d.type == 0 else "SELL" if d.type == 1 else "BALANCE"
            entry_type_str = "IN" if d.entry == 0 else "OUT" if d.entry == 1 else "INOUT"

            new_deal = TradingDeal(
                id=generate_uuid(),
                account_id=account.id,
                deal_ticket=ticket,
                order_ticket=str(d.order) if d.order else None,
                position_id=str(d.position_id) if d.position_id else None,
                time=deal_time,
                symbol=symbol,
                deal_type=deal_type_str,
                entry_type=entry_type_str,
                volume=Decimal(str(d.volume)),
                price=Decimal(str(d.price)),
                commission=Decimal(str(d.commission)),
                swap=Decimal(str(d.swap)),
                fee=Decimal(str(d.fee)),
                profit=Decimal(str(d.profit)),
                comment=d.comment,
                magic=d.magic,
                source="mt5_sync",
            )
            db.add(new_deal)
            deals_synced += 1

            if latest_deal_time is None or deal_time > latest_deal_time:
                latest_deal_time = deal_time

        cursor.watermark_timestamp = utc_now()
        cursor.last_deal_time = latest_deal_time
        cursor.updated_at = utc_now()

        duration_ms = int((time.time() - start_time) * 1000)

        # Audit event
        audit = AuditEvent(
            id=generate_uuid(),
            entity_type="TradingAccount",
            entity_id=account.id,
            action="MT5_SYNC_READONLY",
            actor="MT5_CONNECTOR",
            details_json=f'{{"deals_synced": {deals_synced}, "balance": "{bal}", "equity": "{eq}", "duration_ms": {duration_ms}}}',
            timestamp=utc_now()
        )
        db.add(audit)

        db.commit()

        return MT5SyncResponse(
            success=True,
            account_id=account.id,
            server=connected_server,
            login_masked=mask_login(connected_login),
            deals_synced=deals_synced,
            orders_synced=0,
            snapshots_created=1,
            duration_ms=duration_ms,
            message="Read-only sync completed successfully."
        )
    finally:
        mt5.shutdown()

