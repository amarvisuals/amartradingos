import os
import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import get_db
from scripts.sync_fleet_to_amar_os import sync_fleet, FLEET_DIR, FLEET_CONFIGS

router = APIRouter(prefix="/fleet", tags=["Fleet Command (6 Bots)"])


@router.get("/status")
def get_fleet_status():
    """
    Returns real-time operational status for all 6 active prop accounts.
    Reads live JSON status files directly for zero-latency telemetry.
    """
    accounts_data = []
    total_balance = 0.0
    total_equity = 0.0
    total_floating_pnl = 0.0
    open_trades_count = 0
    all_positions = []

    for acc_num, cfg in FLEET_CONFIGS.items():
        status_file = os.path.join(FLEET_DIR, f"acc{acc_num}_live_status.json")
        data = {
            "account": cfg["login"],
            "label": cfg["label"],
            "bot": cfg["strategy"],
            "phase": cfg["phase"],
            "balance": 10000.0,
            "equity": 10000.0,
            "floating_pnl": 0.0,
            "free_margin": 10000.0,
            "daily_realized_usd": 0.0,
            "hard_frozen": False,
            "paused": False,
            "mt5_connected": False,
            "open_trades": 0,
            "positions": [],
            "target_equity": 10825.0 if acc_num <= 5 else 10200.0,
            "distance_to_pass": 825.0 if acc_num <= 5 else 0.0,
            "last_updated_utc": "Offline"
        }

        if os.path.exists(status_file):
            try:
                with open(status_file, "r", encoding="utf-8") as f:
                    file_data = json.load(f)
                    data.update(file_data)
                    # Preserve standard fields
                    data["account"] = cfg["login"]
                    data["label"] = cfg["label"]
            except Exception as e:
                data["read_error"] = str(e)

        balance = float(data.get("balance", 10000.0))
        equity = float(data.get("equity", balance))
        fl_pnl = float(data.get("floating_pnl", 0.0))
        pos_list = data.get("positions", [])

        total_balance += balance
        total_equity += equity
        total_floating_pnl += fl_pnl
        open_trades_count += len(pos_list)

        for p in pos_list:
            all_positions.append({
                "account": cfg["login"],
                "account_label": cfg["label"],
                "bot": cfg["strategy"],
                "ticket": p.get("ticket"),
                "symbol": p.get("symbol"),
                "type": p.get("type"),
                "volume": p.get("volume"),
                "price_open": p.get("price_open"),
                "price_current": p.get("price_current"),
                "sl": p.get("sl"),
                "tp": p.get("tp"),
                "profit": p.get("profit")
            })

        accounts_data.append(data)

    # NYS Instant Account 6 Payout Progress
    acc6_info = next((a for a in accounts_data if str(a.get("account")) == "286991"), {})
    payout_progress = acc6_info.get("payout_progress", {
        "qualified_days": 0,
        "target_days": 7,
        "payout_profit_banked": 0.0,
        "target_payout_usd": 200.0,
        "payout_ready": False
    })

    return {
        "status": "online",
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "fleet_totals": {
            "total_accounts": len(accounts_data),
            "total_balance": round(total_balance, 2),
            "total_equity": round(total_equity, 2),
            "total_floating_pnl": round(total_floating_pnl, 2),
            "open_trades_count": open_trades_count,
            "overall_roi_pct": round(((total_equity - 60000.0) / 60000.0) * 100, 2)
        },
        "instant_payout_tracker": payout_progress,
        "open_positions": all_positions,
        "accounts": accounts_data
    }


@router.post("/sync")
def trigger_fleet_sync(db: Session = Depends(get_db)):
    """
    Triggers on-demand full database synchronization of the 6-account fleet.
    Inserts/updates trading_accounts, account_rules, account_snapshots, and trading_positions.
    """
    res = sync_fleet(db_session=db)
    if res.get("status") == "error":
        raise HTTPException(status_code=500, detail=res.get("error"))
    return res
