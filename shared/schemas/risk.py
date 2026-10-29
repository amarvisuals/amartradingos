from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel


class AccountRiskAnalysisOut(BaseModel):
    account_id: str
    account_label: str
    currency: str
    starting_balance: Decimal
    current_balance: Decimal
    current_equity: Decimal
    daily_starting_equity: Decimal
    daily_drawdown_amount: Decimal
    daily_drawdown_pct: Decimal
    daily_loss_limit_amount: Decimal
    daily_loss_limit_pct: Decimal
    daily_loss_remaining_amount: Decimal
    daily_loss_usage_pct: Decimal
    max_drawdown_amount: Decimal
    max_drawdown_pct: Decimal
    max_loss_limit_amount: Decimal
    max_loss_limit_pct: Decimal
    max_loss_remaining_amount: Decimal
    max_loss_usage_pct: Decimal
    drawdown_basis_formula: str
    last_snapshot_time: Optional[datetime]
    is_reliable: bool
    risk_level: str  # SAFE, WARNING, CRITICAL, BREACHED, STALE, UNKNOWN
    warning_notes: List[str]
    open_positions_count: int = 0
    open_lots_total: Decimal = Decimal("0.0")
    breach_buffer_dollars: Decimal = Decimal("0.0")
    breach_summary_text: Optional[str] = None

