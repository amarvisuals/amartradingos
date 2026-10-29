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

