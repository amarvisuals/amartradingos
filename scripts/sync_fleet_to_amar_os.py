"""
Amar Trading OS — Multi-Account Fleet Synchronizer Bridge
Synchronizes live telemetry and journals from the 6-Account Prop Firm Fleet into Amar Trading OS SQLite/PostgreSQL database.
"""

import os
import sys
import json
import csv
import glob
from decimal import Decimal
from datetime import datetime, timezone
import uuid

# Add project root to sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from database.connection import get_db, engine, Base
from database.models import (
    TradingFirm,
    TradingAccount,
    AccountRule,
    AccountSnapshot,
    TradingPosition,
    TradingDeal,
    BotAssignment,
    AuditEvent
)

FLEET_DIR = r"C:\Users\HP\.gemini\antigravity-ide\scratch\forex-prop-bot"

FLEET_CONFIGS = {
    1: {
        "login": "286969",
        "label": "NYS $10k Megatrend PRO (#286969)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Phase 1",
        "account_type": "Evaluation",
        "target_amount": 825.0,
        "target_pct": 8.25,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "smc_trades_journal.csv",
        "strategy": "Megatrend Continuation PRO",
        "consistency": "Standard evaluation rule"
    },
    2: {
        "login": "286968",
        "label": "NYS $10k Dual-Alpha PRO (#286968)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Phase 1",
        "account_type": "Evaluation",
        "target_amount": 825.0,
        "target_pct": 8.25,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "smc_trades_journal_acc2.csv",
        "strategy": "Dual-Alpha Momentum & Liquidity PRO",
        "consistency": "Standard evaluation rule"
    },
    3: {
        "login": "286967",
        "label": "NYS $10k Break & Retest PRO (#286967)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Phase 1",
        "account_type": "Evaluation",
        "target_amount": 825.0,
        "target_pct": 8.25,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "smc_trades_journal_acc3.csv",
        "strategy": "Institutional Break & Retest PRO",
        "consistency": "Standard evaluation rule"
    },
    4: {
        "login": "286966",
        "label": "NYS $10k Price-Time-Liquidity PRO (#286966)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Phase 1",
        "account_type": "Evaluation",
        "target_amount": 825.0,
        "target_pct": 8.25,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "smc_trades_journal_acc4.csv",
        "strategy": "Price-Time-Liquidity PRO",
        "consistency": "Standard evaluation rule"
    },
    5: {
        "login": "286965",
        "label": "NYS $10k 24x5 Macro Sniper (#286965)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Phase 1",
        "account_type": "Evaluation",
        "target_amount": 825.0,
        "target_pct": 8.25,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "acc5_xauusd_trades.csv",
        "strategy": "24x5 Macro Sniper PRO",
        "consistency": "Standard evaluation rule"
    },
    6: {
        "login": "286991",
        "label": "NYS $10k Instant Funded 7-Day (#286991)",
        "server": "NYSMarketsLtd-trade",
        "phase": "Instant Funded Live",
        "account_type": "Funded",
        "target_amount": 200.0,
        "target_pct": 2.0,
        "daily_loss": 300.0,
        "max_loss": 500.0,
        "journal_csv": "smc_trades_journal_acc6.csv",
        "strategy": "NYS Instant 7-Day Payout Engine",
        "consistency": "15% daily profit cap (~$28/day); 7 qualified days (min $25/day) for $200 payout with 80% split ($160 net)"
    }
}


def sync_fleet(db_session=None):
    """
    Executes synchronization of fleet accounts into Amar Trading OS.
    Can be run standalone or called by FastAPI endpoint.
    """
    close_session = False
    if db_session is None:
        db_gen = get_db()
        db = next(db_gen)
        close_session = True
    else:
        db = db_session

    now = datetime.now(timezone.utc)
    summary = {
        "status": "success",
        "timestamp": now.isoformat(),
        "synced_accounts": 0,
        "total_balance": 0.0,
        "total_equity": 0.0,
        "total_floating_pnl": 0.0,
        "open_positions": 0,
        "accounts": []
    }

    try:
        # 1. Ensure NYS Markets Firm exists
        firm = db.query(TradingFirm).filter(TradingFirm.name == "NYS Markets").first()
        if not firm:
            firm = TradingFirm(
                id=str(uuid.uuid4()),
                name="NYS Markets",
                website="https://nysmarkets.com",
                description="Proprietary Trading Firm providing Evaluation Challenges and Instant Funded Accounts with MetaTrader 5."
            )
            db.add(firm)
            db.commit()
            db.refresh(firm)

        for acc_num, cfg in FLEET_CONFIGS.items():
            status_file = os.path.join(FLEET_DIR, f"acc{acc_num}_live_status.json")
            data = {}
            if os.path.exists(status_file):
                try:
                    with open(status_file, "r", encoding="utf-8") as f:
                        data = json.load(f)
                except Exception as e:
                    print(f"Warning reading {status_file}: {e}")

            balance = float(data.get("balance", 10000.0))
            equity = float(data.get("equity", balance))
            floating_pnl = float(data.get("floating_pnl", 0.0))
            open_trades = int(data.get("open_trades", len(data.get("positions", []))))

            summary["total_balance"] += balance
            summary["total_equity"] += equity
            summary["total_floating_pnl"] += floating_pnl
            summary["open_positions"] += open_trades

            # Find or create account
            account = db.query(TradingAccount).filter(TradingAccount.login == cfg["login"]).first()
            if not account:
                account = TradingAccount(
                    id=str(uuid.uuid4()),
                    firm_id=firm.id,
                    account_label=cfg["label"],
                    login=cfg["login"],
                    server=cfg["server"],
                    currency="USD",
                    starting_balance=Decimal("10000.0000"),
                    current_balance=Decimal(str(balance)),
                    current_equity=Decimal(str(equity)),
                    current_phase=cfg["phase"],
                    account_type=cfg["account_type"],
                    challenge_start_date=now,
                    is_mt5_linked=True,
                    is_archived=False,
                    notes=f"Managed by {cfg['strategy']}. Real-time fleet telemetry sync."
                )
                db.add(account)
                db.commit()
                db.refresh(account)
            else:
                account.current_balance = Decimal(str(balance))
                account.current_equity = Decimal(str(equity))
                account.current_phase = cfg["phase"]
                account.account_label = cfg["label"]
                account.is_mt5_linked = True
                account.is_archived = False
                account.updated_at = now

            # Ensure AccountRule exists
            rule = db.query(AccountRule).filter(AccountRule.account_id == account.id).first()
            if not rule:
                rule = AccountRule(
                    id=str(uuid.uuid4()),
                    account_id=account.id,
                    profit_target_pct=Decimal(str(cfg["target_pct"])),
                    profit_target_amount=Decimal(str(cfg["target_amount"])),
                    daily_loss_limit_pct=Decimal("3.0"),
                    daily_loss_limit_amount=Decimal(str(cfg["daily_loss"])),
                    max_loss_limit_pct=Decimal("5.0"),
                    max_loss_limit_amount=Decimal(str(cfg["max_loss"])),
                    daily_drawdown_type="balance_based",
                    max_drawdown_type="trailing_equity",
                    daily_reset_hour_utc=21,
                    min_trading_days=7 if acc_num == 6 else 0,
                    max_trading_days=0,
                    consistency_rule_desc=cfg["consistency"],
                    payout_frequency_days=7 if acc_num == 6 else 14
                )
                db.add(rule)
            else:
                rule.profit_target_amount = Decimal(str(cfg["target_amount"]))
                rule.profit_target_pct = Decimal(str(cfg["target_pct"]))
                rule.daily_loss_limit_amount = Decimal(str(cfg["daily_loss"]))
                rule.max_loss_limit_amount = Decimal(str(cfg["max_loss"]))
                rule.consistency_rule_desc = cfg["consistency"]
                rule.daily_reset_hour_utc = 21

            # Snapshot
            snapshot = AccountSnapshot(
                id=str(uuid.uuid4()),
                account_id=account.id,
                timestamp=now,
                balance=Decimal(str(balance)),
                equity=Decimal(str(equity)),
                margin=Decimal("0.0"),
                free_margin=Decimal(str(data.get("free_margin", balance))),
                floating_pl=Decimal(str(floating_pnl)),
                open_positions_count=open_trades,
                is_reliable=True,
                source="fleet_telemetry"
            )
            db.add(snapshot)

            # Sync open positions
            # Mark old open positions as closed if no longer present
            positions_data = data.get("positions", [])
            active_tickets = {str(p.get("ticket")) for p in positions_data if p.get("ticket")}

            existing_open = db.query(TradingPosition).filter(
                TradingPosition.account_id == account.id,
                TradingPosition.status == "OPEN"
            ).all()

            for old_pos in existing_open:
                if old_pos.position_id not in active_tickets:
                    old_pos.status = "CLOSED"
                    old_pos.close_time = now

            # Insert/update active positions
            for pos in positions_data:
                ticket_str = str(pos.get("ticket", ""))
                if not ticket_str:
                    continue
                pos_obj = db.query(TradingPosition).filter(
                    TradingPosition.account_id == account.id,
                    TradingPosition.position_id == ticket_str
                ).first()

                vol = Decimal(str(pos.get("volume", 0.01)))
                p_open = Decimal(str(pos.get("price_open", 0.0)))
                p_curr = Decimal(str(pos.get("price_current", p_open)))
                p_sl = Decimal(str(pos.get("sl", 0.0))) if pos.get("sl") else Decimal("0.0")
                p_tp = Decimal(str(pos.get("tp", 0.0))) if pos.get("tp") else Decimal("0.0")
                prof = Decimal(str(pos.get("profit", 0.0)))

                if not pos_obj:
                    pos_obj = TradingPosition(
                        id=str(uuid.uuid4()),
                        account_id=account.id,
                        position_id=ticket_str,
                        symbol=pos.get("symbol", "UNKNOWN"),
                        direction=pos.get("type", "BUY"),
                        volume=vol,
                        open_time=now,
                        open_price=p_open,
                        close_price=p_curr,
                        stop_loss=p_sl,
                        take_profit=p_tp,
                        gross_profit=prof,
                        net_profit=prof,
                        status="OPEN",
                        source="fleet_telemetry"
                    )
                    db.add(pos_obj)
                else:
                    pos_obj.close_price = p_curr
                    pos_obj.stop_loss = p_sl
                    pos_obj.take_profit = p_tp
                    pos_obj.gross_profit = prof
                    pos_obj.net_profit = prof
                    pos_obj.status = "OPEN"

            # Ingest journal CSV deals
            csv_path = os.path.join(FLEET_DIR, cfg["journal_csv"])
            if os.path.exists(csv_path):
                try:
                    with open(csv_path, "r", encoding="utf-8") as f:
                        lines = [line.strip() for line in f if line.strip()]
                    if lines:
                        header = [c.strip().lower() for c in lines[0].split(",")]
                        for row_idx, line in enumerate(lines[1:]):
                            parts = [p.strip() for p in line.split(",")]
                            if not parts or len(parts) < 4:
                                continue
                            
                            # Detect if ticket was prepended before date
                            # Normal header: date, time, symbol, action, lots... (or Ticket, OpenTimeUTC...)
                            if parts[0].isdigit() and len(parts) == len(header) + 1:
                                raw_ticket = parts[0]
                                row_parts = parts[1:]
                                row_map = dict(zip(header, row_parts))
                            else:
                                row_map = dict(zip(header, parts))
                                raw_ticket = row_map.get("ticket") or f"csv_{acc_num}_{row_idx}"

                            date_val = row_map.get("date") or row_map.get("date_utc")
                            time_val = row_map.get("time") or row_map.get("time_utc")
                            close_time_val = row_map.get("closetimeutc") or row_map.get("close_time")
                            open_time_val = row_map.get("opentimeutc") or row_map.get("open_time")

                            if close_time_val:
                                deal_time_str = close_time_val
                            elif open_time_val:
                                deal_time_str = open_time_val
                            elif date_val and time_val:
                                deal_time_str = f"{date_val} {time_val}"
                            elif date_val:
                                deal_time_str = date_val
                            else:
                                deal_time_str = now.isoformat()

                            symbol = row_map.get("symbol") or "FOREX"
                            action = row_map.get("side") or row_map.get("action") or "TRADE"
                            vol_raw = row_map.get("lots") or row_map.get("volume") or "0.01"
                            pnl_raw = row_map.get("netpnl") or row_map.get("pnl_usd") or row_map.get("profit") or "0.0"

                            try:
                                vol_val = float(vol_raw)
                            except Exception:
                                vol_val = 0.01

                            try:
                                pnl_val = float(pnl_raw)
                            except Exception:
                                pnl_val = 0.0

                            unique_deal_ticket = f"{raw_ticket}_{row_idx}"

                            try:
                                clean_dt = deal_time_str.strip().replace("Z", "").replace("/", "-")
                                if " " in clean_dt and "T" not in clean_dt:
                                    deal_time = datetime.strptime(clean_dt.split(".")[0], "%Y-%m-%d %H:%M:%S")
                                elif "T" in clean_dt:
                                    deal_time = datetime.fromisoformat(clean_dt)
                                else:
                                    deal_time = datetime.strptime(clean_dt[:10], "%Y-%m-%d")
                            except Exception:
                                deal_time = now

                            exists = db.query(TradingDeal).filter(
                                TradingDeal.account_id == account.id,
                                TradingDeal.deal_ticket == unique_deal_ticket
                            ).first()

                            if exists:
                                exists.time = deal_time
                            else:
                                deal_obj = TradingDeal(
                                    id=str(uuid.uuid4()),
                                    account_id=account.id,
                                    deal_ticket=unique_deal_ticket,
                                    order_ticket=str(raw_ticket),
                                    position_id=str(raw_ticket),
                                    time=deal_time,
                                    symbol=symbol.upper(),
                                    deal_type=action.upper(),
                                    entry_type="OUT",
                                    volume=Decimal(str(vol_val)),
                                    price=Decimal("0.0"),
                                    commission=Decimal("0.0"),
                                    swap=Decimal("0.0"),
                                    fee=Decimal("0.0"),
                                    profit=Decimal(str(pnl_val)),
                                    comment=f"Synced from {cfg['journal_csv']}",
                                    magic=1000 + acc_num,
                                    source="fleet_journal_csv"
                                )
                                db.add(deal_obj)
                except Exception as e:
                    print(f"Error parsing CSV {csv_path}: {e}")

            db.commit()

            summary["synced_accounts"] += 1
            summary["accounts"].append({
                "account": cfg["login"],
                "label": cfg["label"],
                "bot": cfg["strategy"],
                "phase": cfg["phase"],
                "balance": balance,
                "equity": equity,
                "floating_pnl": floating_pnl,
                "open_trades": open_trades
            })

        print(f"Successfully synced {summary['synced_accounts']} accounts into Amar Trading OS database.")
        return summary

    except Exception as e:
        db.rollback()
        print(f"Error during fleet sync: {e}")
        import traceback
        traceback.print_exc()
        summary["status"] = "error"
        summary["error"] = str(e)
        return summary
    finally:
        if close_session:
            db.close()


if __name__ == "__main__":
    res = sync_fleet()
    print(json.dumps(res, indent=2))
