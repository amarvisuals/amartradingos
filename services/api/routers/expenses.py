import json
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import Expense, AuditEvent, generate_uuid, utc_now
from shared.schemas.expenses import ExpenseCreate, ExpenseUpdate, ExpenseOut, ExpenseStatsOut

router = APIRouter(prefix="/expenses", tags=["Financial Expenses & Ledger"])


@router.get("", response_model=List[ExpenseOut])
def list_expenses(
    account_id: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Expense)
    if account_id:
        query = query.filter(Expense.account_id == account_id)
    if category:
        query = query.filter(Expense.category == category.upper())
    return query.order_by(Expense.date.desc()).all()


@router.post("", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(payload: ExpenseCreate, db: Session = Depends(get_db)):
    expense = Expense(
        id=generate_uuid(),
        account_id=payload.account_id,
        category=payload.category.upper(),
        amount=payload.amount,
        currency=payload.currency.upper(),
        date=payload.date or utc_now(),
        description=payload.description,
        receipt_ref=payload.receipt_ref,
    )
    db.add(expense)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="Expense",
        entity_id=expense.id,
        action="CREATE_EXPENSE",
        actor="USER",
        details_json=json.dumps({
            "category": expense.category,
            "amount": str(expense.amount),
            "currency": expense.currency,
        }),
    )
    db.add(audit)

    db.commit()
    db.refresh(expense)
    return expense


@router.get("/stats", response_model=ExpenseStatsOut)
def get_expense_stats(currency: str = Query("USD"), db: Session = Depends(get_db)):
    expenses = db.query(Expense).filter(Expense.currency == currency.upper()).all()

    total = sum((e.amount for e in expenses), Decimal("0.0"))
    by_cat: dict[str, Decimal] = {}
    for e in expenses:
        cat = e.category
        by_cat[cat] = by_cat.get(cat, Decimal("0.0")) + e.amount

    return ExpenseStatsOut(
        currency=currency.upper(),
        total_expenses=total.quantize(Decimal("0.01")),
        by_category={k: v.quantize(Decimal("0.01")) for k, v in by_cat.items()},
    )

