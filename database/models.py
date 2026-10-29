import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional, List
from sqlalchemy import (
    Column,
    String,
    Boolean,
    Integer,
    Numeric,
    DateTime,
    Text,
    ForeignKey,
    UniqueConstraint,
    Index,
)
from sqlalchemy.orm import relationship
from database.connection import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class TradingFirm(Base):
    __tablename__ = "trading_firms"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False, unique=True, index=True)
    website = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    accounts = relationship("TradingAccount", back_populates="firm")


class TradingAccount(Base):
    __tablename__ = "trading_accounts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    firm_id = Column(String(36), ForeignKey("trading_firms.id", ondelete="SET NULL"), nullable=True, index=True)
    account_label = Column(String(100), nullable=False, index=True)
    login = Column(String(64), nullable=True, index=True)
    server = Column(String(128), nullable=True, index=True)
    currency = Column(String(10), default="USD", nullable=False)
    starting_balance = Column(Numeric(18, 4), default=Decimal("100000.0000"), nullable=False)
    current_balance = Column(Numeric(18, 4), default=Decimal("100000.0000"), nullable=False)
    current_equity = Column(Numeric(18, 4), default=Decimal("100000.0000"), nullable=False)
    current_phase = Column(String(32), default="Phase 1", nullable=False, index=True)
    account_type = Column(String(32), default="Evaluation", nullable=False)
    challenge_start_date = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    is_mt5_linked = Column(Boolean, default=False, nullable=False)
    is_archived = Column(Boolean, default=False, nullable=False, index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    firm = relationship("TradingFirm", back_populates="accounts")
    rules = relationship("AccountRule", back_populates="account", uselist=False, cascade="all, delete-orphan")
    stage_events = relationship("AccountStageEvent", back_populates="account", cascade="all, delete-orphan", order_by="AccountStageEvent.created_at.desc()")
    snapshots = relationship("AccountSnapshot", back_populates="account", cascade="all, delete-orphan", order_by="AccountSnapshot.timestamp.desc()")
    deals = relationship("TradingDeal", back_populates="account", cascade="all, delete-orphan")
    orders = relationship("TradingOrder", back_populates="account", cascade="all, delete-orphan")
    positions = relationship("TradingPosition", back_populates="account", cascade="all, delete-orphan")
    ledger_entries = relationship("BalanceLedgerEntry", back_populates="account", cascade="all, delete-orphan")
    payouts = relationship("Payout", back_populates="account", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="account")
    bot_assignments = relationship("BotAssignment", back_populates="account", cascade="all, delete-orphan")
    sync_cursor = relationship("SyncCursor", back_populates="account", uselist=False, cascade="all, delete-orphan")


class AccountStageEvent(Base):
    __tablename__ = "account_stage_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    from_phase = Column(String(32), nullable=False)
    to_phase = Column(String(32), nullable=False)
    reason = Column(String(255), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

    account = relationship("TradingAccount", back_populates="stage_events")


class AccountRule(Base):
    __tablename__ = "account_rules"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    profit_target_pct = Column(Numeric(10, 4), default=Decimal("10.0"), nullable=False)
    profit_target_amount = Column(Numeric(18, 4), default=Decimal("10000.0"), nullable=False)
    daily_loss_limit_pct = Column(Numeric(10, 4), default=Decimal("5.0"), nullable=False)
    daily_loss_limit_amount = Column(Numeric(18, 4), default=Decimal("5000.0"), nullable=False)
    max_loss_limit_pct = Column(Numeric(10, 4), default=Decimal("10.0"), nullable=False)
    max_loss_limit_amount = Column(Numeric(18, 4), default=Decimal("10000.0"), nullable=False)
    daily_drawdown_type = Column(String(32), default="balance_based", nullable=False)  # balance_based, equity_based
    max_drawdown_type = Column(String(32), default="static", nullable=False)  # static, trailing_balance, trailing_equity
    daily_reset_hour_utc = Column(Integer, default=0, nullable=False)
    min_trading_days = Column(Integer, default=0, nullable=False)
    max_trading_days = Column(Integer, default=0, nullable=False)
    consistency_rule_desc = Column(Text, nullable=True)
    payout_frequency_days = Column(Integer, default=14, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="rules")


class AccountSnapshot(Base):
    __tablename__ = "account_snapshots"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    balance = Column(Numeric(18, 4), nullable=False)
    equity = Column(Numeric(18, 4), nullable=False)
    margin = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    free_margin = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    floating_pl = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    open_positions_count = Column(Integer, default=0, nullable=False)
    is_reliable = Column(Boolean, default=True, nullable=False)
    source = Column(String(32), default="manual_entry", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="snapshots")


class ImportBatch(Base):
    __tablename__ = "import_batches"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    file_hash_sha256 = Column(String(64), nullable=False, index=True)
    detected_account_server = Column(String(128), nullable=True)
    detected_account_login = Column(String(64), nullable=True)
    date_range_start = Column(DateTime(timezone=True), nullable=True)
    date_range_end = Column(DateTime(timezone=True), nullable=True)
    total_rows = Column(Integer, default=0, nullable=False)
    accepted_rows = Column(Integer, default=0, nullable=False)
    duplicate_rows = Column(Integer, default=0, nullable=False)
    rejected_rows = Column(Integer, default=0, nullable=False)
    status = Column(String(32), default="previewed", nullable=False)  # previewed, committed, failed
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

    errors = relationship("ImportRowError", back_populates="batch", cascade="all, delete-orphan")
    deals = relationship("TradingDeal", back_populates="import_batch")


class ImportRowError(Base):
    __tablename__ = "import_row_errors"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    batch_id = Column(String(36), ForeignKey("import_batches.id", ondelete="CASCADE"), nullable=False, index=True)
    row_index = Column(Integer, nullable=False)
    raw_data = Column(Text, nullable=True)
    error_reason = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    batch = relationship("ImportBatch", back_populates="errors")


class TradingOrder(Base):
    __tablename__ = "trading_orders"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    ticket = Column(String(64), nullable=False, index=True)
    symbol = Column(String(32), nullable=False, index=True)
    order_type = Column(String(32), nullable=False)
    volume_initial = Column(Numeric(18, 4), nullable=False)
    volume_current = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    price_open = Column(Numeric(18, 4), nullable=False)
    stop_loss = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=True)
    take_profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=True)
    time_setup = Column(DateTime(timezone=True), nullable=False, index=True)
    time_done = Column(DateTime(timezone=True), nullable=True)
    state = Column(String(32), default="FILLED", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="orders")
    __table_args__ = (
        UniqueConstraint("account_id", "ticket", name="uq_account_order_ticket"),
    )


class TradingDeal(Base):
    __tablename__ = "trading_deals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    deal_ticket = Column(String(64), nullable=False, index=True)
    order_ticket = Column(String(64), nullable=True, index=True)
    position_id = Column(String(64), nullable=True, index=True)
    time = Column(DateTime(timezone=True), nullable=False, index=True)
    symbol = Column(String(32), nullable=True, index=True)
    deal_type = Column(String(32), nullable=False)  # BUY, SELL, BALANCE, CREDIT, CHARGE, etc.
    entry_type = Column(String(16), default="IN", nullable=False)  # IN, OUT, INOUT
    volume = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    price = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    commission = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    swap = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    fee = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    comment = Column(String(255), nullable=True)
    magic = Column(Integer, default=0, nullable=True)
    source = Column(String(32), default="mt5_import", nullable=False)  # mt5_import, mt5_sync, manual
    import_batch_id = Column(String(36), ForeignKey("import_batches.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="deals")
    import_batch = relationship("ImportBatch", back_populates="deals")

    __table_args__ = (
        UniqueConstraint("account_id", "deal_ticket", name="uq_account_deal_ticket"),
    )


class TradingPosition(Base):
    """
    Reconstructed position / trade group combining deals or manual positions.
    """
    __tablename__ = "trading_positions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    position_id = Column(String(64), nullable=False, index=True)
    symbol = Column(String(32), nullable=False, index=True)
    direction = Column(String(16), nullable=False)  # BUY, SELL
    volume = Column(Numeric(18, 4), nullable=False)
    open_time = Column(DateTime(timezone=True), nullable=False, index=True)
    close_time = Column(DateTime(timezone=True), nullable=True, index=True)
    open_price = Column(Numeric(18, 4), nullable=False)
    close_price = Column(Numeric(18, 4), nullable=True)
    stop_loss = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=True)
    take_profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=True)
    total_commission = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    total_swap = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    gross_profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    net_profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    strategy_id = Column(String(36), ForeignKey("strategies.id", ondelete="SET NULL"), nullable=True)
    tags = Column(String(255), nullable=True)
    notes = Column(Text, nullable=True)
    status = Column(String(16), default="CLOSED", nullable=False)  # OPEN, CLOSED
    source = Column(String(32), default="reconstructed", nullable=False)  # reconstructed, manual
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="positions")
    strategy = relationship("Strategy")

    __table_args__ = (
        UniqueConstraint("account_id", "position_id", name="uq_account_position_id"),
    )


class BalanceLedgerEntry(Base):
    __tablename__ = "balance_ledger_entries"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    entry_type = Column(String(32), nullable=False)  # DEPOSIT, WITHDRAWAL, CREDIT, CORRECTION, RESET_FEE, PROFIT_SPLIT
    amount = Column(Numeric(18, 4), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    reason = Column(String(255), nullable=False)
    audit_id = Column(String(36), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="ledger_entries")


class Strategy(Base):
    __tablename__ = "strategies"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)
    current_version_number = Column(Integer, default=1, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    versions = relationship("StrategyVersion", back_populates="strategy", cascade="all, delete-orphan", order_by="StrategyVersion.version_number.desc()")
    bot_assignments = relationship("BotAssignment", back_populates="strategy")


class StrategyVersion(Base):
    __tablename__ = "strategy_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    strategy_id = Column(String(36), ForeignKey("strategies.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    parameters_json = Column(Text, default="{}", nullable=False)
    entry_rules = Column(Text, nullable=True)
    exit_rules = Column(Text, nullable=True)
    risk_rules = Column(Text, nullable=True)
    is_locked = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    strategy = relationship("Strategy", back_populates="versions")
    backtests = relationship("Backtest", back_populates="strategy_version")

    __table_args__ = (
        UniqueConstraint("strategy_id", "version_number", name="uq_strategy_version_number"),
    )


class BotAssignment(Base):
    """
    METADATA TRACKING ONLY. DOES NOT EXECUTE LIVE TRADING ORDERS.
    """
    __tablename__ = "bot_assignments"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    strategy_id = Column(String(36), ForeignKey("strategies.id", ondelete="CASCADE"), nullable=False, index=True)
    label = Column(String(100), nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="bot_assignments")
    strategy = relationship("Strategy", back_populates="bot_assignments")


class Backtest(Base):
    __tablename__ = "backtests"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    strategy_version_id = Column(String(36), ForeignKey("strategy_versions.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    symbol = Column(String(32), default="XAUUSD", nullable=False)
    timeframe = Column(String(16), default="H1", nullable=False)
    start_date = Column(DateTime(timezone=True), nullable=False)
    end_date = Column(DateTime(timezone=True), nullable=False)
    initial_balance = Column(Numeric(18, 4), default=Decimal("100000.0"), nullable=False)
    spread_points = Column(Numeric(18, 4), default=Decimal("20.0"), nullable=False)
    commission_per_lot = Column(Numeric(18, 4), default=Decimal("7.0"), nullable=False)
    slippage_points = Column(Numeric(18, 4), default=Decimal("5.0"), nullable=False)
    net_profit = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    profit_factor = Column(Numeric(10, 4), default=Decimal("0.0"), nullable=False)
    win_rate = Column(Numeric(10, 4), default=Decimal("0.0"), nullable=False)
    max_drawdown_amount = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    max_drawdown_pct = Column(Numeric(10, 4), default=Decimal("0.0"), nullable=False)
    total_trades = Column(Integer, default=0, nullable=False)
    winning_trades = Column(Integer, default=0, nullable=False)
    losing_trades = Column(Integer, default=0, nullable=False)
    expectancy = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    avg_win = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    avg_loss = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    max_losing_streak = Column(Integer, default=0, nullable=False)
    status = Column(String(32), default="COMPLETED", nullable=False)
    equity_curve_json = Column(Text, default="[]", nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

    strategy_version = relationship("StrategyVersion", back_populates="backtests")
    trades = relationship("BacktestTrade", back_populates="backtest", cascade="all, delete-orphan")


class BacktestTrade(Base):
    __tablename__ = "backtest_trades"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    backtest_id = Column(String(36), ForeignKey("backtests.id", ondelete="CASCADE"), nullable=False, index=True)
    trade_number = Column(Integer, nullable=False)
    symbol = Column(String(32), nullable=False)
    direction = Column(String(16), nullable=False)
    volume = Column(Numeric(18, 4), nullable=False)
    entry_time = Column(DateTime(timezone=True), nullable=False)
    exit_time = Column(DateTime(timezone=True), nullable=False)
    entry_price = Column(Numeric(18, 4), nullable=False)
    exit_price = Column(Numeric(18, 4), nullable=False)
    gross_profit = Column(Numeric(18, 4), nullable=False)
    commission = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    slippage = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    net_profit = Column(Numeric(18, 4), nullable=False)
    exit_reason = Column(String(64), nullable=True)

    backtest = relationship("Backtest", back_populates="trades")


class Payout(Base):
    __tablename__ = "payouts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, index=True)
    firm_id = Column(String(36), ForeignKey("trading_firms.id", ondelete="SET NULL"), nullable=True, index=True)
    status = Column(String(32), default="REQUESTED", nullable=False, index=True)  # REQUESTED, APPROVED, PROCESSING, RECEIVED, REJECTED, CANCELLED
    request_date = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    bank_received_date = Column(DateTime(timezone=True), nullable=True)
    currency = Column(String(10), default="USD", nullable=False)
    requested_amount = Column(Numeric(18, 4), nullable=False)
    received_amount = Column(Numeric(18, 4), nullable=True)
    fees = Column(Numeric(18, 4), default=Decimal("0.0"), nullable=False)
    exchange_rate = Column(Numeric(18, 6), default=Decimal("1.0"), nullable=False)
    transaction_reference = Column(String(128), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="payouts")
    firm = relationship("TradingFirm")


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="SET NULL"), nullable=True, index=True)
    category = Column(String(64), nullable=False, index=True)  # CHALLENGE_PURCHASE, RESET_FEE, PLATFORM_SOFTWARE, WITHDRAWAL_FEE, VPS_HOSTING, OTHER
    amount = Column(Numeric(18, 4), nullable=False)
    currency = Column(String(10), default="USD", nullable=False)
    date = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    description = Column(Text, nullable=False)
    receipt_ref = Column(String(128), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="expenses")


class MT5TerminalState(Base):
    __tablename__ = "mt5_terminal_state"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    is_connected = Column(Boolean, default=False, nullable=False)
    terminal_path = Column(String(255), nullable=True)
    terminal_build = Column(Integer, default=0, nullable=True)
    connected_server = Column(String(128), nullable=True)
    connected_login = Column(String(64), nullable=True)
    account_currency = Column(String(10), nullable=True)
    last_ping_at = Column(DateTime(timezone=True), nullable=True)
    last_sync_at = Column(DateTime(timezone=True), nullable=True)
    last_sync_duration_ms = Column(Integer, default=0, nullable=False)
    last_error = Column(Text, nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class SyncCursor(Base):
    __tablename__ = "sync_cursors"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    account_id = Column(String(36), ForeignKey("trading_accounts.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    last_deal_ticket = Column(String(64), nullable=True)
    last_deal_time = Column(DateTime(timezone=True), nullable=True)
    last_order_ticket = Column(String(64), nullable=True)
    watermark_timestamp = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    account = relationship("TradingAccount", back_populates="sync_cursor")


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    entity_type = Column(String(64), nullable=False, index=True)
    entity_id = Column(String(64), nullable=False, index=True)
    action = Column(String(64), nullable=False, index=True)  # CREATE, UPDATE, ARCHIVE, IMPORT_COMMIT, STAGE_CHANGE, LEDGER_ADJUSTMENT
    actor = Column(String(64), default="USER", nullable=False)
    details_json = Column(Text, default="{}", nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)


class NotificationEvent(Base):
    __tablename__ = "notification_events"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(128), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(32), default="INFO", nullable=False)  # INFO, WARNING, CRITICAL
    category = Column(String(32), default="GENERAL", nullable=False)  # RISK, SYNC, IMPORT, PAYOUT, CHALLENGE
    is_read = Column(Boolean, default=False, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

