export interface AccountRule {
  id: string;
  account_id: string;
  profit_target_pct: string;
  profit_target_amount: string;
  daily_loss_limit_pct: string;
  daily_loss_limit_amount: string;
  max_loss_limit_pct: string;
  max_loss_limit_amount: string;
  daily_drawdown_type: string;
  max_drawdown_type: string;
  daily_reset_hour_utc: number;
  min_trading_days: number;
  max_trading_days: number;
  consistency_rule_desc?: string;
  payout_frequency_days: number;
}

export interface TradingAccount {
  id: string;
  firm_id?: string;
  account_label: string;
  login?: string;
  server?: string;
  currency: string;
  starting_balance: string;
  current_balance: string;
  current_equity: string;
  current_phase: string;
  account_type: string;
  challenge_start_date: string;
  is_mt5_linked: boolean;
  is_archived: boolean;
  notes?: string;
  rules?: AccountRule;
  created_at: string;
  updated_at: string;
}

export interface AccountStageEvent {
  id: string;
  account_id: string;
  from_phase: string;
  to_phase: string;
  reason?: string;
  created_at: string;
}

export interface AccountSummary {
  account_id: string;
  account_label: string;
  currency: string;
  current_balance: string;
  current_equity: string;
  starting_balance: string;
  net_pnl: string;
  pnl_percentage: string;
  target_amount: string;
  target_progress_pct: string;
  daily_loss_limit_amount: string;
  daily_loss_used_amount: string;
  daily_loss_remaining_amount: string;
  daily_loss_usage_pct: string;
  max_loss_limit_amount: string;
  max_loss_used_amount: string;
  max_loss_remaining_amount: string;
  max_loss_usage_pct: string;
  open_positions_count: number;
  floating_pnl: string;
  current_phase: string;
  status_flag: "SAFE" | "WARNING" | "CRITICAL" | "BREACHED" | "STALE" | "UNKNOWN";
  status_reason: string;
  last_snapshot_at?: string;
}

export interface DashboardAccountCard {
  id: string;
  account_label: string;
  firm_name: string;
  login_masked: string;
  server: string;
  currency: string;
  current_phase: string;
  account_type: string;
  starting_balance: number;
  current_balance: number;
  current_equity: number;
  net_pnl: number;
  target_amount: number;
  target_progress_pct: number;
  daily_loss_limit_amount: number;
  daily_loss_used_amount: number;
  daily_loss_usage_pct: number;
  max_loss_limit_amount: number;
  max_loss_used_amount: number;
  max_loss_usage_pct: number;
  risk_level: string;
  is_reliable: boolean;
  is_mt5_linked: boolean;
}

export interface DashboardSummary {
  currencies: Array<{
    currency: string;
    total_accounts: number;
    active_challenges: number;
    funded_accounts: number;
    starting_balance: string;
    current_balance: string;
    current_equity: string;
    net_pnl: string;
  }>;
  total_accounts: number;
  total_active_challenges: number;
  total_funded_accounts: number;
  payouts: {
    currency: string;
    requested_total: number;
    received_total: number;
    pending_total: number;
  };
  expenses: {
    currency: string;
    total_expenses: number;
  };
  trading_stats: {
    closed_trades_count: number;
    win_count: number;
    win_rate: number;
  };
  accounts: DashboardAccountCard[];
  read_only_badge: string;
}

export interface TradingDeal {
  id: string;
  account_id: string;
  deal_ticket: string;
  order_ticket?: string;
  position_id?: string;
  time: string;
  symbol?: string;
  deal_type: string;
  entry_type: string;
  volume: string;
  price: string;
  commission: string;
  swap: string;
  fee: string;
  profit: string;
  comment?: string;
  source: string;
  created_at: string;
}

export interface TradingPosition {
  id: string;
  account_id: string;
  position_id: string;
  symbol: string;
  direction: string;
  volume: string;
  open_time: string;
  close_time?: string;
  open_price: string;
  close_price?: string;
  stop_loss?: string;
  take_profit?: string;
  total_commission: string;
  total_swap: string;
  gross_profit: string;
  net_profit: string;
  tags?: string;
  notes?: string;
  status: string;
  source: string;
  created_at: string;
}

export interface ImportRowPreview {
  row_index: number;
  ticket: string;
  time: string;
  deal_type: string;
  volume: string;
  symbol?: string;
  price: string;
  commission: string;
  swap: string;
  profit: string;
  comment?: string;
  is_valid: boolean;
  is_duplicate: boolean;
  is_balance_operation: boolean;
  validation_error?: string;
}

export interface ImportPreviewResponse {
  import_id: string;
  account_id: string;
  filename: string;
  file_hash_sha256: string;
  detected_server?: string;
  detected_login?: string;
  account_matched: boolean;
  warning_message?: string;
  total_rows: number;
  valid_rows: number;
  duplicate_rows: number;
  rejected_rows: number;
  trading_deals_count: number;
  balance_operations_count: number;
  sample_preview: ImportRowPreview[];
  net_pnl_preview: string;
  net_deposit_preview: string;
}

export interface ImportCommitResponse {
  import_id: string;
  status: string;
  deals_inserted: number;
  ledger_entries_inserted: number;
  duplicate_deals_skipped: number;
  reconstructed_positions_created: number;
  message: string;
}

export interface BalanceLedgerEntry {
  id: string;
  account_id: string;
  entry_type: string;
  amount: string;
  timestamp: string;
  reason: string;
  created_at: string;
}

export interface Payout {
  id: string;
  account_id: string;
  firm_id?: string;
  status: "REQUESTED" | "APPROVED" | "PROCESSING" | "RECEIVED" | "REJECTED" | "CANCELLED";
  request_date: string;
  bank_received_date?: string;
  currency: string;
  requested_amount: string;
  received_amount?: string;
  fees: string;
  exchange_rate: string;
  transaction_reference?: string;
  notes?: string;
  created_at: string;
}

export interface Expense {
  id: string;
  account_id?: string;
  category: string;
  amount: string;
  currency: string;
  date: string;
  description: string;
  receipt_ref?: string;
  created_at: string;
}

export interface StrategyVersion {
  id: string;
  strategy_id: string;
  version_number: number;
  parameters_json: string;
  entry_rules?: string;
  exit_rules?: string;
  risk_rules?: string;
  is_locked: boolean;
  created_at: string;
}

export interface Strategy {
  id: string;
  name: string;
  description?: string;
  current_version_number: number;
  is_active: boolean;
  versions: StrategyVersion[];
  created_at: string;
}

export interface BacktestTrade {
  id: string;
  trade_number: number;
  symbol: string;
  direction: string;
  volume: string;
  entry_time: string;
  exit_time: string;
  entry_price: string;
  exit_price: string;
  gross_profit: string;
  commission: string;
  slippage: string;
  net_profit: string;
  exit_reason?: string;
}

export interface Backtest {
  id: string;
  strategy_version_id: string;
  name: string;
  symbol: string;
  timeframe: string;
  start_date: string;
  end_date: string;
  initial_balance: string;
  spread_points: string;
  commission_per_lot: string;
  slippage_points: string;
  net_profit: string;
  profit_factor: string;
  win_rate: string;
  max_drawdown_amount: string;
  max_drawdown_pct: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  expectancy: string;
  avg_win: string;
  avg_loss: string;
  max_losing_streak: number;
  status: string;
  equity_curve_json: string;
  notes?: string;
  trades: BacktestTrade[];
  created_at: string;
}

export interface AccountRiskAnalysis {
  account_id: string;
  account_label: string;
  currency: string;
  starting_balance: string;
  current_balance: string;
  current_equity: string;
  daily_starting_equity: string;
  daily_drawdown_amount: string;
  daily_drawdown_pct: string;
  daily_loss_limit_amount: string;
  daily_loss_limit_pct: string;
  daily_loss_remaining_amount: string;
  daily_loss_usage_pct: string;
  max_drawdown_amount: string;
  max_drawdown_pct: string;
  max_loss_limit_amount: string;
  max_loss_limit_pct: string;
  max_loss_remaining_amount: string;
  max_loss_usage_pct: string;
  drawdown_basis_formula: string;
  last_snapshot_time?: string;
  is_reliable: boolean;
  risk_level: string;
  warning_notes: string[];
  open_positions_count?: number;
  open_lots_total?: string;
  breach_buffer_dollars?: string;
  breach_summary_text?: string;
}

export interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  category: string;
  description: string;
  account_label?: string;
  severity: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export interface MT5TerminalStatus {
  mt5_package_installed: boolean;
  mt5_enabled: boolean;
  mt5_read_only: boolean;
  live_execution_enabled: boolean;
  terminal_connected: boolean;
  terminal_build?: number;
  terminal_path?: string;
  connected_server?: string;
  connected_login_masked?: string;
  account_currency?: string;
  last_ping_at?: string;
  last_sync_at?: string;
  last_sync_duration_ms: number;
  last_error?: string;
  security_notice: string;
}
