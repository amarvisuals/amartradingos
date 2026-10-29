# Amar Trading OS

> **Private Single-User Trading Management & Quantitative Terminal for Windows**  
> **READ-ONLY MODE — LIVE EXECUTION PERMANENTLY DISABLED**

---

## 1. Product Purpose & Architecture

**Amar Trading OS** is a private, single-user trading management and quantitative analysis application developed specifically for personal accounts and proprietary trading firm evaluations (e.g., FTMO, FundedNext, MFF).

This software is **NOT** a public prop firm, brokerage, signal-selling service, or multi-user SaaS. It manages accounts, tracks profit targets and daily/overall drawdown rules, journals trades, audits broker deals and balance adjustments, reconciles payouts requested vs. received, monitors trading expenses, manages strategy definitions, and conducts offline historical backtesting.

---

## 2. Non-Negotiable Safety Rules

1. **Live Trading Execution is Disabled Permanently**:
   - The initial version contains zero live broker mutation routines.
   - Live order placement (`order_send()`), pending orders, and broker-side position closing are completely forbidden and absent from the codebase.
   - Automated tests scan every Python file to ensure zero occurrences of execution APIs.
2. **Read-Only MT5 Connector**:
   - The MT5 connector only queries `terminal_info`, `account_info`, `positions_get`, `history_deals_get`, and market rates.
   - Enforced by configuration assertions: `MT5_ENABLED=false` (initial default), `MT5_READ_ONLY=true`, and `LIVE_EXECUTION_ENABLED=false`. The application fails closed on startup if these settings are tampered with.
3. **Localhost Binding (127.0.0.1)**:
   - The FastAPI backend and Next.js frontend bind strictly to `127.0.0.1` by default, preventing unauthorized network exposure.
4. **Data Integrity & Reconciliation**:
   - Broker deal history, reconstructed positions, user-entered records, and backtest results are distinctly separated.
   - Incompatible currencies are never combined into a single balance metric without conversion rates and timestamps.
   - Re-importing MT5 CSV history files never creates duplicate deals or alters data silently.
   - Stale or unavailable MT5 terminal data is never masked as current or zero.

---

## 3. Technology Stack

- **Frontend**: Next.js 14 App Router, TypeScript, React 18, Tailwind CSS, TradingView Lightweight Charts, Lucide Icons.
- **Backend**: Python 3.11+, FastAPI, Pydantic V2, SQLAlchemy 2, Alembic.
- **Database**: PostgreSQL (target production) with `NUMERIC(18, 4)` precision and UTC timezone-aware timestamps; local standalone SQLite development engine included.
- **MT5 Connector**: Official `MetaTrader5` Python library on Windows isolated in a read-only connector service.
- **Analytics & Backtester**: Python, pandas, NumPy (deterministic bar simulation with spread, commission, and slippage).
- **Test Suite**: pytest, pytest-asyncio, HTTPX, and execution safety AST scanners.
- **Deployment**: Local Windows PC with native PowerShell automation scripts (`setup`, `start`, `stop`, `backup`, `restore`).

---

## 4. Project Layout

```text
amar-trading-os/
├── apps/
│   └── dashboard/                 # Next.js App Router Trading Terminal
│       ├── src/
│       │   ├── app/               # App Router pages and layout
│       │   ├── components/        # Reusable terminal UI components & views
│       │   ├── lib/               # API clients and utilities
│       │   └── types/             # TypeScript interfaces
│       ├── package.json
│       └── tailwind.config.js
├── database/
│   ├── connection.py              # SQLAlchemy engine and session factory
│   ├── models.py                  # 22 Normalized relational database models
│   ├── migrations/                # Alembic migration revisions
│   └── seeds/                     # Baseline demo data seed script
├── services/
│   ├── api/                       # FastAPI REST API & configuration
│   │   ├── config.py              # Pydantic Settings with safety assertions
│   │   ├── main.py                # App entrypoint & CORS middleware
│   │   └── routers/               # Versioned /api/v1 endpoints
│   ├── mt5_connector/             # Isolated read-only connector & CSV parser
│   ├── risk_engine/               # Drawdown formula & limits calculation
│   ├── backtester/                # Offline historical strategy simulation
│   └── worker/                    # Background polling utilities
├── shared/
│   └── schemas/                   # Pydantic V2 request & response schemas
├── tests/
│   ├── safety/                    # Live execution prevention test suite
│   ├── unit/                      # Risk engine and MT5 CSV importer tests
│   └── integration/               # API endpoint integration tests
├── scripts/
│   ├── setup-windows.ps1          # Automated Windows environment installer
│   ├── start-local.ps1            # Local startup script
│   ├── stop-local.ps1             # Local shutdown script
│   ├── backup.ps1                 # Point-in-time database backup
│   └── restore.ps1                # Database restoration script
├── .env.example                   # Environment configuration template
├── alembic.ini                    # Alembic configuration
├── pytest.ini                     # Test configuration
├── requirements.txt               # Python package dependencies
└── README.md
```

---

## 5. Prerequisites & Windows Setup

### Prerequisites
1. **Windows 10/11 PC**
2. **Python 3.11+** (ensure `python` is checked to "Add to PATH" during installation)
3. **Node.js 18+ (LTS)** and `npm`
4. **Git for Windows**
5. *(Optional)* **PostgreSQL 15+** (if using PostgreSQL instead of SQLite)
6. *(Optional)* **MetaTrader 5 Client Terminal** for read-only broker sync

---

### Automated Windows Setup (One-Click)

Open PowerShell as Administrator or standard user and execute:

```powershell
cd C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os
powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1
```

This automated script will:
1. Verify Python and Node.js prerequisites.
2. Create the Python virtual environment in `.\venv` and install `requirements.txt`.
3. Create the `.env` configuration file with safe localhost defaults.
4. Run Alembic database migrations (`alembic upgrade head`).
5. Seed realistic demo accounts and trading records (clearly marked as `DEMO`).
6. Install Next.js frontend dependencies via `npm install`.

---

## 6. Running the Application

### Start Amar Trading OS
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1
```

Once started:
- **Trading Dashboard UI**: Open [http://127.0.0.1:3000](http://127.0.0.1:3000)
- **FastAPI Interactive API Docs**: Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **API Health Check**: Open [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

### Stop the Application Cleanly
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\stop-local.ps1
```

---

## 7. MT5 Read-Only Connector & CSV Import Guide

### MT5 History Export & Import Wizard
1. In MetaTrader 5, open the **History** tab in the **Toolbox** (Ctrl+T).
2. Right-click anywhere in history -> select **All History** (or custom period).
3. Right-click -> **Report** -> **Open XML (Excel)** or **HTML / CSV**.
4. In **Amar Trading OS**, navigate to **MT5 CSV Import**.
5. Select your target account and choose the CSV file.
6. Click **Preview & Validate**:
   - The wizard inspects column mappings, dates, deal tickets, commissions, swaps, and profits.
   - Duplicate rows are automatically identified and flagged for skipping.
   - Non-trading operations (deposits, credits, balance adjustments) are separated into the Balance Ledger.
   - If an account login mismatch is detected between the file and target account, a confirmation override is required.
7. Click **Confirm & Commit** to execute the transactional import.

### Read-Only MT5 Terminal Sync
To enable direct synchronization from an installed Windows MT5 terminal:
1. Open `.env` and set `MT5_ENABLED=true`.
2. Ensure `MT5_READ_ONLY=true` and `LIVE_EXECUTION_ENABLED=false` remain unchanged.
3. Launch your MetaTrader 5 terminal and log into your account.
4. Navigate to **MT5 Read-Only Sync** in Amar Trading OS and click **Sync Read-Only Now**.

---

## 8. Running Automated Test Suites

Run the test suite to verify system integrity and safety guarantees:

```powershell
cd C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os
.\venv\Scripts\pytest.exe -v
```

### Safety Tests Verified:
- `test_safety_settings_defaults`: Verifies `LIVE_EXECUTION_ENABLED=False` and `MT5_READ_ONLY=True`.
- `test_tamper_live_execution_fails_closed`: Verifies startup fails closed if execution is tampered with.
- `test_no_mt5_order_send_in_entire_codebase`: Scans all codebase files to prove zero occurrences of `order_send()`, `live_order`, or broker mutation methods.
- `test_import_preview_and_commit`: Validates duplicate prevention and ledger separation.
- `test_calculate_account_risk`: Validates daily and max drawdown math.

---

## 9. Backup and Disaster Recovery

### Create a Database Backup
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\backup.ps1
```
Backups are saved to `.\backups\amar_backup_YYYYMMDD_HHMMSS.db` (or `.sql` for PostgreSQL).

### Restore a Database Backup
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\restore.ps1 -BackupFile .\backups\amar_backup_YYYYMMDD_HHMMSS.db
```

---

## 10. Limitations & Disclaimers

1. **Advisory Tool**: This software is an administrative tracking and quantitative risk management tool. It does not provide financial or tax advice.
2. **Prop Firm Rules**: Always verify calculated daily and overall loss limits against your prop firm's official dashboard; firms may alter rules without notice.
3. **Backtesting vs. Live Realities**: Offline bar simulations account for spread, commission, and slippage, but cannot simulate real-time slippage spikes or sub-second broker spread widening during high-impact news events.

