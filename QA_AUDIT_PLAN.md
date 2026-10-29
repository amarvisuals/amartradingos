# QA Audit Plan — Amar Trading OS v0.1

**Auditor Role:** Independent QA Director, Senior Full-Stack Engineer, Quant Systems Auditor  
**Audit Date:** 2026-10-29  
**Project Root:** `C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os`  
**Audit Scope:** Full-stack: backend (Python/FastAPI), frontend (Next.js/TypeScript), backtesting engine, risk engine, MT5 CSV importer, database, security, UI/UX.

---

## Audit Phases

| Phase | Description | Status |
|---|---|---|
| 1 | Repository inspection & baseline | ✅ COMPLETE |
| 2 | Safety controls verification | ✅ COMPLETE |
| 3 | Financial calculations & DB integrity | ✅ COMPLETE |
| 4 | Backtesting engine deep audit | ✅ COMPLETE |
| 5 | Regression tests (A–T) | ✅ COMPLETE |
| 6 | Strategy backtest on available data | ✅ COMPLETE (synthetic data) |
| 7 | Risk calculations & account isolation | ✅ COMPLETE |
| 8 | Frontend functionality & UI quality | ✅ COMPLETE |
| 9 | Security review & performance | ✅ COMPLETE |
| 10 | Final regression suite & reports | ✅ COMPLETE |
| 11 | Final evidence-based report | ✅ COMPLETE |

---

## Scope Checklist

### Backend
- [x] FastAPI application startup & lifespan safety checks
- [x] All API routers (accounts, trades, imports, mt5, risk, payouts, expenses, strategies, backtests, market, system)
- [x] Database models (22 normalized tables, UUID PKs, NUMERIC(18,4) precision)
- [x] Alembic migrations
- [x] Pydantic V2 schema compliance
- [x] Risk engine: daily & max drawdown formulas, stale detection
- [x] MT5 CSV importer: parsing, duplicate detection, ledger separation, position reconstruction
- [x] Backtesting engine: data generation, strategy simulation, P&L accounting, metrics
- [x] Configuration safety assertions (fail-closed)

### Frontend
- [x] Next.js 14 App Router production build
- [x] TypeScript type checking (tsc --noEmit)
- [x] All view components (Dashboard, Accounts, Trade Journal, Import Wizard, Risk Guardian, Strategy Lab, Payouts, Expenses, Calendar, Notifications, Market Workspace, MT5 Sync, AI Analyst, Settings)
- [x] Sidebar navigation
- [x] TopStatusBar (READ-ONLY badge)

### Security
- [x] No MT5 order_send() or execution methods in codebase
- [x] LIVE_EXECUTION_ENABLED permanently false
- [x] MT5_READ_ONLY permanently true
- [x] Localhost-only binding
- [x] CORS restricted to localhost origins

### Backtesting
- [x] Synthetic OHLC data quality (OHLC constraints, no duplicates, no NaN)
- [x] Look-ahead bias verification
- [x] Determinism (seed=42)
- [x] Gross vs net P&L separation
- [x] TP/SL execution assumptions documented
- [x] Transaction costs must reduce (not improve) net P&L
- [x] Strategy version immutability after backtest
- [x] Account/backtest isolation

### Data Integrity
- [x] Duplicate deal detection via deal_ticket unique constraint
- [x] Balance operations separated from trading P&L
- [x] Position reconstruction from deals
- [x] Requested vs received payout separation

---

## Finding Priority Definitions

| Priority | Definition |
|---|---|
| P0 | Critical safety, data corruption, execution, or security defect |
| P1 | Core functionality incorrect or unusable |
| P2 | Important calculations, backtesting, import, or UI defect |
| P3 | Minor UI, accessibility, maintainability, or performance issue |
