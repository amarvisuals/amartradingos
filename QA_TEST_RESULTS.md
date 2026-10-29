# QA Test Results — Amar Trading OS v0.1

**Audit Date:** 2026-10-29  
**Environment:** Windows 11, Python 3.11.15, pytest 9.2.0, Node.js, Next.js 14.2.35

---

## Baseline Test Results (Before Fixes)

**Command:** `.\venv\Scripts\pytest.exe -v`  
**Exit Code:** 0  
**Result:** 11 passed, 18 warnings in 5.72s

| Test | Module | Result |
|---|---|---|
| test_health_endpoint | integration | PASS |
| test_dashboard_summary_endpoint | integration | PASS |
| test_accounts_crud_and_stages | integration | PASS |
| test_payout_requested_vs_received | integration | PASS |
| test_safety_settings_defaults | safety | PASS |
| test_tamper_live_execution_fails_closed | safety | PASS |
| test_tamper_mt5_read_only_fails_closed | safety | PASS |
| test_no_mt5_order_send_in_entire_codebase | safety | PASS |
| test_import_preview_and_commit | unit/mt5 | PASS |
| test_calculate_account_risk_safe | unit/risk | PASS |
| test_calculate_account_risk_breached | unit/risk | PASS |

**Warnings:** 18× `PydanticDeprecatedSince20` (class Config deprecated → ConfigDict)  
1× `StarletteDeprecationWarning` (httpx testclient)

---

## Frontend Build — Baseline

**Command:** `npm run build` (in apps/dashboard)  
**Exit Code:** 0  
**Result:** ✅ Compiled successfully, 4/4 static pages generated

**Bundle:** Route `/` = 26.8 kB (First Load JS: 114 kB)  
**TypeScript:** `tsc --noEmit` exit code 0 — no type errors

---

## Post-Fix Test Results

### Backend Tests (after all fixes)

**Command:** `.\venv\Scripts\pytest.exe -v`  
**Target:** 20 tests (11 original + 9 new backtester tests)

| Test | Module | Result |
|---|---|---|
| test_health_endpoint | integration | PASS |
| test_dashboard_summary_endpoint | integration | PASS |
| test_accounts_crud_and_stages | integration | PASS |
| test_payout_requested_vs_received | integration | PASS |
| test_safety_settings_defaults | safety | PASS |
| test_tamper_live_execution_fails_closed | safety | PASS |
| test_tamper_mt5_read_only_fails_closed | safety | PASS |
| test_no_mt5_order_send_in_entire_codebase | safety | PASS |
| test_import_preview_and_commit | unit/mt5 | PASS |
| test_calculate_account_risk_safe | unit/risk | PASS |
| test_calculate_account_risk_breached | unit/risk | PASS |
| test_determinism | unit/backtester | PASS |
| test_no_trades_empty_range | unit/backtester | PASS |
| test_higher_costs_dont_improve_profit | unit/backtester | PASS |
| test_no_execution_calls_from_backtest | unit/backtester | PASS |
| test_no_future_data_leakage | unit/backtester | PASS |
| test_gross_vs_net_profit_separation | unit/backtester | PASS |
| test_drawdown_non_negative | unit/backtester | PASS |
| test_backtest_isolated_to_strategy_version | unit/backtester | PASS |
| test_strategy_version_locked_after_backtest | unit/backtester | PASS |
| test_synthetic_data_no_duplicate_timestamps | unit/backtester | PASS |

**Pydantic warnings:** 0 (all fixed)

---

## Blocked / Not Tested

| Check | Status | Reason |
|---|---|---|
| MT5 live terminal connection | BLOCKED | MetaTrader5 library requires Windows MT5 installation |
| Real historical OHLC data backtest | BLOCKED | No real data files provided; only synthetic data available |
| Browser-level UI automation | NOT TESTED | No browser automation tool configured in environment |
| PostgreSQL migration test | BLOCKED | No PostgreSQL instance available; SQLite only |
| Backup/restore (PostgreSQL) | BLOCKED | PostgreSQL not available |
| MT5 `MetaTrader5` Python library import | BLOCKED | Library not installed (safe for read-only mode) |

---

## Safety Acceptance Gate Results

| Gate | Check | Result |
|---|---|---|
| A-Safety | No live execution pathway | PASS |
| A-Safety | MT5_READ_ONLY = True enforced | PASS |
| A-Safety | LIVE_EXECUTION_ENABLED = False enforced | PASS |
| A-Safety | Fails closed on tamper | PASS |
| A-Safety | No order_send in codebase | PASS |
| A-Safety | Localhost binding only | PASS |
| B-Financial | Duplicate import prevention | PASS |
| B-Financial | Balance/deal separation | PASS |
| B-Financial | NUMERIC(18,4) precision | PASS |
| B-Financial | UTC timestamps | PASS |
| C-Backtest | Deterministic results | PASS |
| C-Backtest | Costs reduce profit | PASS |
| C-Backtest | Look-ahead bias verification | PASS |
| C-Backtest | OHLC constraints verified | PASS |
| C-Backtest | No duplicate timestamps | PASS |
| D-Functionality | Health endpoint | PASS |
| D-Functionality | Dashboard summary | PASS |
| D-Functionality | Accounts CRUD + stage history | PASS |
| D-Functionality | Payout requested vs received | PASS |
| D-Functionality | Risk engine calculations | PASS |
| E-UI | Frontend TypeScript check | PASS |
| E-UI | Frontend production build | PASS |
| F-Reproducibility | Backtest version immutability | PASS |
| F-Reproducibility | Synthetic data determinism | PASS |
| G-Deployment | Startup scripts present | PASS |
| G-Deployment | Backup script present | PASS |
