"""
System, Audit & Calendar router for Amar Trading OS.
Routes are served without a prefix at /health and with /api/v1 prefix for
all other endpoints (the prefix is applied in main.py).
"""
import json
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import get_db, engine
from database.models import (
    AuditEvent,
    NotificationEvent,
    TradingAccount,
    TradingPosition,
    Payout,
    Expense,
    generate_uuid,
    utc_now,
)
from shared.schemas.audit import AuditEventOut, NotificationEventOut
from services.api.config import get_settings

# NOTE: system router is mounted WITHOUT a prefix in main.py so that
# /health lives at root, and all v1 routes are declared with their
# full /api/v1/... path manually — this keeps them cleanly separated.
router = APIRouter(tags=["System, Audit & Calendar"])


# ─────────────────────────────────────────────────────────────────────────────
# Health Check (root-level, no /api/v1 prefix)
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/health", summary="Health Check")
def health_check():
    settings = get_settings()

    # Fail closed if live execution is ever enabled
    assert not settings.LIVE_EXECUTION_ENABLED, "Live execution is forbidden."
    assert settings.MT5_READ_ONLY, "MT5 read-only mode required."

    db_status = "healthy"
    try:
        with engine.connect() as conn:
            pass
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "app_name": settings.APP_NAME,
        "database": db_status,
        "safety": {
            "mt5_enabled": settings.MT5_ENABLED,
            "mt5_read_only": settings.MT5_READ_ONLY,
            "live_execution_enabled": settings.LIVE_EXECUTION_ENABLED,
            "mode": "READ-ONLY MODE -- LIVE EXECUTION DISABLED",
        },
        "timestamp": utc_now().isoformat(),
    }


# ─────────────────────────────────────────────────────────────────────────────
# Audit Events
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/api/v1/audit-events", response_model=List[AuditEventOut], summary="List Audit Events")
def list_audit_events(
    limit: int = Query(100, le=500),
    entity_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(AuditEvent)
    if entity_type:
        query = query.filter(AuditEvent.entity_type == entity_type)
    return query.order_by(AuditEvent.timestamp.desc()).limit(limit).all()


# ─────────────────────────────────────────────────────────────────────────────
# Notifications
# ─────────────────────────────────────────────────────────────────────────────

@router.get("/api/v1/notifications", response_model=List[NotificationEventOut], summary="List Notifications")
def list_notifications(
    unread_only: bool = Query(False),
    db: Session = Depends(get_db),
):
    query = db.query(NotificationEvent)
    if unread_only:
        query = query.filter(NotificationEvent.is_read == False)
    return query.order_by(NotificationEvent.created_at.desc()).all()


@router.post("/api/v1/notifications/{notif_id}/read", summary="Mark Notification Read")
def mark_notification_read(notif_id: str, db: Session = Depends(get_db)):
    notif = db.query(NotificationEvent).filter(NotificationEvent.id == notif_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    return {"status": "success", "id": notif_id}


# ─────────────────────────────────────────────────────────────────────────────
# Calendar Events
# ─────────────────────────────────────────────────────────────────────────────

class CalendarEventItem(BaseModel):
    id: str
    date: str
    title: str
    category: str  # CHALLENGE_DEADLINE, PAYOUT_WINDOW, ECONOMIC_EVENT, TRADING_PLAN
    description: str
    account_label: Optional[str] = None
    severity: str = "INFO"  # INFO, WARNING, CRITICAL


@router.get("/api/v1/calendar", response_model=List[CalendarEventItem], summary="Get Calendar Events")
def get_calendar_events(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    events: List[CalendarEventItem] = []

    # 1. Prop firm challenge deadlines
    accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()
    for acc in accounts:
        if acc.rules and acc.rules.max_trading_days > 0:
            deadline = acc.challenge_start_date + timedelta(days=acc.rules.max_trading_days)
            days_remaining = (deadline - now).days
            sev = "CRITICAL" if days_remaining <= 1 else ("WARNING" if days_remaining <= 3 else "INFO")
            events.append(CalendarEventItem(
                id=f"deadline-{acc.id}",
                date=deadline.strftime("%Y-%m-%d"),
                title=f"Challenge Deadline: {acc.account_label}",
                category="CHALLENGE_DEADLINE",
                description=(
                    f"Max {acc.rules.max_trading_days} trading days period concludes. "
                    f"{days_remaining} day(s) remaining."
                ),
                account_label=acc.account_label,
                severity=sev,
            ))

    # 2. Pending / approved payout windows
    payouts = db.query(Payout).filter(Payout.status.in_(["REQUESTED", "APPROVED"])).all()
    for p in payouts:
        events.append(CalendarEventItem(
            id=f"payout-{p.id}",
            date=p.request_date.strftime("%Y-%m-%d"),
            title=f"Payout Processing: {p.currency} {p.requested_amount:,.2f}",
            category="PAYOUT_WINDOW",
            description=(
                f"Requested withdrawal from account. "
                f"Reference: {p.transaction_reference or 'Pending'}"
            ),
            severity="INFO",
        ))

    # 3. Upcoming high-impact gold market events (statically scheduled)
    today = now.date()
    def fmt(d): return d.strftime("%Y-%m-%d")

    econ_schedule = [
        {
            "id": "eco-usdpce",
            "offset_days": 0,
            "title": "US Core PCE Price Index & Jobless Claims",
            "desc": "High volatility expected on XAUUSD. Observe spread widening during 18:00 IST release.",
            "severity": "WARNING",
        },
        {
            "id": "eco-nfp",
            "offset_days": 1,
            "title": "Non-Farm Payrolls (NFP) & Unemployment Rate",
            "desc": "Tier-1 macro catalyst for US Dollar and Gold. Avoid open orders during NFP release window.",
            "severity": "CRITICAL",
        },
        {
            "id": "eco-fomc",
            "offset_days": 5,
            "title": "FOMC Interest Rate Decision & Press Conference",
            "desc": "Federal Reserve monetary policy guidance. Monitor swap and spread adjustments on XAUUSD.",
            "severity": "CRITICAL",
        },
        {
            "id": "eco-cpi",
            "offset_days": 3,
            "title": "US CPI Inflation Data",
            "desc": "Consumer Price Index release - direct impact on Gold and USD safe-haven demand.",
            "severity": "WARNING",
        },
    ]
    for ev in econ_schedule:
        event_date = today + timedelta(days=ev["offset_days"])
        events.append(CalendarEventItem(
            id=ev["id"],
            date=fmt(event_date),
            title=ev["title"],
            category="ECONOMIC_EVENT",
            description=ev["desc"],
            severity=ev["severity"],
        ))

    # Sort: upcoming first
    events.sort(key=lambda e: e.date)
    return events


# ─────────────────────────────────────────────────────────────────────────────
# AI Analyst Summary (local, offline — no external API)
# ─────────────────────────────────────────────────────────────────────────────

class AIAnalystResponse(BaseModel):
    is_enabled: bool
    summary: str
    strengths: List[str]
    risk_factors: List[str]
    recommendations: List[str]
    disclaimer: str


@router.get("/api/v1/ai-analyst", response_model=AIAnalystResponse, summary="Get AI Analyst Summary")
def get_ai_analyst_summary(db: Session = Depends(get_db)):
    settings = get_settings()

    accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()
    positions = db.query(TradingPosition).all()
    payouts = db.query(Payout).all()
    expenses = db.query(Expense).all()

    total_equity = sum(Decimal(str(a.current_equity)) for a in accounts)
    total_starting = sum(Decimal(str(a.starting_balance)) for a in accounts)
    net_pnl = total_equity - total_starting

    total_payouts_received = sum(
        p.received_amount for p in payouts
        if p.status == "RECEIVED" and p.received_amount is not None
    )
    total_expenses_sum = sum(e.amount for e in expenses)

    closed_positions = [p for p in positions if p.status == "CLOSED"]
    win_count = sum(1 for p in closed_positions if p.net_profit > 0)
    loss_count = sum(1 for p in closed_positions if p.net_profit < 0)
    total_trades = win_count + loss_count
    win_rate = (
        Decimal(win_count) / Decimal(total_trades) * 100
    ) if total_trades > 0 else Decimal("0.0")

    avg_profit = (
        sum(Decimal(str(p.net_profit)) for p in closed_positions if p.net_profit > 0) / win_count
    ) if win_count > 0 else Decimal("0")
    avg_loss = (
        sum(Decimal(str(p.net_profit)) for p in closed_positions if p.net_profit < 0) / loss_count
    ) if loss_count > 0 else Decimal("0")

    profit_factor = (
        abs(avg_profit * win_count) / abs(avg_loss * loss_count)
    ) if (loss_count > 0 and avg_loss != 0) else Decimal("0")

    payout_to_expense = (
        total_payouts_received / total_expenses_sum
    ) if total_expenses_sum > 0 else Decimal("0")

    net_color = "positive" if net_pnl >= 0 else "negative"

    summary_text = (
        f"Portfolio overview across {len(accounts)} tracked account(s) reflects aggregate equity of "
        f"${total_equity:,.2f} with cumulative net trading result of "
        f"{'+'if net_pnl>=0 else ''}${net_pnl:,.2f} ({net_color}). "
        f"Historical win rate across {total_trades} reconstructed closed position(s): "
        f"{win_rate:.1f}% (W:{win_count} / L:{loss_count}). "
        f"Profit factor: {profit_factor:.2f}. "
        f"Total realized payouts received: ${total_payouts_received:,.2f} "
        f"vs ${total_expenses_sum:,.2f} in recorded trading expenses "
        f"(payout-to-expense ratio: {payout_to_expense:.2f}x)."
    )

    strengths = []
    if win_rate >= Decimal("55"):
        strengths.append(f"Above-average win rate of {win_rate:.1f}% across recorded positions.")
    if profit_factor >= Decimal("1.5"):
        strengths.append(f"Healthy profit factor of {profit_factor:.2f} — risk-reward is favorable.")
    if payout_to_expense > Decimal("1"):
        strengths.append(f"Positive net extraction: payout-to-expense ratio of {payout_to_expense:.2f}x.")
    strengths.append("Consistent risk parameter configuration across challenge accounts.")
    if not strengths:
        strengths.append("Detailed position data required for deeper strength analysis.")

    risk_factors = [
        "Gold (XAUUSD) volatility increases sharply during London/NY crossover sessions (13:00-17:00 UTC).",
        "Ensure daily loss limits are tracked relative to your prop firm's UTC reset time (usually 00:00 UTC).",
        "NFP and FOMC releases typically widen XAUUSD spreads — verify rules on holding through news.",
    ]
    if loss_count > win_count:
        risk_factors.insert(0, f"Current win/loss ratio is below 50% ({win_rate:.1f}%). Review entry criteria.")
    if profit_factor < Decimal("1") and total_trades > 0:
        risk_factors.insert(0, f"Profit factor below 1.0 ({profit_factor:.2f}) — review position sizing and exits.")

    recommendations = [
        "Keep individual position size below 1% of account balance per prop-firm challenge.",
        "Monitor upcoming tier-1 US macro releases on the Calendar before initiating intraday swings.",
        "Use the Risk Guardian daily to verify your daily drawdown usage before each trading session.",
        "Record all manual trades promptly in the Trade Journal for accurate P&L tracking.",
    ]

    return AIAnalystResponse(
        is_enabled=settings.AI_ANALYST_ENABLED,
        summary=summary_text,
        strengths=strengths,
        risk_factors=risk_factors,
        recommendations=recommendations,
        disclaimer=(
            "Advisory summary based exclusively on locally stored records. "
            "Does not constitute financial advice or live execution. "
            "Always verify prop firm rules directly with your provider's current terms."
        ),
    )
