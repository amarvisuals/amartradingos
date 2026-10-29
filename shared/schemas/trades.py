from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class TradingDealOut(BaseModel):
    id: str
    account_id: str
    deal_ticket: str
    order_ticket: Optional[str]
    position_id: Optional[str]
    time: datetime
    symbol: Optional[str]
    deal_type: str
    entry_type: str
    volume: Decimal
    price: Decimal
    commission: Decimal
    swap: Decimal
    fee: Decimal
    profit: Decimal
    comment: Optional[str]
    magic: Optional[int]
    source: str
    import_batch_id: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TradingPositionOut(BaseModel):
    id: str
    account_id: str
    position_id: str
    symbol: str
    direction: str
    volume: Decimal
    open_time: datetime
    close_time: Optional[datetime]
    open_price: Decimal
    close_price: Optional[Decimal]
    stop_loss: Optional[Decimal]
    take_profit: Optional[Decimal]
    total_commission: Decimal
    total_swap: Decimal
    gross_profit: Decimal
    net_profit: Decimal
    strategy_id: Optional[str]
    tags: Optional[str]
    notes: Optional[str]
    status: str
    source: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ManualTradeCreate(BaseModel):
    account_id: str
    symbol: str = "XAUUSD"
    direction: str = "BUY"  # BUY or SELL
    volume: Decimal = Decimal("1.00")
    open_time: datetime
    close_time: Optional[datetime] = None
    open_price: Decimal
    close_price: Optional[Decimal] = None
    stop_loss: Optional[Decimal] = Decimal("0.0")
    take_profit: Optional[Decimal] = Decimal("0.0")
    commission: Decimal = Decimal("0.0")
    swap: Decimal = Decimal("0.0")
    gross_profit: Decimal = Decimal("0.0")
    strategy_id: Optional[str] = None
    tags: Optional[str] = None
    notes: Optional[str] = None


class BalanceLedgerCreate(BaseModel):
    account_id: str
    entry_type: str  # DEPOSIT, WITHDRAWAL, CREDIT, CORRECTION, RESET_FEE, PROFIT_SPLIT
    amount: Decimal
    timestamp: Optional[datetime] = None
    reason: str


class BalanceLedgerOut(BaseModel):
    id: str
    account_id: str
    entry_type: str
    amount: Decimal
    timestamp: datetime
    reason: str
    audit_id: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

