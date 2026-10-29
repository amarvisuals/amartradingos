import json
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import Payout, TradingAccount, AuditEvent, generate_uuid, utc_now
from shared.schemas.payouts import PayoutCreate, PayoutUpdate, PayoutOut, PayoutStatsOut

router = APIRouter(prefix="/payouts", tags=["Payout Manager"])


@router.get("", response_model=List[PayoutOut])
def list_payouts(
    account_id: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db)
):
    query = db.query(Payout)
    if account_id:
        query = query.filter(Payout.account_id == account_id)
    if status_filter:
        query = query.filter(Payout.status == status_filter.upper())
    return query.order_by(Payout.request_date.desc()).all()


@router.post("", response_model=PayoutOut, status_code=status.HTTP_201_CREATED)
def create_payout(payload: PayoutCreate, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == payload.account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    payout = Payout(
        id=generate_uuid(),
        account_id=account.id,
        firm_id=payload.firm_id or account.firm_id,
        status=payload.status.upper(),
        request_date=payload.request_date or utc_now(),
        bank_received_date=payload.bank_received_date,
        currency=payload.currency.upper(),
        requested_amount=payload.requested_amount,
        received_amount=payload.received_amount if payload.status.upper() == "RECEIVED" else None,
        fees=payload.fees,
        exchange_rate=payload.exchange_rate,
        transaction_reference=payload.transaction_reference,
        notes=payload.notes,
    )
    db.add(payout)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="Payout",
        entity_id=payout.id,
        action="CREATE_PAYOUT",
        actor="USER",
        details_json=json.dumps({
            "account_id": account.id,
            "requested_amount": str(payload.requested_amount),
            "status": payout.status
        }),
    )
    db.add(audit)

    db.commit()
    db.refresh(payout)
    return payout


@router.patch("/{payout_id}", response_model=PayoutOut)
def update_payout(payout_id: str, payload: PayoutUpdate, db: Session = Depends(get_db)):
    payout = db.query(Payout).filter(Payout.id == payout_id).first()
    if not payout:
        raise HTTPException(status_code=404, detail="Payout record not found.")

    update_dict = payload.model_dump(exclude_unset=True)
    if "status" in update_dict:
        update_dict["status"] = update_dict["status"].upper()
        if update_dict["status"] == "RECEIVED" and not payout.bank_received_date:
            payout.bank_received_date = utc_now()

    for k, v in update_dict.items():
        setattr(payout, k, v)

    payout.updated_at = utc_now()

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="Payout",
        entity_id=payout.id,
        action="UPDATE_PAYOUT",
        actor="USER",
        details_json=json.dumps({k: str(v) for k, v in update_dict.items()}),
    )
    db.add(audit)

    db.commit()
    db.refresh(payout)
    return payout


@router.get("/stats", response_model=PayoutStatsOut)
def get_payout_stats(currency: str = Query("USD"), db: Session = Depends(get_db)):
    payouts = db.query(Payout).filter(Payout.currency == currency.upper()).all()

    total_requested = sum((p.requested_amount for p in payouts), Decimal("0.0"))
    total_received = sum((p.received_amount for p in payouts if p.status == "RECEIVED" and p.received_amount is not None), Decimal("0.0"))
    total_fees = sum((p.fees for p in payouts if p.status == "RECEIVED"), Decimal("0.0"))

    pending_count = sum(1 for p in payouts if p.status in ["REQUESTED", "APPROVED", "PROCESSING"])
    received_count = sum(1 for p in payouts if p.status == "RECEIVED")

    return PayoutStatsOut(
        currency=currency.upper(),
        total_requested=total_requested.quantize(Decimal("0.01")),
        total_received=total_received.quantize(Decimal("0.01")),
        total_fees=total_fees.quantize(Decimal("0.01")),
        pending_payouts_count=pending_count,
        received_payouts_count=received_count,
    )

