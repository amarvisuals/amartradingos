import json
from decimal import Decimal
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import (
    TradingAccount,
    TradingDeal,
    TradingPosition,
    BalanceLedgerEntry,
    AccountSnapshot,
    AuditEvent,
    generate_uuid,
    utc_now,
)
from shared.schemas.trades import (
    TradingDealOut,
    TradingPositionOut,
    ManualTradeCreate,
    BalanceLedgerCreate,
    BalanceLedgerOut,
)

router = APIRouter(prefix="/trades", tags=["Trade Journal & Ledger"])


@router.get("/deals", response_model=List[TradingDealOut])
def list_deals(
    account_id: Optional[str] = Query(None),
    symbol: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    query = db.query(TradingDeal)
    if account_id:
        query = query.filter(TradingDeal.account_id == account_id)
    if symbol:
        query = query.filter(TradingDeal.symbol == symbol)
    if source:
        query = query.filter(TradingDeal.source == source)
    return query.order_by(TradingDeal.time.desc()).offset(offset).limit(limit).all()


@router.get("/positions", response_model=List[TradingPositionOut])
def list_positions(
    account_id: Optional[str] = Query(None),
    symbol: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(100, le=500),
    offset: int = Query(0),
    db: Session = Depends(get_db),
):
    query = db.query(TradingPosition)
    if account_id:
        query = query.filter(TradingPosition.account_id == account_id)
    if symbol:
        query = query.filter(TradingPosition.symbol == symbol)
    if status_filter:
        query = query.filter(TradingPosition.status == status_filter)
    return query.order_by(TradingPosition.open_time.desc()).offset(offset).limit(limit).all()


@router.post("/manual", response_model=TradingPositionOut, status_code=status.HTTP_201_CREATED)
def record_manual_trade(payload: ManualTradeCreate, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == payload.account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Target trading account not found.")

    pos_id = f"MANUAL_{int(datetime.now(timezone.utc).timestamp())}"
    gross_p = payload.gross_profit
    net_p = gross_p + payload.commission + payload.swap
    pos_status = "CLOSED" if payload.close_time else "OPEN"

    position = TradingPosition(
        id=generate_uuid(),
        account_id=account.id,
        position_id=pos_id,
        symbol=payload.symbol.upper(),
        direction=payload.direction.upper(),
        volume=payload.volume,
        open_time=payload.open_time,
        close_time=payload.close_time,
        open_price=payload.open_price,
        close_price=payload.close_price,
        stop_loss=payload.stop_loss,
        take_profit=payload.take_profit,
        total_commission=payload.commission,
        total_swap=payload.swap,
        gross_profit=gross_p,
        net_profit=net_p,
        strategy_id=payload.strategy_id,
        tags=payload.tags,
        notes=payload.notes,
        status=pos_status,
        source="manual",
    )
    db.add(position)

    # If trade is closed, adjust account balance/equity
    if pos_status == "CLOSED":
        account.current_balance = Decimal(str(account.current_balance)) + net_p
        account.current_equity = Decimal(str(account.current_equity)) + net_p
        account.updated_at = utc_now()

    # Create audit event
    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="TradingPosition",
        entity_id=position.id,
        action="CREATE_MANUAL_TRADE",
        actor="USER",
        details_json=json.dumps({
            "symbol": payload.symbol,
            "volume": str(payload.volume),
            "net_profit": str(net_p),
            "status": pos_status,
        }),
    )
    db.add(audit)

    db.commit()
    db.refresh(position)
    return position


@router.get("/ledger", response_model=List[BalanceLedgerOut])
def list_balance_ledger(
    account_id: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
):
    query = db.query(BalanceLedgerEntry)
    if account_id:
        query = query.filter(BalanceLedgerEntry.account_id == account_id)
    return query.order_by(BalanceLedgerEntry.timestamp.desc()).limit(limit).all()


@router.post("/ledger", response_model=BalanceLedgerOut, status_code=status.HTTP_201_CREATED)
def add_balance_ledger_entry(payload: BalanceLedgerCreate, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == payload.account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Target trading account not found.")

    entry_time = payload.timestamp or utc_now()
    amount = abs(payload.amount)
    multiplier = Decimal("1.0") if payload.entry_type in ["DEPOSIT", "CREDIT", "CORRECTION_CREDIT"] else Decimal("-1.0")
    delta = amount * multiplier

    entry = BalanceLedgerEntry(
        id=generate_uuid(),
        account_id=account.id,
        entry_type=payload.entry_type.upper(),
        amount=amount,
        timestamp=entry_time,
        reason=payload.reason,
    )
    db.add(entry)

    # Adjust account balance without corrupting trading P&L
    account.current_balance = Decimal(str(account.current_balance)) + delta
    account.current_equity = Decimal(str(account.current_equity)) + delta
    account.updated_at = utc_now()

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="BalanceLedgerEntry",
        entity_id=entry.id,
        action="LEDGER_ADJUSTMENT",
        actor="USER",
        details_json=json.dumps({
            "account_id": account.id,
            "type": payload.entry_type,
            "amount": str(amount),
            "delta": str(delta),
            "reason": payload.reason,
        }),
    )
    db.add(audit)

    db.commit()
    db.refresh(entry)
    return entry


@router.get("/analytics")
def get_trade_edge_analytics(
    account_id: Optional[str] = Query(None),
    symbol: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """
    Advanced Quantitative Trade Analytics:
    - Trading Session Performance (Asian, London, New York Overlap)
    - Day of Week Edge Analysis (Monday through Friday)
    - Trade Holding Duration (Avg Win vs Avg Loss duration)
    - Directional Edge (Long vs Short Win Rate and P&L)
    """
    query = db.query(TradingPosition).filter(TradingPosition.status == "CLOSED")
    if account_id:
        query = query.filter(TradingPosition.account_id == account_id)
    if symbol:
        query = query.filter(TradingPosition.symbol == symbol)

    positions = query.all()

    # Session categorization helper (UTC hour)
    # Asian: 00:00 - 08:00 UTC
    # London: 08:00 - 13:00 UTC
    # NY Overlap / American: 13:00 - 21:00 UTC
    # Off-Hours: 21:00 - 24:00 UTC
    sessions = {
        "Asian (00:00-08:00 UTC)": {"trades": 0, "wins": 0, "pnl": Decimal("0.0"), "gross_win": Decimal("0.0"), "gross_loss": Decimal("0.0")},
        "London (08:00-13:00 UTC)": {"trades": 0, "wins": 0, "pnl": Decimal("0.0"), "gross_win": Decimal("0.0"), "gross_loss": Decimal("0.0")},
        "NY Overlap (13:00-21:00 UTC)": {"trades": 0, "wins": 0, "pnl": Decimal("0.0"), "gross_win": Decimal("0.0"), "gross_loss": Decimal("0.0")},
        "Late / Off-Hours": {"trades": 0, "wins": 0, "pnl": Decimal("0.0"), "gross_win": Decimal("0.0"), "gross_loss": Decimal("0.0")},
    }

    days = {
        "Monday": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
        "Tuesday": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
        "Wednesday": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
        "Thursday": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
        "Friday": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
    }

    directions = {
        "BUY": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
        "SELL": {"trades": 0, "wins": 0, "pnl": Decimal("0.0")},
    }

    win_durations_sec = []
    loss_durations_sec = []

    for p in positions:
        net_p = Decimal(str(p.net_profit))
        is_win = net_p > Decimal("0.0")
        hour = p.open_time.hour if p.open_time else 0
        weekday = p.open_time.strftime("%A") if p.open_time else "Monday"
        direction = p.direction.upper() if p.direction else "BUY"

        # Session bucket
        if 0 <= hour < 8:
            sess_key = "Asian (00:00-08:00 UTC)"
        elif 8 <= hour < 13:
            sess_key = "London (08:00-13:00 UTC)"
        elif 13 <= hour < 21:
            sess_key = "NY Overlap (13:00-21:00 UTC)"
        else:
            sess_key = "Late / Off-Hours"

        s_entry = sessions[sess_key]
        s_entry["trades"] += 1
        s_entry["pnl"] += net_p
        if is_win:
            s_entry["wins"] += 1
            s_entry["gross_win"] += net_p
        else:
            s_entry["gross_loss"] += abs(net_p)

        # Day bucket
        if weekday in days:
            days[weekday]["trades"] += 1
            days[weekday]["pnl"] += net_p
            if is_win:
                days[weekday]["wins"] += 1

        # Direction bucket
        if direction in directions:
            directions[direction]["trades"] += 1
            directions[direction]["pnl"] += net_p
            if is_win:
                directions[direction]["wins"] += 1

        # Holding duration
        if p.open_time and p.close_time:
            dur = (p.close_time - p.open_time).total_seconds()
            if dur > 0:
                if is_win:
                    win_durations_sec.append(dur)
                else:
                    loss_durations_sec.append(dur)

    # Format session stats
    session_summary = []
    for k, v in sessions.items():
        tr = v["trades"]
        wr = round((v["wins"] / tr * 100.0), 1) if tr > 0 else 0.0
        pf = round(float(v["gross_win"] / v["gross_loss"]), 2) if v["gross_loss"] > 0 else (99.99 if v["gross_win"] > 0 else 0.0)
        session_summary.append({
            "session": k,
            "trades": tr,
            "win_rate": wr,
            "pnl": float(v["pnl"].quantize(Decimal("0.01"))),
            "profit_factor": pf,
        })

    # Format day stats
    day_summary = []
    for k, v in days.items():
        tr = v["trades"]
        wr = round((v["wins"] / tr * 100.0), 1) if tr > 0 else 0.0
        day_summary.append({
            "day": k,
            "trades": tr,
            "win_rate": wr,
            "pnl": float(v["pnl"].quantize(Decimal("0.01"))),
        })

    # Direction summary
    direction_summary = []
    for k, v in directions.items():
        tr = v["trades"]
        wr = round((v["wins"] / tr * 100.0), 1) if tr > 0 else 0.0
        direction_summary.append({
            "direction": k,
            "trades": tr,
            "win_rate": wr,
            "pnl": float(v["pnl"].quantize(Decimal("0.01"))),
        })

    avg_win_duration_min = round((sum(win_durations_sec) / len(win_durations_sec)) / 60.0, 1) if win_durations_sec else 0.0
    avg_loss_duration_min = round((sum(loss_durations_sec) / len(loss_durations_sec)) / 60.0, 1) if loss_durations_sec else 0.0

    return {
        "total_analyzed_trades": len(positions),
        "sessions": session_summary,
        "days_of_week": day_summary,
        "directions": direction_summary,
        "holding_time": {
            "avg_win_duration_minutes": avg_win_duration_min,
            "avg_loss_duration_minutes": avg_loss_duration_min,
            "discipline_score": "EXCELLENT" if avg_loss_duration_min <= (avg_win_duration_min * 1.5) or avg_loss_duration_min == 0 else "HOLDING_LOSERS_TOO_LONG",
        }
    }


