from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ExpenseCreate(BaseModel):
    account_id: Optional[str] = None
    category: str
    amount: Decimal
    currency: str = "USD"
    date: Optional[datetime] = None
    description: str
    receipt_ref: Optional[str] = None


class ExpenseUpdate(BaseModel):
    account_id: Optional[str] = None
    category: Optional[str] = None
    amount: Optional[Decimal] = None
    currency: Optional[str] = None
    date: Optional[datetime] = None
    description: Optional[str] = None
    receipt_ref: Optional[str] = None


class ExpenseOut(BaseModel):
    id: str
    account_id: Optional[str]
    category: str
    amount: Decimal
    currency: str
    date: datetime
    description: str
    receipt_ref: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExpenseStatsOut(BaseModel):
    currency: str
    total_expenses: Decimal
    by_category: dict[str, Decimal]

