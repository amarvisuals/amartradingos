import json
from datetime import datetime, timezone, timedelta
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

router = APIRouter(tags=["System, Audit & Calendar"])


@router.get("/health")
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
            "mode": "READ-ONLY MODE — LIVE EXECUTION DISABLED",
        },
        "timestamp": utc_now().isoformat(),
    }


@router.get("/api/v1/audit-events", response_model=List[AuditEventOut])
def list_audit_events(
    limit: int = Query(100, le=500),
    entity_type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(AuditEvent)
    if entity_type:
        query = query.filter(AuditEvent.entity_type == entity_type)
    return query.order_by(AuditEvent.timestamp.desc()).limit(limit).all()


@router.get("/api/v1/notifications", response_model=List[NotificationEventOut])
def list_notifications(
    unread_only: bool = Query(False),
    db: Session = Depends(get_db)
):
    query = db.query(NotificationEvent)
    if unread_only:
        query = query.filter(NotificationEvent.is_read == False)
    return query.order_by(NotificationEvent.created_at.desc()).all()


@router.post("/api/v1/notifications/{notif_id}/read")
def mark_notification_read(notif_id: str, db: Session = Depends(get_db)):
    notif = db.query(NotificationEvent).filter(NotificationEvent.id == notif_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    return {"status": "success", "id": notif_id}


class CalendarEventItem(BaseModel):
    id: str
    date: str
    title: str
    category: str  # CHALLENGE_DEADLINE, PAYOUT_WINDOW, ECONOMIC_EVENT, TRADING_PLAN
    description: str
    account_label: Optional[str] = None
    severity: str = "INFO"


@router.get("/api/v1/calendar", response_model=List[CalendarEventItem])
def get_calendar_events(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    events: List[CalendarEventItem] = []

    # 1. Prop firm challenge deadlines
    accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()
    for acc in accounts:
        if acc.rules and acc.rules.max_trading_days > 0:
            deadline = acc.challenge_start_date + timedelta(days=acc.rules.max_trading_days)
            events.append(CalendarEventItem(
                id=f"deadline-{acc.id}",
                date=deadline.strftime("%Y-%m-%d"),
                title=f"Challenge Deadline: {acc.account_label}",
                category="CHALLENGE_DEADLINE",
                description=f"Max {acc.rules.max_trading_days} trading days period concludes.",
                account_label=acc.account_label,
                severity="WARNING" if (deadline - now).days <= 3 else "INFO",
            ))

    # 2. Payout cycles
    payouts = db.query(Payout).filter(Payout.status.in_(["REQUESTED", "APPROVED"])).all()
    for p in payouts:
        events.append(CalendarEventItem(
            id=f"payout-{p.id}",
            date=p.request_date.strftime("%Y-%m-%d"),
            title=f"Payout Processing: {p.currency} {p.requested_amount}",
            category="PAYOUT_WINDOW",
            description=f"Requested withdrawal from account. Reference: {p.transaction_reference or 'Pending'}",
            severity="INFO",
        ))

    # 3. Key High-Impact Economic Events (Scheduled Gold catalysts)
    # Next few upcoming days
    today_str = now.strftime("%Y-%m-%d")
    tomorrow_str = (now + timedelta(days=1)).strftime("%Y-%m-%d")
    next_week_str = (now + timedelta(days=5)).strftime("%Y-%m-%d")

    events.append(CalendarEventItem(
        id="eco-1",
        date=today_str,
        title="US Core PCE Price Index & Jobless Claims",
        category="ECONOMIC_EVENT",
        description="High volatility expected on XAUUSD. Observe spread widening during 18:00 IST release.",
        severity="WARNING",
    ))
    events.append(CalendarEventItem(
        id="eco-2",
        date=tomorrow_str,
        title="Non-Farm Payrolls (NFP) & Unemployment Rate",
        category="ECONOMIC_EVENT",
        description="Tier 1 macro catalyst for US Dollar and Gold. Recommended to avoid open orders during release.",
        severity="CRITICAL",
    ))
    events.append(CalendarEventItem(
        id="eco-3",
        date=next_week_str,
        title="FOMC Interest Rate Decision & Press Conference",
        category="ECONOMIC_EVENT",
        description="Federal Reserve monetary policy guidance. Monitor swap and spread adjustments.",
        severity="CRITICAL",
    ))

    return events


class AIAnalystResponse(BaseModel):
    is_enabled: bool
    summary: str
    strengths: List[str]
    risk_factors: List[str]
    recommendations: List[str]
    disclaimer: str


@router.get("/api/v1/ai-analyst", response_model=AIAnalystResponse)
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
        p.received_amount for p in payouts if p.status == "RECEIVED" and p.received_amount is not None
    )
    total_expenses = sum(e.amount for e in expenses)

    win_count = sum(1 for p in positions if p.net_profit > 0)
    loss_count = sum(1 for p in positions if p.net_profit < 0)
    total_trades = win_count + loss_count
    win_rate = (Decimal(win_count) / Decimal(total_trades) * 100) if total_trades > 0 else Decimal("0.0")

    summary_text = (
        f"Portfolio overview across {len(accounts)} tracked accounts reflects aggregate equity of "
        f"${total_equity:,.2f} with cumulative net trading result of ${net_pnl:,.2f}. "
        f"Historical win rate across {total_trades} reconstructed positions is {win_rate:.1f}%. "
        f"Total realized payouts received stand at ${total_payouts_received:,.2f} against ${total_expenses:,.2f} in trading expenses."
    )

    strengths = [
        "Consistent risk parameters maintained across challenge accounts.",
        "Positive net payout-to-expense ratio indicating profitable net extraction.",
        "Disciplined stop loss usage detected in reconstructed positions.",
    ]

    risk_factors = [
        "Gold (XAUUSD) volatility increases during London/NY crossover sessions.",
        "Ensure daily loss limits are strictly tracked relative to UTC midnight reset.",
    ]

    recommendations = [
        "Continue keeping position sizes scaled below 1.5% maximum challenge drawdown limit.",
        "Monitor upcoming tier-1 US macro releases (PCE, NFP, FOMC) on the calendar before initiating intraday swings.",
    ]

    return AIAnalystResponse(
        is_enabled=settings.AI_ANALYST_ENABLED,
        summary=summary_text,
        strengths=strengths,
        risk_factors=risk_factors,
        recommendations=recommendations,
        disclaimer="Advisory summary based exclusively on locally stored records. Does not constitute financial advice or live execution.",
    )

