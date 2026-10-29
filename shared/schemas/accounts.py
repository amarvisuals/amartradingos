from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class TradingFirmBase(BaseModel):
    name: str
    website: Optional[str] = None
    description: Optional[str] = None


class TradingFirmOut(TradingFirmBase):
    id: str
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


class AccountRuleBase(BaseModel):
    profit_target_pct: Decimal = Field(default=Decimal("10.0"))
    profit_target_amount: Decimal = Field(default=Decimal("10000.0"))
    daily_loss_limit_pct: Decimal = Field(default=Decimal("5.0"))
    daily_loss_limit_amount: Decimal = Field(default=Decimal("5000.0"))
    max_loss_limit_pct: Decimal = Field(default=Decimal("10.0"))
    max_loss_limit_amount: Decimal = Field(default=Decimal("10000.0"))
    daily_drawdown_type: str = Field(default="balance_based")
    max_drawdown_type: str = Field(default="static")
    daily_reset_hour_utc: int = Field(default=0)
    min_trading_days: int = Field(default=0)
    max_trading_days: int = Field(default=0)
    consistency_rule_desc: Optional[str] = None
    payout_frequency_days: int = Field(default=14)


class AccountRuleOut(AccountRuleBase):
    id: str
    account_id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AccountStageEventCreate(BaseModel):
    to_phase: str
    reason: Optional[str] = None


class AccountStageEventOut(BaseModel):
    id: str
    account_id: str
    from_phase: str
    to_phase: str
    reason: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TradingAccountCreate(BaseModel):
    firm_id: Optional[str] = None
    account_label: str
    login: Optional[str] = None
    server: Optional[str] = None
    currency: str = "USD"
    starting_balance: Decimal = Decimal("100000.00")
    current_phase: str = "Phase 1"
    account_type: str = "Evaluation"
    challenge_start_date: Optional[datetime] = None
    is_mt5_linked: bool = False
    notes: Optional[str] = None
    rules: Optional[AccountRuleBase] = None


class TradingAccountUpdate(BaseModel):
    account_label: Optional[str] = None
    login: Optional[str] = None
    server: Optional[str] = None
    currency: Optional[str] = None
    starting_balance: Optional[Decimal] = None
    current_balance: Optional[Decimal] = None
    current_equity: Optional[Decimal] = None
    current_phase: Optional[str] = None
    account_type: Optional[str] = None
    is_mt5_linked: Optional[bool] = None
    is_archived: Optional[bool] = None
    notes: Optional[str] = None


class TradingAccountOut(BaseModel):
    id: str
    firm_id: Optional[str]
    firm: Optional[TradingFirmOut] = None
    account_label: str
    login: Optional[str]
    server: Optional[str]
    currency: str
    starting_balance: Decimal
    current_balance: Decimal
    current_equity: Decimal
    current_phase: str
    account_type: str
    challenge_start_date: datetime
    is_mt5_linked: bool
    is_archived: bool
    notes: Optional[str]
    rules: Optional[AccountRuleOut] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AccountSummaryOut(BaseModel):
    account_id: str
    account_label: str
    currency: str
    current_balance: Decimal
    current_equity: Decimal
    starting_balance: Decimal
    net_pnl: Decimal
    pnl_percentage: Decimal
    target_amount: Decimal
    target_progress_pct: Decimal
    daily_loss_limit_amount: Decimal
    daily_loss_used_amount: Decimal
    daily_loss_remaining_amount: Decimal
    daily_loss_usage_pct: Decimal
    max_loss_limit_amount: Decimal
    max_loss_used_amount: Decimal
    max_loss_remaining_amount: Decimal
    max_loss_usage_pct: Decimal
    open_positions_count: int
    floating_pnl: Decimal
    current_phase: str
    status_flag: str  # SAFE, WARNING, BREACHED, STALE, UNKNOWN
    status_reason: str
    last_snapshot_at: Optional[datetime]


class AccountSnapshotOut(BaseModel):
    id: str
    account_id: str
    timestamp: datetime
    balance: Decimal
    equity: Decimal
    margin: Decimal
    free_margin: Decimal
    floating_pl: Decimal
    open_positions_count: int
    is_reliable: bool
    source: str

    model_config = ConfigDict(from_attributes=True)
