from datetime import datetime
from decimal import Decimal
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


class BacktestTradeOut(BaseModel):
    id: str
    backtest_id: str
    trade_number: int
    symbol: str
    direction: str
    volume: Decimal
    entry_time: datetime
    exit_time: datetime
    entry_price: Decimal
    exit_price: Decimal
    gross_profit: Decimal
    commission: Decimal
    slippage: Decimal
    net_profit: Decimal
    exit_reason: Optional[str]

    model_config = ConfigDict(from_attributes=True)


class BacktestRunRequest(BaseModel):
    strategy_version_id: str
    name: str
    symbol: str = "XAUUSD"
    timeframe: str = "H1"
    start_date: datetime
    end_date: datetime
    initial_balance: Decimal = Decimal("100000.0")
    spread_points: Decimal = Decimal("20.0")
    commission_per_lot: Decimal = Decimal("7.0")
    slippage_points: Decimal = Decimal("5.0")
    custom_parameters: Optional[Dict[str, Any]] = None


class BacktestOut(BaseModel):
    id: str
    strategy_version_id: str
    name: str
    symbol: str
    timeframe: str
    start_date: datetime
    end_date: datetime
    initial_balance: Decimal
    spread_points: Decimal
    commission_per_lot: Decimal
    slippage_points: Decimal
    net_profit: Decimal
    profit_factor: Decimal
    win_rate: Decimal
    max_drawdown_amount: Decimal
    max_drawdown_pct: Decimal
    total_trades: int
    winning_trades: int
    losing_trades: int
    expectancy: Decimal
    avg_win: Decimal
    avg_loss: Decimal
    max_losing_streak: int
    status: str
    equity_curve_json: str
    notes: Optional[str]
    trades: List[BacktestTradeOut] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

