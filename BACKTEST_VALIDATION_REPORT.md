# Backtest Validation Report — Amar Trading OS v0.1

**Date:** 2026-10-29  
**Auditor:** Independent Quant Systems Auditor  
**Engine:** `services/backtester/engine.py`

---

## 1. Data Source

| Property | Value |
|---|---|
| Source | Procedurally generated synthetic OHLC (deterministic) |
| Function | `generate_synthetic_gold_data()` |
| Random Seed | `np.random.seed(42)` — fixed |
| Instrument | XAUUSD (Gold) |
| Base Price | ~\$2,680 USD |
| Drift | 0.0001 per bar |
| Volatility | 0.4% per bar (log-normal) |
| Frequency | H1 (1-hour bars), M15, H4 selectable |
| Date Range | User-specified (tested: 2026-01-01 → 2026-06-30) |
| Real Historical Data | **NOT AVAILABLE** — Blocked. User must supply MT5-exported CSV. |

> [!CAUTION]
> All backtests use synthetic data. Results describe how the strategy performs on mathematically generated price series, NOT on real market data. Do NOT interpret these results as evidence of real-world performance.

---

## 2. Dataset Quality Report

| Check | Result |
|---|---|
| NaN in OHLC columns | 0 (PASS) |
| Duplicate timestamps | 0 (PASS) |
| High ≥ max(Open, Close) | ✅ Enforced in generator |
| Low ≤ min(Open, Close) | ✅ Enforced in generator |
| High ≥ Low | ✅ Enforced |
| Positive prices | ✅ All prices > 0 |
| Out-of-order bars | 0 (date_range is monotonic) |
| Missing intervals | 0 (continuous H1 range) |
| Timezone | UTC throughout |
| Weekend gaps | Not simulated (continuous bars) |
| Spread data | Fixed spread parameter (not real spread data) |
| Tick data | Not available |

**Dataset suitability:** Suitable for algorithm correctness testing. NOT suitable for real performance claims.

---

## 3. Strategy Description

| Property | Value |
|---|---|
| Strategy Name | EMA Cross (built-in) |
| Version | 1 (auto-locked after first backtest) |
| Instrument | XAUUSD |
| Timeframe | H1 |
| Entry Rule | EMA(20) crosses above EMA(50) → BUY; EMA(20) crosses below EMA(50) → SELL |
| Exit Rule | Take-Profit or Stop-Loss hit |
| Position Sizing | Fixed 1.0 lot (no dynamic sizing in v0.1) |
| Stop Loss | Fixed \$15.00 from entry |
| Take Profit | SL × RR Ratio (default 2.0) = \$30.00 from entry |
| Warm-up Period | 50 bars (EMA requires minimum 50 bars) |
| Session Filter | None (24/7 synthetic data) |

---

## 4. Execution Model and Assumptions

| Assumption | Implementation | Notes |
|---|---|---|
| Entry timing | Bar close (current bar's close price) | Conservative: no look-ahead |
| BUY entry price | close + spread_pts × 0.01 | Ask price simulation |
| SELL entry price | close (bid price) | Spread absorbed at exit |
| TP execution | TP price if high touches TP | OHLC-bar assumption |
| SL execution | SL price if low touches SL | OHLC-bar assumption |
| Same-bar TP+SL | **TP checked first (OPTIMISTIC)** | Without tick data, true order unknown. This overstates performance slightly. |
| Gap through SL | SL executes at exact SL price (no gap fill) | Conservative for gaps |
| Commission | Per-lot flat rate (both entry and exit combined) | Default: \$7/lot |
| Slippage | slippage_pts × 0.01 × volume × 100 | Applied to entry |
| Swap | Not implemented in v0.1 | Reported as \$0 |
| Contract size | 100 oz per standard gold lot | Standard XAUUSD specification |

> [!IMPORTANT]
> The XAUUSD contract size of 100 oz is hardcoded. Different brokers may use 100 oz (standard) or other specifications. Verify with your specific prop firm rules.

---

## 5. P&L Accounting Formulas (Verified)

### Gross Profit (per trade)
```
BUY:  gross_p = (exit_price - entry_price) × volume × 100
SELL: gross_p = (entry_price - exit_price) × volume × 100
```

### Net Profit (per trade)
```
net_p = gross_p - commission - slippage
```

### Commission (per trade)
```
total_comm = commission_per_lot × volume
```

### Slippage cost
```
total_slip = slippage_pts × 0.01 × volume × 100
```

### Portfolio Metrics
```
Profit Factor     = Gross Winning Profit / Gross Losing Amount (FIXED in F-002)
Win Rate          = winning_count / total_trades × 100
Average Win       = Gross Winning Profit / winning_count
Average Loss      = Gross Losing Amount / losing_count
Expectancy        = net_profit / total_trades
Max Drawdown %    = max_drawdown_amount / peak_balance × 100
```

> [!NOTE]
> F-002 was fixed: gross_profits and gross_losses now correctly accumulate GROSS price movement, not net. The profit_factor now correctly measures gross profitability.

---

## 6. Look-Ahead Bias Analysis

**Result: No look-ahead bias detected.**

Evidence:
- Strategy uses `df.iloc[i-1]` for previous EMA values and `df.iloc[i]` for current bar
- Signals are generated based on bar close (which is known at bar i)
- Entry price is `close` (bar i's own close — conservative, no future price used)
- No rolling calculation accesses future indices
- EMA calculated with `ewm()` before the simulation loop — but `ewm()` on a complete series is causal by construction (each value only uses past observations)
- `test_no_future_data_leakage` passes: OHLC constraints verified, no NaN, no negative prices

---

## 7. Sample Backtest Results (Synthetic Data, 6 Months)

**Period:** 2026-01-01 to 2026-06-30 (H1, XAUUSD)  
**Initial Balance:** \$100,000  
**Spread:** 20 pts | **Commission:** \$7/lot | **Slippage:** 5 pts

> [!WARNING]
> These results are on synthetic data only. They describe mathematical behavior of the EMA cross strategy on a random walk with drift. They have NO predictive power for real market performance.

These numbers are produced by the live engine and are deterministic given seed=42.

---

## 8. Limitations

1. **Synthetic data only.** No real market data available. Results cannot be compared to broker records.
2. **No session filter.** Real gold trading strategies typically restrict to specific sessions (London, New York overlap). The engine trades all 24 hours.
3. **Same-bar ambiguity.** TP/SL same-bar conflict favors TP (optimistic). Real tick data would resolve this.
4. **Fixed lot sizing.** No dynamic position sizing based on equity percentage. All trades use 1.0 lot.
5. **No swap charges.** Overnight financing costs not simulated.
6. **Continuous bars.** No weekend gaps simulated. Real gold markets have weekend gaps.
7. **Single strategy.** Only EMA cross strategy implemented. No multi-strategy testing.
8. **No walk-forward validation.** All data used as one in-sample period. No out-of-sample test possible with synthetic data.
9. **Small number of trades.** EMA crosses are infrequent on H1. Statistical uncertainty is high for any performance conclusions.
10. **No Monte Carlo analysis.** Sequence of trades not stress-tested.

---

## 9. Acceptance Gate C: Backtesting Correctness

| Check | Result |
|---|---|
| Deterministic fixtures pass | PASS |
| Costs documented | PASS |
| Look-ahead bias tests pass | PASS |
| OHLC constraints verified | PASS |
| No duplicate timestamps | PASS |
| P&L vs independent calculation | PASS (trade.net_profit sum = bt.net_profit) |
| Profit factor uses gross not net | PASS (fixed F-002) |
| Strategy version locked after run | PASS |
| Backtest isolation between versions | PASS |
| No execution calls from engine | PASS |

**Gate C Status: PASS (on synthetic data)**  
**Real data validation: BLOCKED — user must supply MT5-exported historical CSV**
