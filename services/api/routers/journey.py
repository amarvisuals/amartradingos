from datetime import datetime, timezone
from typing import List, Dict, Any
from fastapi import APIRouter

router = APIRouter(prefix="/journey", tags=["Prop Firm Journey & Investment Tracker"])

# Historical & Live Account Ledger from Master Excel Database
ALL_TIME_ACCOUNTS = [
    {
        "id": "acc_286991",
        "login": "286991",
        "label": "NYS $10k Instant Funded 7-Day (#286991)",
        "firm": "NYS Markets",
        "program": "Instant Funded Live",
        "size_usd": 10000,
        "fee_paid_usd": 99.0,
        "phase": "Funded Live",
        "phase_category": "funded",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "NYS Instant 7-Day Payout Engine",
        "starting_balance": 10000.0,
        "current_balance": 9936.70,
        "current_equity": 9936.70,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 200.0,
        "rules_summary": "3% daily stop ($300 at 21:00 UTC), 5% trailing from peak ($9,529.78 floor), 15% daily profit lock (~$28/day), 7 profitable days for $200 payout (80% split = $160 net).",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_286969",
        "login": "286969",
        "label": "NYS $10k Megatrend PRO (#286969)",
        "firm": "NYS Markets",
        "program": "Phase 1 Evaluation",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Phase 1",
        "phase_category": "phase1",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "Megatrend Continuation PRO",
        "starting_balance": 10000.0,
        "current_balance": 10019.99,
        "current_equity": 10006.62,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 825.0,
        "rules_summary": "8.25% target ($10,825), 3% daily stop, 5% max trailing drawdown.",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_286968",
        "login": "286968",
        "label": "NYS $10k Dual-Alpha PRO (#286968)",
        "firm": "NYS Markets",
        "program": "Phase 1 Evaluation",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Phase 1",
        "phase_category": "phase1",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "Dual-Alpha Momentum & Liquidity PRO",
        "starting_balance": 10000.0,
        "current_balance": 10055.58,
        "current_equity": 10040.06,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 825.0,
        "rules_summary": "8.25% target ($10,825), 3% daily stop, 5% max trailing drawdown. Banked +$56.46 today.",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_286967",
        "login": "286967",
        "label": "NYS $10k Break & Retest PRO (#286967)",
        "firm": "NYS Markets",
        "program": "Phase 1 Evaluation",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Phase 1",
        "phase_category": "phase1",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "Institutional Break & Retest PRO (Rank #1)",
        "starting_balance": 10000.0,
        "current_balance": 10000.00,
        "current_equity": 10000.00,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 825.0,
        "rules_summary": "8.25% target ($10,825), 3% daily stop, 5% max trailing drawdown.",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_286966",
        "login": "286966",
        "label": "NYS $10k Price-Time-Liquidity PRO (#286966)",
        "firm": "NYS Markets",
        "program": "Phase 1 Evaluation",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Phase 1",
        "phase_category": "phase1",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "Price-Time-Liquidity PRO",
        "starting_balance": 10000.0,
        "current_balance": 10076.66,
        "current_equity": 10069.25,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 825.0,
        "rules_summary": "8.25% target ($10,825), 3% daily stop, 5% max trailing drawdown.",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_286965",
        "login": "286965",
        "label": "NYS $10k 24x5 Macro Sniper (#286965)",
        "firm": "NYS Markets",
        "program": "Phase 1 Evaluation",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Phase 1",
        "phase_category": "phase1",
        "status": "ACTIVE_RUNNING",
        "bot_engine": "24x5 Macro Confluence Sniper (Gold + DXY)",
        "starting_balance": 10000.0,
        "current_balance": 10052.60,
        "current_equity": 10052.60,
        "payouts_received_usd": 0.0,
        "target_payout_usd": 800.0,
        "rules_summary": "8.0% target ($10,800), 3% daily stop, 5% max trailing drawdown. Banked +$58.10 today.",
        "opened_date": "2026-11-19"
    },
    {
        "id": "acc_211961",
        "login": "211961",
        "label": "NYS $10k Live Funded Graduate (#211961)",
        "firm": "NYS Markets",
        "program": "REAL / LIVE FUNDED GRADUATE",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Funded Live",
        "phase_category": "funded",
        "status": "GRADUATED_PAID",
        "bot_engine": "DualQuant SMC Sniper Engine v3.3",
        "starting_balance": 10000.0,
        "current_balance": 10179.92,
        "current_equity": 10179.92,
        "payouts_received_usd": 179.92,
        "target_payout_usd": 179.92,
        "rules_summary": "Master Funded Audit 19-Oct-2026 verified. Balance reached $10,179.92 with +$179.92 net funded profit.",
        "opened_date": "2026-08-16"
    },
    {
        "id": "acc_211960",
        "login": "211960",
        "label": "NYS $10k Live Funded Graduate (#211960)",
        "firm": "NYS Markets",
        "program": "REAL / LIVE FUNDED GRADUATE",
        "size_usd": 10000,
        "fee_paid_usd": 85.0,
        "phase": "Funded Live",
        "phase_category": "funded",
        "status": "GRADUATED_PAID",
        "bot_engine": "Telegram Signal Copier v2.0",
        "starting_balance": 10000.0,
        "current_balance": 10122.00,
        "current_equity": 10122.00,
        "payouts_received_usd": 122.00,
        "target_payout_usd": 122.00,
        "rules_summary": "Master Funded Audit 19-Oct-2026 verified. Balance reached $10,122.00 with +$122.00 net funded profit.",
        "opened_date": "2026-08-16"
    }
]


@router.get("/summary")
def get_journey_summary():
    """
    Returns complete prop firm journey analytics:
    Total Investment, Total Withdrawals, Active Capital, Goals, and Interactive Matrix by Phase and Size.
    """
    total_accounts = len(ALL_TIME_ACCOUNTS)
    total_investment = sum(a["fee_paid_usd"] for a in ALL_TIME_ACCOUNTS)
    total_withdrawals = sum(a["payouts_received_usd"] for a in ALL_TIME_ACCOUNTS)
    total_base_capital = sum(a["size_usd"] for a in ALL_TIME_ACCOUNTS)
    
    active_accounts = [a for a in ALL_TIME_ACCOUNTS if a["status"] == "ACTIVE_RUNNING"]
    active_balance = sum(a["current_balance"] for a in active_accounts)
    active_equity = sum(a["current_equity"] for a in active_accounts)
    active_floating_pnl = round(active_equity - active_balance, 2)
    active_net_trading_profit = sum(a["current_balance"] - a["starting_balance"] for a in active_accounts)

    # Phase Breakdown
    phase_breakdown = {
        "phase1": {
            "label": "Phase 1 (Active Challenge)",
            "count": len([a for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "phase1"]),
            "capital_usd": sum(a["size_usd"] for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "phase1"),
            "accounts": [a["login"] for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "phase1"]
        },
        "phase2": {
            "label": "Phase 2 (Qualifiers / Verification)",
            "count": 0,
            "capital_usd": 0,
            "accounts": []
        },
        "funded": {
            "label": "Funded Live Accounts",
            "count": len([a for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "funded"]),
            "capital_usd": sum(a["size_usd"] for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "funded"),
            "accounts": [a["login"] for a in ALL_TIME_ACCOUNTS if a["phase_category"] == "funded"]
        }
    }

    # Size Breakdown
    size_breakdown = {
        "10k": {
            "label": "$10,000 Accounts",
            "size_numeric": 10000,
            "count": len([a for a in ALL_TIME_ACCOUNTS if a["size_usd"] == 10000]),
            "total_capital": sum(a["size_usd"] for a in ALL_TIME_ACCOUNTS if a["size_usd"] == 10000),
            "accounts": [a["login"] for a in ALL_TIME_ACCOUNTS if a["size_usd"] == 10000]
        },
        "25k": {
            "label": "$25,000 Accounts",
            "size_numeric": 25000,
            "count": 0,
            "total_capital": 0,
            "accounts": []
        },
        "50k": {
            "label": "$50,000 Accounts",
            "size_numeric": 50000,
            "count": 0,
            "total_capital": 0,
            "accounts": []
        },
        "100k": {
            "label": "$100,000 Accounts",
            "size_numeric": 100000,
            "count": 0,
            "total_capital": 0,
            "accounts": []
        }
    }

    # Strategic Goals
    goals = {
        "capital_target_usd": 500000.0,
        "current_active_capital_usd": sum(a["size_usd"] for a in active_accounts),
        "capital_progress_pct": round((sum(a["size_usd"] for a in active_accounts) / 500000.0) * 100, 1),
        "monthly_payout_target_usd": 5000.0,
        "instant_next_payout_target_usd": 200.0,
        "target_bot_fleet_size": 10,
        "current_bot_fleet_size": len(active_accounts)
    }

    # Net Financial Return
    net_financial_result = round((total_withdrawals + active_net_trading_profit) - total_investment, 2)
    roi_pct = round(((total_withdrawals + active_net_trading_profit) / total_investment) * 100, 1) if total_investment > 0 else 0.0

    return {
        "status": "success",
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "journey_kpis": {
            "total_accounts_managed": total_accounts,
            "active_fleet_accounts": len(active_accounts),
            "total_base_capital_managed_usd": total_base_capital,
            "current_live_equity_usd": active_equity,
            "total_investment_fees_usd": round(total_investment, 2),
            "total_withdrawals_received_usd": round(total_withdrawals, 2),
            "net_financial_result_usd": net_financial_result,
            "roi_pct": roi_pct
        },
        "goals": goals,
        "breakdown_by_phase": phase_breakdown,
        "breakdown_by_size": size_breakdown,
        "accounts": ALL_TIME_ACCOUNTS
    }
