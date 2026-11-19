from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from database.models import TradingAccount, AccountRule, AccountSnapshot, TradingDeal, TradingPosition
from shared.schemas.risk import AccountRiskAnalysisOut


def to_utc_aware(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def calculate_account_risk(account: TradingAccount, db: Session) -> AccountRiskAnalysisOut:
    now = datetime.now(timezone.utc)
    rules = account.rules
    # NOTE: For trailing high-water mark accuracy, we load ALL snapshots.
    # The limit was previously 10 which would understate max drawdown for long-running accounts.
    snapshots = db.query(AccountSnapshot).filter(
        AccountSnapshot.account_id == account.id
    ).order_by(AccountSnapshot.timestamp.desc()).all()

    last_snapshot = snapshots[0] if snapshots else None

    # Stale threshold: if MT5 linked and no snapshot in > 10 minutes, or manual > 48h
    is_stale = False
    warning_notes: List[str] = []

    snap_time = to_utc_aware(last_snapshot.timestamp) if last_snapshot else None

    if last_snapshot is None:
        is_stale = True
        warning_notes.append("No recorded snapshots found for account. Using current ledger values.")
    elif account.is_mt5_linked and snap_time and (now - snap_time) > timedelta(minutes=15):
        is_stale = True
        warning_notes.append(f"MT5 snapshot is stale (last recorded at {snap_time.strftime('%Y-%m-%d %H:%M:%S UTC')}).")

    starting_balance = Decimal(str(account.starting_balance))
    current_balance = Decimal(str(account.current_balance))
    current_equity = Decimal(str(account.current_equity))

    # Daily reset window (default UTC midnight)
    reset_hour = rules.daily_reset_hour_utc if rules else 0
    today_reset = now.replace(hour=reset_hour, minute=0, second=0, microsecond=0)
    if now < today_reset:
        today_reset -= timedelta(days=1)

    today_reset_naive = today_reset.replace(tzinfo=None)

    # Find snapshot closest to today's reset time
    reset_snapshot = db.query(AccountSnapshot).filter(
        AccountSnapshot.account_id == account.id,
        (AccountSnapshot.timestamp <= today_reset) | (AccountSnapshot.timestamp <= today_reset_naive)
    ).order_by(AccountSnapshot.timestamp.desc()).first()

    if reset_snapshot:
        daily_starting_equity = Decimal(str(reset_snapshot.equity))
    else:
        # Fallback to starting balance if created today or no prior snapshot
        daily_starting_equity = starting_balance

    daily_loss_type = rules.daily_drawdown_type if rules else "balance_based"
    max_loss_type = rules.max_drawdown_type if rules else "static"

    # Daily drawdown calculation
    if daily_loss_type == "equity_based":
        daily_drawdown_amount = max(Decimal("0.0"), daily_starting_equity - current_equity)
        formula_str = "Daily Drawdown = max(0, Daily Starting Equity - Current Equity)"
    else:
        # balance_based
        daily_drawdown_amount = max(Decimal("0.0"), daily_starting_equity - current_balance)
        formula_str = "Daily Drawdown = max(0, Daily Starting Balance - Current Balance)"

    daily_loss_limit_amount = Decimal(str(rules.daily_loss_limit_amount)) if rules else starting_balance * Decimal("0.05")
    daily_loss_limit_pct = Decimal(str(rules.daily_loss_limit_pct)) if rules else Decimal("5.0")
    daily_drawdown_pct = (daily_drawdown_amount / daily_starting_equity * Decimal("100.0")) if daily_starting_equity > 0 else Decimal("0.0")

    daily_loss_remaining = max(Decimal("0.0"), daily_loss_limit_amount - daily_drawdown_amount)
    daily_loss_usage_pct = (daily_drawdown_amount / daily_loss_limit_amount * Decimal("100.0")) if daily_loss_limit_amount > 0 else Decimal("0.0")

    # Max drawdown calculation
    max_loss_limit_amount = Decimal(str(rules.max_loss_limit_amount)) if rules else starting_balance * Decimal("0.10")
    max_loss_limit_pct = Decimal(str(rules.max_loss_limit_pct)) if rules else Decimal("10.0")

    if max_loss_type == "static":
        max_drawdown_amount = max(Decimal("0.0"), starting_balance - current_equity)
    else:
        # High-water mark trailing
        max_recorded_equity = starting_balance
        for s in snapshots:
            eq = Decimal(str(s.equity))
            if eq > max_recorded_equity:
                max_recorded_equity = eq
        max_drawdown_amount = max(Decimal("0.0"), max_recorded_equity - current_equity)

    max_drawdown_pct = (max_drawdown_amount / starting_balance * Decimal("100.0")) if starting_balance > 0 else Decimal("0.0")
    max_loss_remaining = max(Decimal("0.0"), max_loss_limit_amount - max_drawdown_amount)
    max_loss_usage_pct = (max_drawdown_amount / max_loss_limit_amount * Decimal("100.0")) if max_loss_limit_amount > 0 else Decimal("0.0")

    # Open positions exposure and breach calculation
    open_positions = db.query(TradingPosition).filter(
        TradingPosition.account_id == account.id,
        TradingPosition.status == "OPEN"
    ).all()
    open_positions_count = len(open_positions)
    open_lots_total = sum((p.volume for p in open_positions), Decimal("0.0"))

    # Buffer until daily breach in dollars
    breach_buffer_dollars = min(daily_loss_remaining, max_loss_remaining)
    breach_summary_text = None
    if open_positions_count > 0 and open_lots_total > Decimal("0.0"):
        # For gold / metals: $buffer / (lots * 100) = adverse price movement until breach
        adverse_pts = breach_buffer_dollars / (open_lots_total * Decimal("100.0"))
        breach_summary_text = f"An adverse move of ~${adverse_pts.quantize(Decimal('0.01'))} across {open_lots_total} lots will breach the daily drawdown limit."
    elif breach_buffer_dollars > Decimal("0.0"):
        breach_summary_text = f"${breach_buffer_dollars.quantize(Decimal('0.01'))} dollar drawdown allowance remaining before breach."
    else:
        breach_summary_text = "Drawdown allowance depleted. Account is in breach state."

    # Determine status level
    if is_stale:
        risk_level = "STALE"
    elif daily_drawdown_amount >= daily_loss_limit_amount or max_drawdown_amount >= max_loss_limit_amount:
        risk_level = "BREACHED"
        warning_notes.append("Account has exceeded prop firm loss limit thresholds.")
    elif daily_loss_usage_pct >= Decimal("80.0") or max_loss_usage_pct >= Decimal("80.0"):
        risk_level = "CRITICAL"
        warning_notes.append("Loss usage is above 80% of allowed limit. Extreme caution advised.")
    elif daily_loss_usage_pct >= Decimal("50.0") or max_loss_usage_pct >= Decimal("50.0"):
        risk_level = "WARNING"
        warning_notes.append("Loss usage is above 50% of daily or maximum limit.")
    else:
        risk_level = "SAFE"

    return AccountRiskAnalysisOut(
        account_id=account.id,
        account_label=account.account_label,
        currency=account.currency,
        starting_balance=starting_balance,
        current_balance=current_balance,
        current_equity=current_equity,
        daily_starting_equity=daily_starting_equity,
        daily_drawdown_amount=daily_drawdown_amount.quantize(Decimal("0.01")),
        daily_drawdown_pct=daily_drawdown_pct.quantize(Decimal("0.01")),
        daily_loss_limit_amount=daily_loss_limit_amount.quantize(Decimal("0.01")),
        daily_loss_limit_pct=daily_loss_limit_pct.quantize(Decimal("0.01")),
        daily_loss_remaining_amount=daily_loss_remaining.quantize(Decimal("0.01")),
        daily_loss_usage_pct=daily_loss_usage_pct.quantize(Decimal("0.01")),
        max_drawdown_amount=max_drawdown_amount.quantize(Decimal("0.01")),
        max_drawdown_pct=max_drawdown_pct.quantize(Decimal("0.01")),
        max_loss_limit_amount=max_loss_limit_amount.quantize(Decimal("0.01")),
        max_loss_limit_pct=max_loss_limit_pct.quantize(Decimal("0.01")),
        max_loss_remaining_amount=max_loss_remaining.quantize(Decimal("0.01")),
        max_loss_usage_pct=max_loss_usage_pct.quantize(Decimal("0.01")),
        drawdown_basis_formula=formula_str,
        last_snapshot_time=last_snapshot.timestamp if last_snapshot else None,
        is_reliable=not is_stale,
        risk_level=risk_level,
        warning_notes=warning_notes,
        open_positions_count=open_positions_count,
        open_lots_total=open_lots_total.quantize(Decimal("0.01")),
        breach_buffer_dollars=breach_buffer_dollars.quantize(Decimal("0.01")),
        breach_summary_text=breach_summary_text,
    )

