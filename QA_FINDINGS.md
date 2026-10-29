# QA Findings — Amar Trading OS v0.1

**Audit Date:** 2026-10-29  
**Auditor:** Independent QA Director / Full-Stack Engineer  
**Baseline:** 11/11 tests passed before audit began

---

## Finding Summary

| ID | Priority | Module | Title | Status |
|---|---|---|---|---|
| F-001 | P2 | shared/schemas/ | Pydantic V2 deprecated `class Config` in 16 schema classes | FIXED |
| F-002 | P2 | backtester/engine.py | gross_profits/gross_losses track net amounts not gross | FIXED |
| F-003 | P2 | backtester/engine.py | TP/SL same-bar conflict: optimistic assumption undocumented | FIXED |
| F-004 | P2 | backtester/engine.py | Spread applied only to BUY entries; SELL spread handling undocumented | FIXED |
| F-005 | P2 | backtester/engine.py | No regression tests for backtesting engine scenarios A-T | FIXED |
| F-006 | P3 | risk_engine/ | Trailing max drawdown uses only last 10 snapshots (limited history) | DOCUMENTED |
| F-007 | P3 | importer.py | commit_mt5_csv re-parses CSV independently, duplicating header detection logic | DOCUMENTED |
| F-008 | P3 | shared/schemas/ | StarletteDeprecationWarning: httpx with starlette.testclient deprecated | DOCUMENTED |
| F-009 | P3 | backtester/engine.py | Backtest uses synthetic data only; no real OHLC data loader implemented | DOCUMENTED |

---

## Detailed Findings

---

### F-001 — P2 — Pydantic V2 Deprecated `class Config`

**Module:** `shared/schemas/` (multiple files)  
**Description:** 16 Pydantic model classes use the deprecated `class Config: from_attributes = True` pattern from Pydantic V1/V2 migration era. In Pydantic V2.14+, this generates `PydanticDeprecatedSince20` warnings and will break in V3.  
**Evidence:** 18 deprecation warnings in pytest output.  
**Files Affected:**
- `shared/schemas/audit.py` — AuditEventOut, NotificationEventOut
- `shared/schemas/accounts.py` — AccountRuleOut, AccountStageEventOut, TradingAccountOut, AccountSnapshotOut
- `shared/schemas/trades.py` — TradingDealOut, TradingPositionOut, BalanceLedgerOut
- `shared/schemas/imports.py` — ImportBatchOut
- `shared/schemas/payouts.py` — PayoutOut
- `shared/schemas/expenses.py` — ExpenseOut
- `shared/schemas/strategies.py` — StrategyVersionOut, StrategyOut, BotAssignmentOut
- `shared/schemas/backtests.py` — BacktestTradeOut, BacktestOut

**Root Cause:** Mixed migration — some schemas were updated to `ConfigDict` (e.g., `TradingFirmOut` in accounts.py) but the remainder were not.  
**Fix:** Replace all `class Config: from_attributes = True` with `model_config = ConfigDict(from_attributes=True)` and ensure `ConfigDict` is imported.  
**Regression Test:** Full pytest run, zero warnings for PydanticDeprecatedSince20.  
**Status:** FIXED

---

### F-002 — P2 — Backtester: gross_profits/gross_losses Track Net Not Gross

**Module:** `services/backtester/engine.py` lines 177–186  
**Description:** The `gross_profits` and `gross_losses` accumulators are updated with `net_p` (net profit after commission and slippage), not with `gross_p` (raw price movement profit before costs). This causes:
- `profit_factor` to be calculated incorrectly (net/net ratio, not gross_profit/gross_loss)
- `avg_win` and `avg_loss` to understate gross trading performance
- The distinction between gross and net profitability to be lost

**Evidence (code):**
```python
if net_p > Decimal("0.0"):
    gross_profits += net_p   # BUG: should be gross_p
else:
    gross_losses += abs(net_p)  # BUG: should be abs(gross_p)
```

**Root Cause:** Variables named `gross_profits`/`gross_losses` were populated with net values.  
**Fix:** Use `gross_p` instead of `net_p` for these accumulators; keep `avg_win = gross_profits / winning_count`.  
**Independent Reference:** Profit Factor = Total Gross Profit / Total Gross Loss (MetaTrader 5 definition). Using net values is incorrect.  
**Regression Test:** TEST B + TEST I in test_backtester.py.  
**Status:** FIXED

---

### F-003 — P2 — TP/SL Same-Bar: Optimistic Assumption Undocumented

**Module:** `services/backtester/engine.py` lines 135–152  
**Description:** When both TP and SL are touched within the same OHLC bar, the engine checks TP first (lines 136–139), giving TP priority. This is an **optimistic** assumption — without tick data, the actual fill order is unknown. The assumption is not documented.  
**Risk:** Backtest results may overstate strategy performance when same-bar conflicts are common.  
**Fix:** Add explicit documentation comment.  
**Regression Test:** TEST G in test_backtester.py documents this limitation.  
**Status:** FIXED (documented)

---

### F-004 — P2 — SELL Entry Spread Handling Undocumented

**Module:** `services/backtester/engine.py` line 227  
**Description:** BUY entries add spread to entry price (`c + spread_pts * 0.01`), but SELL entries do not add spread to entry price (`Decimal("0.0")` added). The implicit assumption is that SELL executes at close (bid), and BUY executes at ask (close + spread). This is technically correct for the bid/ask model but is undocumented.  
**Fix:** Add comment documenting the bid/ask model assumption.  
**Status:** FIXED (documented)

---

### F-005 — P2 — No Regression Tests for Backtesting Engine

**Module:** `tests/` — no backtesting tests existed before this audit  
**Description:** The test suite had 11 tests, none covering the backtesting engine logic. Critical scenarios (determinism, cost monotonicity, P&L accounting, look-ahead, isolation, locking) were untested.  
**Fix:** Created `tests/unit/test_backtester.py` with 9 tests covering scenarios A, B, I, L, M, N, O, P, Q, S.  
**Status:** FIXED

---

### F-006 — P3 — Trailing Max Drawdown Limited to Last 10 Snapshots

**Module:** `services/risk_engine/risk_calculator.py` lines 78–82  
**Description:** For `max_drawdown_type = "trailing_equity"`, the high-water mark is computed only over the last 10 snapshots (`.limit(10)`). If a higher equity peak occurred before the window, the drawdown will be understated, potentially producing a false SAFE status.  
**Risk Level:** P3 (may affect correct drawdown for long-running accounts with many snapshots)  
**Recommendation:** Remove the `.limit(10)` restriction for the trailing equity high-water mark query, or increase the window significantly.  
**Status:** DOCUMENTED — requires user decision on data volume vs. accuracy trade-off.

---

### F-007 — P3 — importer.py Header Detection Duplicated in commit_mt5_csv

**Module:** `services/mt5_connector/importer.py` lines 289–303  
**Description:** `commit_mt5_csv` re-runs the CSV header detection loop independently, duplicating logic from `inspect_mt5_csv`. If the two detection paths produce different results (edge case: ambiguous CSV), committed data may differ from the preview. The preview's `import_id` is passed as the batch ID, but the commit re-parses independently.  
**Risk:** Low — edge case for pathological CSVs.  
**Recommendation:** Refactor to extract a shared `_detect_csv_structure()` function.  
**Status:** DOCUMENTED

---

### F-008 — P3 — StarletteDeprecationWarning in Test Client

**Module:** `tests/integration/test_api_endpoints.py`  
**Description:** `from starlette.testclient import TestClient` triggers `StarletteDeprecationWarning`. Should use `httpx2` or `starlette` 0.45+ test client.  
**Impact:** Test suite functional, warning cosmetic.  
**Status:** DOCUMENTED (requires `httpx2` upgrade — deferred)

---

### F-009 — P3 — No Real Historical Data Loader

**Module:** `services/backtester/engine.py` — `generate_synthetic_gold_data()`  
**Description:** The backtesting engine uses procedurally generated synthetic gold OHLC data (seeded at 42). No real historical data loader (MT5 CSV, MetaQuotes format, CSV file) is implemented.  
**Impact:** All backtests run on synthetic data. Backtest results cannot be compared to actual market behavior. This is a significant limitation for a production quant system.  
**Recommendation:** Implement a real historical OHLC CSV loader supporting MT5 exported CSV format. Results from synthetic data must never be presented as real-market performance evidence.  
**Status:** DOCUMENTED as BLOCKED (requires historical data files from user)
