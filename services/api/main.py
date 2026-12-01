import asyncio
import json
import os
import sys
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from decimal import Decimal
from fastapi import FastAPI, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from services.api.config import get_settings
from database.connection import get_db, engine, Base, SessionLocal
from database.models import (
    TradingAccount,
    TradingPosition,
    Payout,
    Expense,
    AuditEvent,
)
from services.risk_engine.risk_calculator import calculate_account_risk

from services.api.routers import (
    system,
    accounts,
    trades,
    imports,
    mt5,
    risk,
    payouts,
    expenses,
    strategies,
    backtests,
    market,
    fleet,
    prop_firms,
    journey,
    tax,
)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # CRITICAL STARTUP SAFETY VALIDATION
    if settings.LIVE_EXECUTION_ENABLED:
        raise RuntimeError("FATAL SAFETY ERROR: LIVE_EXECUTION_ENABLED is TRUE. Amar Trading OS must fail closed!")
    if not settings.MT5_READ_ONLY:
        raise RuntimeError("FATAL SAFETY ERROR: MT5_READ_ONLY is FALSE. Broker mutation is strictly forbidden!")

    # Ensure tables exist
    Base.metadata.create_all(bind=engine)
    print("==================================================================")
    print(f" Amar Trading OS Backend Initialized successfully")
    print(f" Host: {settings.HOST}:{settings.PORT}")
    print(f" Mode: READ-ONLY MODE — LIVE EXECUTION DISABLED (Permanent)")
    print("==================================================================")
    yield


app = FastAPI(
    title="Amar Trading OS API",
    description="Private, single-user trading management and analysis system. Read-only MT5 interface with live execution permanently disabled.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration - Localhost development only
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include System & Health
app.include_router(system.router)

# Include Core API v1 Routers
api_v1_prefix = "/api/v1"
app.include_router(accounts.router, prefix=api_v1_prefix)
app.include_router(trades.router, prefix=api_v1_prefix)
app.include_router(imports.router, prefix=api_v1_prefix)
app.include_router(mt5.router, prefix=api_v1_prefix)
app.include_router(risk.router, prefix=api_v1_prefix)
app.include_router(payouts.router, prefix=api_v1_prefix)
app.include_router(expenses.router, prefix=api_v1_prefix)
app.include_router(strategies.router, prefix=api_v1_prefix)
app.include_router(backtests.router, prefix=api_v1_prefix)
app.include_router(market.router, prefix=api_v1_prefix)
app.include_router(fleet.router, prefix=api_v1_prefix)
app.include_router(prop_firms.router, prefix=api_v1_prefix)
app.include_router(journey.router, prefix=api_v1_prefix)
app.include_router(tax.router, prefix=api_v1_prefix)


@app.get("/api/v1/dashboard/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    """
    Returns aggregate performance metrics for the main trading dashboard.
    Strictly separates payouts requested from received, and reports currencies distinctly.
    """
    accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()

    # Per currency totals
    by_currency = {}
    for a in accounts:
        curr = a.currency
        if curr not in by_currency:
            by_currency[curr] = {
                "currency": curr,
                "total_accounts": 0,
                "active_challenges": 0,
                "funded_accounts": 0,
                "starting_balance": Decimal("0.0"),
                "current_balance": Decimal("0.0"),
                "current_equity": Decimal("0.0"),
                "net_pnl": Decimal("0.0"),
            }
        c_data = by_currency[curr]
        c_data["total_accounts"] += 1
        if "funded" in a.current_phase.lower():
            c_data["funded_accounts"] += 1
        elif a.current_phase in ["Phase 1", "Phase 2"]:
            c_data["active_challenges"] += 1
        else:
            c_data["active_challenges"] += 1

        c_data["starting_balance"] += Decimal(str(a.starting_balance))
        c_data["current_balance"] += Decimal(str(a.current_balance))
        c_data["current_equity"] += Decimal(str(a.current_equity))
        c_data["net_pnl"] += (Decimal(str(a.current_equity)) - Decimal(str(a.starting_balance)))

    # Payouts
    payouts = db.query(Payout).all()
    payouts_requested = sum((p.requested_amount for p in payouts if p.status != "CANCELLED"), Decimal("0.0"))
    payouts_received = sum((p.received_amount for p in payouts if p.status == "RECEIVED" and p.received_amount is not None), Decimal("0.0"))
    payouts_pending = sum((p.requested_amount for p in payouts if p.status in ["REQUESTED", "APPROVED", "PROCESSING"]), Decimal("0.0"))

    # Expenses
    expenses = db.query(Expense).all()
    total_expenses = sum((e.amount for e in expenses), Decimal("0.0"))

    # Reconstructed positions (closed)
    positions = db.query(TradingPosition).filter(TradingPosition.status == "CLOSED").all()
    closed_trades_count = len(positions)
    win_count = sum(1 for p in positions if p.net_profit > 0)
    win_rate = (Decimal(win_count) / Decimal(closed_trades_count) * Decimal("100.0")) if closed_trades_count > 0 else Decimal("0.0")

    # Risk status summaries
    account_cards = []
    for a in accounts:
        r = calculate_account_risk(a, db)
        starting = Decimal(str(a.starting_balance))
        eq = Decimal(str(a.current_equity))
        target_amount = Decimal(str(a.rules.profit_target_amount)) if a.rules else starting * Decimal("0.10")
        pnl = eq - starting
        prog_pct = (pnl / target_amount * Decimal("100.0")) if target_amount > 0 else Decimal("0.0")

        account_cards.append({
            "id": a.id,
            "account_label": a.account_label,
            "firm_name": a.firm.name if a.firm else "Independent / Personal",
            "login_masked": a.login[:2] + "****" + a.login[-2:] if a.login and len(a.login) > 4 else (a.login or "Unset"),
            "server": a.server or "Manual",
            "currency": a.currency,
            "current_phase": a.current_phase,
            "account_type": a.account_type,
            "starting_balance": float(starting),
            "current_balance": float(a.current_balance),
            "current_equity": float(eq),
            "net_pnl": float(pnl.quantize(Decimal("0.01"))),
            "target_amount": float(target_amount),
            "target_progress_pct": float(prog_pct.quantize(Decimal("0.1"))),
            "daily_loss_limit_amount": float(r.daily_loss_limit_amount),
            "daily_loss_used_amount": float(r.daily_drawdown_amount),
            "daily_loss_usage_pct": float(r.daily_loss_usage_pct),
            "max_loss_limit_amount": float(r.max_loss_limit_amount),
            "max_loss_used_amount": float(r.max_drawdown_amount),
            "max_loss_usage_pct": float(r.max_loss_usage_pct),
            "risk_level": r.risk_level,
            "is_reliable": r.is_reliable,
            "is_mt5_linked": a.is_mt5_linked,
        })

    return {
        "currencies": list(by_currency.values()),
        "total_accounts": len(accounts),
        "total_active_challenges": sum(c["active_challenges"] for c in by_currency.values()),
        "total_funded_accounts": sum(c["funded_accounts"] for c in by_currency.values()),
        "payouts": {
            "currency": "USD",
            "requested_total": float(payouts_requested.quantize(Decimal("0.01"))),
            "received_total": float(payouts_received.quantize(Decimal("0.01"))),
            "pending_total": float(payouts_pending.quantize(Decimal("0.01"))),
        },
        "expenses": {
            "currency": "USD",
            "total_expenses": float(total_expenses.quantize(Decimal("0.01"))),
        },
        "trading_stats": {
            "closed_trades_count": closed_trades_count,
            "win_count": win_count,
            "win_rate": float(win_rate.quantize(Decimal("0.1"))),
        },
        "accounts": account_cards,
        "read_only_badge": "READ-ONLY MODE — LIVE EXECUTION DISABLED",
    }


def _fetch_telemetry_snapshot() -> dict:
    """Synchronous DB snapshot for SSE stream (executed off the asyncio loop)."""
    db = SessionLocal()
    try:
        accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()
        return {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "status": "STREAMING",
            "accounts": [
                {
                    "accountId": a.id,
                    "label": a.account_label,
                    "equity": float(a.current_equity),
                    "balance": float(a.current_balance),
                    "floatingPnl": float(a.current_equity - a.current_balance),
                    "phase": a.current_phase,
                    "is_mt5_linked": a.is_mt5_linked,
                }
                for a in accounts
            ],
        }
    finally:
        db.close()


@app.get("/api/v1/stream/telemetry")
async def stream_telemetry(request: Request):
    """
    Institutional Server-Sent Events (SSE) telemetry stream.
    Pushes live account equity, balance, floating P&L, and MT5 pulse events
    every 2 seconds without blocking the event loop or leaking disconnected clients.
    """
    async def event_generator():
        while not await request.is_disconnected():
            try:
                payload = await asyncio.to_thread(_fetch_telemetry_snapshot)
                yield f"event: telemetry\ndata: {json.dumps(payload)}\n\n"
            except Exception as e:
                yield f"event: ping\ndata: {json.dumps({'status': 'idle', 'error': str(e)})}\n\n"
            await asyncio.sleep(2.0)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )



if __name__ == "__main__":
    import uvicorn
    uvicorn.run("services.api.main:app", host=settings.HOST, port=settings.PORT, reload=True)

