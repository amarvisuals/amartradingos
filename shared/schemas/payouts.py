from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict


class PayoutCreate(BaseModel):
    account_id: str
    firm_id: Optional[str] = None
    status: str = "REQUESTED"
    request_date: Optional[datetime] = None
    bank_received_date: Optional[datetime] = None
    currency: str = "USD"
    requested_amount: Decimal
    received_amount: Optional[Decimal] = None
    fees: Decimal = Decimal("0.0")
    exchange_rate: Decimal = Decimal("1.0")
    transaction_reference: Optional[str] = None
    notes: Optional[str] = None


class PayoutUpdate(BaseModel):
    status: Optional[str] = None
    bank_received_date: Optional[datetime] = None
    received_amount: Optional[Decimal] = None
    fees: Optional[Decimal] = None
    exchange_rate: Optional[Decimal] = None
    transaction_reference: Optional[str] = None
    notes: Optional[str] = None


class PayoutOut(BaseModel):
    id: str
    account_id: str
    firm_id: Optional[str]
    status: str
    request_date: datetime
    bank_received_date: Optional[datetime]
    currency: str
    requested_amount: Decimal
    received_amount: Optional[Decimal]
    fees: Decimal
    exchange_rate: Decimal
    transaction_reference: Optional[str]
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PayoutStatsOut(BaseModel):
    currency: str
    total_requested: Decimal
    total_received: Decimal
    total_fees: Decimal
    pending_payouts_count: int
    received_payouts_count: int

