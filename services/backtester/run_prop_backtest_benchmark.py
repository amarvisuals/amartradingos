"""
REAL BACKTEST FORMULA QUANT BENCHMARK SUITE
Applies the institutional prop evaluation standard:
 - Starting Balance: $10,000.00 USD
 - Leverage: 1:100
 - Risk per Trade: 0.35% ($35.00 fixed cash risk)
 - Target: +$800.00 (+8.0% Phase 1)
 - Max Permitted Drawdown: $1,000.00 (10.0%)
 - Daily Circuit Breaker: -$150.00
 - CTC (Close-to-Cost) Break-Even: Triggered at +1.2R (SL -> Entry + 0.25 ATR)
 - Dynamic Trailing-Stop Profit Lock: Activated at +1.5R (Trails 0.60 * Initial SL distance)
 - Friction: ECN Commission ($7.00/lot round-trip) + Live Spread + 1.0 Pip Slippage Buffer
 - Multi-bar High-Fidelity Intraday Simulation (M15 Bar Evaluation)
"""

import os
import sys
import json
import datetime
import numpy as np
import pandas as pd
from decimal import Decimal

# Add system paths
BASE_DIR = r"C:\Users\HP\.gemini\antigravity\scratch\amar-trading-os"
sys.path.insert(0, BASE_DIR)
sys.path.insert(0, os.path.join(BASE_DIR, "services", "backtester"))

from services.backtester.strategy_suite import STRATEGIES, add_indicators, _arrays, to_df

def fetch_mt5_rates(symbol="XAUUSD", timeframe="M15", num_bars=15000):
    try:
        import MetaTrader5 as mt5
        if not mt5.initialize():
            print(f"Warning: MT5 initialize failed: {mt5.last_error()}")
            return None
        tf = mt5.TIMEFRAME_M15 if timeframe == "M15" else mt5.TIMEFRAME_H1
        rates = mt5.copy_rates_from_pos(symbol, tf, 0, num_bars)
        mt5.shutdown()
        if rates is not None and len(rates) > 0:
            df = pd.DataFrame(rates)
            df['time'] = pd.to_datetime(df['time'], unit='s', utc=True)
            df = df.set_index('time')
            df = df[['open', 'high', 'low', 'close', 'tick_volume']].astype(float)
            print(f"Successfully fetched {len(df)} real M15 bars for {symbol} directly from MT5!")
            return df
    except Exception as e:
        print(f"MT5 fetch exception: {e}")
    return None

def run_real_prop_backtest(df_m15, symbol="XAUUSD", strategy_name="orb_london", cfg=None):
    """
    Executes backtest strictly following REAL_BACKTEST_FORMULA_FOREX_PROP.md:
      - Starting Balance: $10,000.00
      - Risk: 0.35% ($35.00)
      - CTC @ +1.2R -> Moves SL to Entry + 0.25 ATR
      - Trail-Lock @ +1.5R -> Trails 0.60 * Risk
      - Daily circuit breaker: -$150.00
      - Hard Max DD: $1,000.00
    """
    default_cfg = {
        "starting_balance": 10000.00,
        "risk_pct": 0.35, # 0.35% = $35
        "target_profit": 800.00, # +8%
        "max_dd_limit": 1000.00, # 10%
        "daily_loss_limit": 150.00, # $150
        "commission_per_lot": 7.00,
        "spread_points": 25 if "XAU" in symbol else 12, # in points
        "slippage_points": 10 if "XAU" in symbol else 5,
        "contract_size": 100 if "XAU" in symbol else 100000,
        "point_val": 0.01 if "XAU" in symbol else 0.00001,
        "ctc_r_trigger": 1.2, # CTC at +1.2R
        "trail_r_trigger": 1.5, # Trail lock at +1.5R
        "trail_dist_pct": 0.60, # 60% of original SL
    }
    c = {**default_cfg, **(cfg or {})}

    # Add indicators for strategy suite
    d = add_indicators(df_m15)
    A = _arrays(d)
    fn = STRATEGIES[strategy_name]

    balance = c["starting_balance"]
    peak_balance = balance
    max_dd_usd = 0.0
    daily_pnl = 0.0
    current_day = None

    trades = []
    trade_num = 1
    circuit_breaker_tripped = False

    n = len(d)
    warm = 900
    i = warm

    while i < n - 1:
        bar_time = d.index[i]
        bar_date = bar_time.date()

        if current_day != bar_date:
            current_day = bar_date
            daily_pnl = 0.0
            circuit_breaker_tripped = False

        if circuit_breaker_tripped:
            i += 1
            continue

        sig = fn(A, i, {"risk_pct": c["risk_pct"], "atr_period": 14, "rr": 2.0, "orb_hours": (7, 13), "orb_window": 3, "asian_end": 7, "adx_trend_min": 25, "max_trades_per_day": 3, "min_risk_atr": 0.2, "max_risk_atr": 6.0})
        if not sig:
            i += 1
            continue

        side = sig["direction"]
        entry_price = A["open"][i + 1]
        sl_price = sig["sl"]
        tp_price = sig["tp"]
        atr = A["atr"][i]

        risk_dist = abs(entry_price - sl_price)
        if risk_dist <= 0:
            i += 1
            continue

        # Position Sizing: exact $35 risk
        risk_cash = balance * (c["risk_pct"] / 100.0) # ~$35
        # Lot Size = Risk Cash / (Risk Dist * Contract Size)
        calc_lots = risk_cash / (risk_dist * c["contract_size"])
        lots = max(0.01, min(20.0, round(calc_lots, 2)))

        # Actual risk in USD
        actual_risk_usd = risk_dist * lots * c["contract_size"]

        # Friction costs
        comm = lots * c["commission_per_lot"]
        spread_cost = (c["spread_points"] * c["point_val"]) * lots * c["contract_size"]
        slippage_cost = (c["slippage_points"] * c["point_val"]) * lots * c["contract_size"]
        total_friction = comm + spread_cost + slippage_cost

        # Advanced Trade Management: CTC + Trailing-Stop
        curr_sl = sl_price
        ctc_triggered = False
        trail_active = False
        peak_r = 0.0

        j = i + 1
        end_bar = min(n - 1, j + 96) # max 24 hours
        exit_price = None
        exit_reason = None
        exit_time = None

        while j <= end_bar:
            bh, bl, bc = A["high"][j], A["low"][j], A["close"][j]
            cur_time = d.index[j]

            # Calculate floating favorable excursion (MFE in R)
            if side == "BUY":
                floating_r = (bh - entry_price) / risk_dist
                peak_r = max(peak_r, floating_r)

                # Check CTC Break-Even at +1.2R
                if not ctc_triggered and peak_r >= c["ctc_r_trigger"]:
                    ctc_triggered = True
                    curr_sl = max(curr_sl, entry_price + (0.25 * atr))

                # Check Trailing Stop Lock at +1.5R
                if peak_r >= c["trail_r_trigger"]:
                    trail_active = True
                    trail_step = bh - (c["trail_dist_pct"] * risk_dist)
                    if trail_step > curr_sl:
                        curr_sl = trail_step

                # Check exits: SL first (conservative)
                if bl <= curr_sl:
                    exit_price = curr_sl
                    exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if ctc_triggered else "STOP_LOSS")
                    exit_time = cur_time
                    break
                elif bh >= tp_price:
                    exit_price = tp_price
                    exit_reason = "TAKE_PROFIT"
                    exit_time = cur_time
                    break

            else: # SELL
                floating_r = (entry_price - bl) / risk_dist
                peak_r = max(peak_r, floating_r)

                if not ctc_triggered and peak_r >= c["ctc_r_trigger"]:
                    ctc_triggered = True
                    curr_sl = min(curr_sl, entry_price - (0.25 * atr))

                if peak_r >= c["trail_r_trigger"]:
                    trail_active = True
                    trail_step = bl + (c["trail_dist_pct"] * risk_dist)
                    if trail_step < curr_sl:
                        curr_sl = trail_step

                if bh >= curr_sl:
                    exit_price = curr_sl
                    exit_reason = "TRAIL_LOCK" if trail_active else ("BE_CTC" if ctc_triggered else "STOP_LOSS")
                    exit_time = cur_time
                    break
                elif bl <= tp_price:
                    exit_price = tp_price
                    exit_reason = "TAKE_PROFIT"
                    exit_time = cur_time
                    break

            j += 1

        if exit_price is None:
            exit_price = A["close"][end_bar]
            exit_reason = "TIME_EXPIRY"
            exit_time = d.index[end_bar]

        # Calculate Net PnL
        gross_pnl = ((exit_price - entry_price) if side == "BUY" else (entry_price - exit_price)) * lots * c["contract_size"]
        net_pnl = gross_pnl - total_friction

        balance += net_pnl
        daily_pnl += net_pnl
        if balance > peak_balance:
            peak_balance = balance

        dd_usd = peak_balance - balance
        if dd_usd > max_dd_usd:
            max_dd_usd = dd_usd

        trades.append({
            "trade_num": trade_num,
            "strategy": strategy_name,
            "side": side,
            "entry_time": str(d.index[i + 1]),
            "exit_time": str(exit_time),
            "entry_price": float(entry_price),
            "exit_price": float(exit_price),
            "sl": float(sl_price),
            "tp": float(tp_price),
            "lots": float(lots),
            "gross_pnl": float(gross_pnl),
            "friction": float(total_friction),
            "net_pnl": float(net_pnl),
            "outcome": exit_reason,
            "balance": float(balance),
            "dd_usd": float(dd_usd),
            "peak_r": float(peak_r)
        })
        trade_num += 1

        # Check Daily Circuit Breaker
        if daily_pnl <= -c["daily_loss_limit"]:
            circuit_breaker_tripped = True

        # Advance pointer to trade exit
        i = max(i + 1, j)

    # Calculate overall metrics
    total_trades = len(trades)
    if total_trades == 0:
        return {
            "strategy": strategy_name, "trades": 0, "win%": 0.0, "pf": 0.0,
            "net_profit": 0.0, "max_dd_usd": 0.0, "max_dd_pct": 0.0, "passed": "NO"
        }

    wins = [t for t in trades if t["net_pnl"] > 0]
    losses = [t for t in trades if t["net_pnl"] <= 0]
    gross_win = sum(t["net_pnl"] for t in wins)
    gross_loss = abs(sum(t["net_pnl"] for t in losses))

    win_rate = (len(wins) / total_trades) * 100.0
    pf = (gross_win / gross_loss) if gross_loss > 0 else 99.0
    net_profit = balance - c["starting_balance"]
    max_dd_pct = (max_dd_usd / c["starting_balance"]) * 100.0

    passed = (
        net_profit >= c["target_profit"] and
        max_dd_usd <= c["max_dd_limit"] and
        pf >= 1.30 and
        win_rate >= 40.0
    )

    return {
        "strategy": strategy_name,
        "trades": total_trades,
        "win%": round(win_rate, 2),
        "pf": round(pf, 2),
        "net_profit": round(net_profit, 2),
        "max_dd_usd": round(max_dd_usd, 2),
        "max_dd_pct": round(max_dd_pct, 2),
        "tp_hits": len([t for t in trades if t["outcome"] == "TAKE_PROFIT"]),
        "trail_locks": len([t for t in trades if t["outcome"] == "TRAIL_LOCK"]),
        "be_ctc": len([t for t in trades if t["outcome"] == "BE_CTC"]),
        "sl_hits": len([t for t in trades if t["outcome"] == "STOP_LOSS"]),
        "passed": "PASSED" if passed else "no"
    }

if __name__ == "__main__":
    rates = fetch_mt5_rates("XAUUSD", "M15", 10000)
    if rates is None:
        print("Using synthetic deterministic M15 data...")
        from services.backtester.engine import generate_synthetic_gold_data
        rates = generate_synthetic_gold_data(datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=120), datetime.datetime.now(datetime.timezone.utc), "M15")

    results = []
    for name in STRATEGIES.keys():
        print(f"Evaluating {name} under Real Prop Backtest Formula...")
        res = run_real_prop_backtest(rates, "XAUUSD", name)
        results.append(res)

    res_df = pd.DataFrame(results).sort_values("pf", ascending=False)
    print("\n" + "="*80)
    print("REAL BACKTEST FORMULA QUANT BENCHMARK LEADERBOARD (NYS $10,000 PROP STANDARD)")
    print("="*80)
    print(res_df.to_string(index=False))
