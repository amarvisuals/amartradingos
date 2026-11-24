"""
HEAD-TO-HEAD COMPARATIVE BACKTEST
Account 1 Dual-Engine (Megatrend Continuation + Session Breakout)
VS
Asian Range Breakout (NEW Standalone Engine)

Period: Exactly Last 30 Trading Days (Limited Time Window)
Data: Real MT5 Historical Candlesticks (EURUSD, GBPUSD, USDJPY, USDCAD)
Evaluation Standard: Real Prop Backtest Formula (NYS $10k, $50 / 0.50% risk, ECN commissions, spreads, slippage)
"""

import sys
import os
import json
import datetime
import numpy as np
import pandas as pd
import MetaTrader5 as mt5

BASE_DIR = r"C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os"
sys.path.insert(0, BASE_DIR)
sys.path.insert(0, r"C:\Users\HP\.gemini\antigravity-ide\scratch\forex-prop-bot")

from quant_strategy_suite_v1 import MarketMegatrends
from services.backtester.strategy_suite import STRATEGIES, add_indicators, _arrays

def run_head_to_head_test():
    if not mt5.initialize():
        print("Failed to initialize MT5")
        return

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "USDCAD"]
    days = 30
    bars_needed = 96 * days + 1000

    print(f"=== FETCHING EXACT LAST 30 DAYS MT5 DATA FOR {symbols} ===")
    market_data = {}
    for sym in symbols:
        r15 = mt5.copy_rates_from_pos(sym, mt5.TIMEFRAME_M15, 0, bars_needed)
        rh1 = mt5.copy_rates_from_pos(sym, mt5.TIMEFRAME_H1, 0, 24 * days + 300)
        rh4 = mt5.copy_rates_from_pos(sym, mt5.TIMEFRAME_H4, 0, 6 * days + 200)
        if r15 is not None and len(r15) > 1000:
            df = pd.DataFrame(r15)
            df['time'] = pd.to_datetime(df['time'], unit='s', utc=True)
            df = df.set_index('time')
            df = df[['open', 'high', 'low', 'close', 'tick_volume']].astype(float)
            market_data[sym] = {"df": df, "r15": r15, "rh1": rh1, "rh4": rh4}
            print(f"  [+] {sym}: {len(df)} bars fetched (from {df.index[0]} to {df.index[-1]})")
    mt5.shutdown()

    # Common Prop Evaluation Configuration
    cfg = {
        "starting_balance": 10000.00,
        "risk_pct": 0.50, # $50 risk per trade (Tier 2 Growth)
        "comm_per_lot": 7.00,
        "spread_points": 12, # 1.2 pips
        "slippage_points": 5, # 0.5 pip
        "be_trigger_r": 1.8, # +1.8R BE trigger
        "partial_close_r": 2.0, # +2.0R Partial
        "trail_trigger_r": 2.0, # +2.0R Trail
        "trail_dist_pct": 0.60
    }

    # ─────────────────────────────────────────────────────────────
    # 1. EVALUATE ASIAN RANGE BREAKOUT (NEW)
    # ─────────────────────────────────────────────────────────────
    print("\n>>> SIMULATING STRATEGY 1: ASIAN RANGE BREAKOUT (NEW) <<<")
    asian_trades = []
    asian_balance = cfg["starting_balance"]
    asian_peak = asian_balance
    asian_max_dd = 0.0

    for sym in symbols:
        df = market_data[sym]["df"]
        d = add_indicators(df)
        A = _arrays(d)
        n = len(d)
        point = 0.01 if "JPY" in sym else 0.00001
        contract = 100000

        # Simulate last 30 days (last 96 * 30 bars)
        start_idx = max(900, n - (96 * days))
        i = start_idx

        while i < n - 1:
            sig = STRATEGIES["asian_breakout"](A, i, {"rr": 2.5, "asian_end": 7, "min_risk_atr": 0.2, "max_risk_atr": 6.0, "risk_pct": cfg["risk_pct"]})
            if not sig:
                i += 1
                continue

            side = sig["direction"]
            entry_px = A["open"][i + 1]
            sl_px = sig["sl"]
            risk_dist = abs(entry_px - sl_px)
            if risk_dist <= 0:
                i += 1
                continue

            tp_px = entry_px + (2.5 * risk_dist) if side == "BUY" else entry_px - (2.5 * risk_dist)
            atr = A["atr"][i]

            # Lots calculation for $50 risk
            lots = max(0.01, min(10.0, round(50.0 / (risk_dist * contract), 2)))
            total_friction = (lots * cfg["comm_per_lot"]) + ((cfg["spread_points"] + cfg["slippage_points"]) * point * lots * contract)

            # Trade execution & management
            curr_sl = sl_px
            be_active = False
            trail_active = False
            peak_r = 0.0
            j = i + 1
            exit_px = None
            exit_reason = None
            end_bar = min(n - 1, j + 96)

            while j <= end_bar:
                bh, bl = A["high"][j], A["low"][j]
                if side == "BUY":
                    floating_r = (bh - entry_px) / risk_dist
                    peak_r = max(peak_r, floating_r)
                    if not be_active and peak_r >= cfg["be_trigger_r"]:
                        be_active = True
                        curr_sl = max(curr_sl, entry_px + (10 * point))
                    if peak_r >= cfg["trail_trigger_r"]:
                        trail_active = True
                        step = bh - (cfg["trail_dist_pct"] * risk_dist)
                        if step > curr_sl: curr_sl = step
                    if bl <= curr_sl:
                        exit_px = curr_sl
                        exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if be_active else "STOP_LOSS")
                        break
                    elif bh >= tp_px:
                        exit_px = tp_px
                        exit_reason = "TAKE_PROFIT"
                        break
                else: # SELL
                    floating_r = (entry_px - bl) / risk_dist
                    peak_r = max(peak_r, floating_r)
                    if not be_active and peak_r >= cfg["be_trigger_r"]:
                        be_active = True
                        curr_sl = min(curr_sl, entry_px - (10 * point))
                    if peak_r >= cfg["trail_trigger_r"]:
                        trail_active = True
                        step = bl + (cfg["trail_dist_pct"] * risk_dist)
                        if step < curr_sl: curr_sl = step
                    if bh >= curr_sl:
                        exit_px = curr_sl
                        exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if be_active else "STOP_LOSS")
                        break
                    elif bl <= tp_px:
                        exit_px = tp_px
                        exit_reason = "TAKE_PROFIT"
                        break
                j += 1

            if exit_px is None:
                exit_px = A["close"][end_bar]
                exit_reason = "TIME_CLOSE"

            gross = ((exit_px - entry_px) if side == "BUY" else (entry_px - exit_px)) * lots * contract
            net = gross - total_friction
            asian_balance += net
            if asian_balance > asian_peak: asian_peak = asian_balance
            dd = asian_peak - asian_balance
            if dd > asian_max_dd: asian_max_dd = dd

            asian_trades.append({
                "time": str(d.index[i + 1]), "sym": sym, "side": side, "lots": lots,
                "entry": entry_px, "exit": exit_px, "net_pnl": net, "outcome": exit_reason
            })
            i = max(i + 1, j)

    # ─────────────────────────────────────────────────────────────
    # 2. EVALUATE ACCOUNT 1 DUAL-ENGINE (MEGATREND + SESSION BREAKOUT)
    # ─────────────────────────────────────────────────────────────
    print(">>> SIMULATING STRATEGY 2: ACCOUNT 1 DUAL-ENGINE (MEGATREND + SESSION BREAKOUT) <<<")
    acc1_trades = []
    acc1_balance = cfg["starting_balance"]
    acc1_peak = acc1_balance
    acc1_max_dd = 0.0

    strat_mega = MarketMegatrends({"risk_reward_ratio": 2.50})

    for sym in symbols:
        df = market_data[sym]["df"]
        d = add_indicators(df)
        A = _arrays(d)
        n = len(d)
        point = 0.01 if "JPY" in sym else 0.00001
        contract = 100000

        start_idx = max(900, n - (96 * days))
        i = start_idx

        while i < n - 1:
            bar_time = d.index[i]
            hr = bar_time.hour
            kz = "LONDON" if 7 <= hr <= 10 else ("NY" if 13 <= hr <= 15 else None)

            # Check Megatrend first
            sig = None
            m15_sub = [{"open": float(A["open"][k]), "high": float(A["high"][k]), "low": float(A["low"][k]), "close": float(A["close"][k])} for k in range(max(0, i-200), i+1)]
            # Construct H1/H4 mock bars from M15
            h1_sub = m15_sub[::4]
            h4_sub = m15_sub[::16]

            mega_res = strat_mega.generate_signal(sym, m15_sub, h1_sub, h4_sub, hr)
            if mega_res and mega_res.get("action") in ("BUY", "SELL"):
                sig = {
                    "direction": mega_res["action"],
                    "sl": mega_res["sl"],
                    "engine": "MEGATREND"
                }
            elif kz:
                # Session Breakout during London/NY
                sb_res = STRATEGIES["orb_london" if kz == "LONDON" else "orb_ny"](A, i, {"rr": 2.5, "orb_hours": (7, 13), "orb_window": 3, "min_risk_atr": 0.2, "max_risk_atr": 6.0, "risk_pct": cfg["risk_pct"]})
                if sb_res:
                    sig = {
                        "direction": sb_res["direction"],
                        "sl": sb_res["sl"],
                        "engine": f"SESSION_{kz}"
                    }

            if not sig:
                i += 1
                continue

            side = sig["direction"]
            entry_px = A["open"][i + 1]
            sl_px = sig["sl"]
            risk_dist = abs(entry_px - sl_px)
            if risk_dist <= 0:
                i += 1
                continue

            tp_px = entry_px + (2.5 * risk_dist) if side == "BUY" else entry_px - (2.5 * risk_dist)

            lots = max(0.01, min(10.0, round(50.0 / (risk_dist * contract), 2)))
            total_friction = (lots * cfg["comm_per_lot"]) + ((cfg["spread_points"] + cfg["slippage_points"]) * point * lots * contract)

            curr_sl = sl_px
            be_active = False
            trail_active = False
            peak_r = 0.0
            j = i + 1
            exit_px = None
            exit_reason = None
            end_bar = min(n - 1, j + 96)

            while j <= end_bar:
                bh, bl = A["high"][j], A["low"][j]
                if side == "BUY":
                    floating_r = (bh - entry_px) / risk_dist
                    peak_r = max(peak_r, floating_r)
                    if not be_active and peak_r >= cfg["be_trigger_r"]:
                        be_active = True
                        curr_sl = max(curr_sl, entry_px + (10 * point))
                    if peak_r >= cfg["trail_trigger_r"]:
                        trail_active = True
                        step = bh - (cfg["trail_dist_pct"] * risk_dist)
                        if step > curr_sl: curr_sl = step
                    if bl <= curr_sl:
                        exit_px = curr_sl
                        exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if be_active else "STOP_LOSS")
                        break
                    elif bh >= tp_px:
                        exit_px = tp_px
                        exit_reason = "TAKE_PROFIT"
                        break
                else: # SELL
                    floating_r = (entry_px - bl) / risk_dist
                    peak_r = max(peak_r, floating_r)
                    if not be_active and peak_r >= cfg["be_trigger_r"]:
                        be_active = True
                        curr_sl = min(curr_sl, entry_px - (10 * point))
                    if peak_r >= cfg["trail_trigger_r"]:
                        trail_active = True
                        step = bl + (cfg["trail_dist_pct"] * risk_dist)
                        if step < curr_sl: curr_sl = step
                    if bh >= curr_sl:
                        exit_px = curr_sl
                        exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if be_active else "STOP_LOSS")
                        break
                    elif bl <= tp_px:
                        exit_px = tp_px
                        exit_reason = "TAKE_PROFIT"
                        break
                j += 1

            if exit_px is None:
                exit_px = A["close"][end_bar]
                exit_reason = "TIME_CLOSE"

            gross = ((exit_px - entry_px) if side == "BUY" else (entry_px - exit_px)) * lots * contract
            net = gross - total_friction
            acc1_balance += net
            if acc1_balance > acc1_peak: acc1_peak = acc1_balance
            dd = acc1_peak - acc1_balance
            if dd > acc1_max_dd: acc1_max_dd = dd

            acc1_trades.append({
                "time": str(d.index[i + 1]), "sym": sym, "side": side, "lots": lots,
                "entry": entry_px, "exit": exit_px, "net_pnl": net, "outcome": exit_reason
            })
            i = max(i + 1, j)

    # ─────────────────────────────────────────────────────────────
    # STATISTICAL METRICS COMPARISON
    # ─────────────────────────────────────────────────────────────
    def calc_metrics(trades, bal, max_dd):
        t_count = len(trades)
        if t_count == 0: return {"trades": 0, "win%": 0.0, "pf": 0.0, "profit": 0.0, "max_dd": 0.0, "dd_pct": 0.0}
        wins = [t for t in trades if t["net_pnl"] > 0]
        losses = [t for t in trades if t["net_pnl"] <= 0]
        g_win = sum(t["net_pnl"] for t in wins)
        g_loss = abs(sum(t["net_pnl"] for t in losses))
        win_rate = (len(wins) / t_count) * 100.0
        pf = (g_win / g_loss) if g_loss > 0 else 99.0
        net_prof = bal - 10000.00
        dd_pct = (max_dd / 10000.00) * 100.0
        return {
            "trades": t_count,
            "win%": round(win_rate, 2),
            "pf": round(pf, 2),
            "profit": round(net_prof, 2),
            "max_dd": round(max_dd, 2),
            "dd_pct": round(dd_pct, 2),
            "tp_hits": len([t for t in trades if t["outcome"] == "TAKE_PROFIT"]),
            "trail_locks": len([t for t in trades if t["outcome"] == "TRAIL_LOCK"]),
            "be_ctc": len([t for t in trades if t["outcome"] == "BE_CTC"]),
            "sl_hits": len([t for t in trades if t["outcome"] == "STOP_LOSS"]),
        }

    m_asian = calc_metrics(asian_trades, asian_balance, asian_max_dd)
    m_acc1 = calc_metrics(acc1_trades, acc1_balance, acc1_max_dd)

    res_table = [
        {"Strategy": "Asian Range Breakout (NEW)", **m_asian},
        {"Strategy": "Account 1 Dual-Engine (Current)", **m_acc1}
    ]
    df_res = pd.DataFrame(res_table)
    print("\n" + "="*95)
    print("HEAD-TO-HEAD AUDIT: EXACT LAST 30 DAYS (REAL MT5 DATA - EURUSD, GBPUSD, USDJPY, USDCAD)")
    print("="*95)
    print(df_res.to_string(index=False))

    # Save detailed comparison report
    with open("head_to_head_results.json", "w") as f:
        json.dump({"asian_breakout": m_asian, "account_1": m_acc1}, f, indent=2)

if __name__ == "__main__":
    run_head_to_head_test()
