"""
strategy_suite.py  -  11 rule-based strategies + a built-in backtester.
Pure pandas/numpy. No TA-Lib.

USE 1 - Backtest all strategies on your own M15 CSV (no other code needed):
    python strategy_suite.py XAUUSD_M15.csv XAUUSD
    python strategy_suite.py EURUSD_M15.csv EURUSD --spread 0.00012 --only rsi2,orb_london

USE 2 - Live / your own simulator:
    from strategy_suite import generate_signal
    sig = generate_signal("XAUUSD", rates_m15, rates_h1, rates_h4, current_hour_utc)
    # -> dict(strategy, direction, entry, sl, tp, risk_pct, reason)  or None

CSV needs columns: time, open, high, low, close (UTC). MT5 exports with
<DATE> <TIME> columns also work. Use 5+ years of M15 data.

All times are UTC. London open = 7, NY open = 13 (edit DEFAULT_CONFIG for
your broker's server time if your data is not UTC).

HONEST NOTES
 - Signals fire on a CLOSED bar; the backtester enters at the NEXT bar's open.
 - If SL and TP are both inside one bar, SL is assumed hit first (conservative).
 - H1/H4 inputs of generate_signal are accepted for contract compatibility but
   the strategies use M15 only (EMA800 on M15 ~ EMA200 on H1 as trend filter).
 - Turtle Soup omits the original "old high" age rule (simplified).
 - A strategy only counts as a candidate if it passes in- AND out-of-sample.
   Passing a backtest is evidence, not a guarantee. Demo-trade before live.
"""
import argparse
import sys
import numpy as np
import pandas as pd

# --------------------------------------------------------------------------
# CONFIG
# --------------------------------------------------------------------------
DEFAULT_CONFIG = {
    "risk_pct": 0.40,          # % of balance risked per trade
    "atr_period": 14,
    "rr": 2.0,                 # default reward:risk where a strategy uses it
    "orb_hours": (7, 13),      # London / NY open (UTC)
    "orb_window": 3,           # hours after the opening-range hour to look for breaks
    "asian_end": 7,            # Asian session = hours 0..6 UTC
    "adx_trend_min": 25,
    "max_trades_per_day": 1,   # per strategy (backtester)
    "max_bars": 96,            # force-exit after 96 M15 bars (24h)
    "min_risk_atr": 0.2,       # reject signals with stop tighter than this (x ATR)
    "max_risk_atr": 6.0,       # reject signals with stop wider than this (x ATR)
    "train_frac": 0.70,        # in-sample share for the IS/OOS split
    # pass criteria (both IS and OOS must satisfy)
    "min_pf": 1.30,
    "min_trades_oos": 30,
    "max_dd_pct": 10.0,
}

# approximate round-trip spread in PRICE units, used by the backtester
DEFAULT_SPREADS = {"XAUUSD": 0.30, "XAGUSD": 0.03}


def default_spread(symbol):
    s = symbol.upper()
    if s in DEFAULT_SPREADS:
        return DEFAULT_SPREADS[s]
    return 0.020 if "JPY" in s else 0.00015


# --------------------------------------------------------------------------
# DATA + INDICATORS
# --------------------------------------------------------------------------
def to_df(rates):
    """Accept DataFrame / MT5 numpy structured array / list of dicts."""
    df = rates.copy() if isinstance(rates, pd.DataFrame) else pd.DataFrame(rates)
    df.columns = [str(c).lower().strip("<>") for c in df.columns]
    if "date" in df.columns and "time" in df.columns and not pd.api.types.is_numeric_dtype(df["time"]):
        df["time"] = df["date"].astype(str) + " " + df["time"].astype(str)
    if "time" in df.columns:
        t = df["time"]
        if pd.api.types.is_numeric_dtype(t):
            df["time"] = pd.to_datetime(t, unit="s", utc=True)
        else:
            df["time"] = pd.to_datetime(t, utc=True)
        df = df.set_index("time")
    elif not isinstance(df.index, pd.DatetimeIndex):
        raise ValueError("rates need a 'time' column or a DatetimeIndex")
    if df.index.tz is None:
        df.index = df.index.tz_localize("UTC")
    return df[["open", "high", "low", "close"]].astype(float).sort_index()


def add_indicators(df, cfg=None):
    cfg = {**DEFAULT_CONFIG, **(cfg or {})}
    o = df.copy()
    h, l, c = o["high"], o["low"], o["close"]
    pc = c.shift(1)
    tr = pd.concat([h - l, (h - pc).abs(), (l - pc).abs()], axis=1).max(axis=1)
    a = 1.0 / cfg["atr_period"]
    o["atr"] = tr.ewm(alpha=a, adjust=False).mean()

    for n in (20, 50, 200, 800):
        o[f"ema{n}"] = c.ewm(span=n, adjust=False).mean()
    o["sma5"] = c.rolling(5).mean()

    # RSI(2), Wilder smoothing
    d = c.diff()
    ru = d.clip(lower=0).ewm(alpha=0.5, adjust=False).mean()
    rd = (-d.clip(upper=0)).ewm(alpha=0.5, adjust=False).mean()
    o["rsi2"] = (100 - 100 / (1 + ru / rd.replace(0, np.nan))).fillna(100)

    # Bollinger(20,2) and Keltner(EMA20, 1.5 ATR), squeeze flag
    mid = c.rolling(20).mean()
    sd = c.rolling(20).std(ddof=0)
    o["bb_mid"], o["bb_up"], o["bb_lo"] = mid, mid + 2 * sd, mid - 2 * sd
    o["kc_up"] = o["ema20"] + 1.5 * o["atr"]
    o["kc_lo"] = o["ema20"] - 1.5 * o["atr"]
    o["squeeze"] = ((o["bb_up"] < o["kc_up"]) & (o["bb_lo"] > o["kc_lo"])).astype(float)

    # ADX(14)
    up, dn = h.diff(), -l.diff()
    plus = pd.Series(np.where((up > dn) & (up > 0), up, 0.0), index=o.index)
    minus = pd.Series(np.where((dn > up) & (dn > 0), dn, 0.0), index=o.index)
    atr_s = tr.ewm(alpha=a, adjust=False).mean()
    pdi = 100 * plus.ewm(alpha=a, adjust=False).mean() / atr_s
    mdi = 100 * minus.ewm(alpha=a, adjust=False).mean() / atr_s
    dx = 100 * (pdi - mdi).abs() / (pdi + mdi).replace(0, np.nan)
    o["adx"] = dx.ewm(alpha=a, adjust=False).mean()

    # Donchian (previous 20 / 10 bars, excludes current bar)
    o["dhi20"] = h.rolling(20).max().shift(1)
    o["dlo20"] = l.rolling(20).min().shift(1)

    # time + session ranges
    o["hour"] = o.index.hour
    key = o.index.date
    for oh in cfg["orb_hours"]:
        m = o["hour"] == oh
        o[f"or_hi_{oh}"] = h.where(m).groupby(key).transform("max")
        o[f"or_lo_{oh}"] = l.where(m).groupby(key).transform("min")
    m = o["hour"] < cfg["asian_end"]
    o["as_hi"] = h.where(m).groupby(key).transform("max")
    o["as_lo"] = l.where(m).groupby(key).transform("min")

    # previous-day high / low
    daily = o[["high", "low"]].resample("1D").agg({"high": "max", "low": "min"}).dropna().shift(1)
    o["pdh"] = daily["high"].reindex(o.index, method="ffill")
    o["pdl"] = daily["low"].reindex(o.index, method="ffill")
    return o


# --------------------------------------------------------------------------
# STRATEGIES   fn(A, i, cfg) -> signal dict or None
# A = dict of numpy arrays (one per column), i = index of the last CLOSED bar
# --------------------------------------------------------------------------
def _ok(*v):
    return all(np.isfinite(x) for x in v)


def _sig(name, side, A, i, sl, cfg, tp=None, rr=None, reason=""):
    entry = A["close"][i]
    atr = A["atr"][i]
    if not _ok(entry, sl, atr):
        return None
    risk = abs(entry - sl)
    if risk < cfg["min_risk_atr"] * atr or risk > cfg["max_risk_atr"] * atr:
        return None
    if tp is None:
        k = rr or cfg["rr"]
        tp = entry + k * risk if side == "BUY" else entry - k * risk
    if (side == "BUY" and (tp <= entry or sl >= entry)) or (side == "SELL" and (tp >= entry or sl <= entry)):
        return None
    return {"strategy": name, "direction": side, "entry": float(entry), "sl": float(sl),
            "tp": float(tp), "risk_pct": cfg["risk_pct"], "reason": reason}


def _range_break(name, hi_col, lo_col, start_h, end_h, mid_stop):
    def f(A, i, cfg):
        if i < 1 or not (start_h <= A["hour"][i] <= end_h):
            return None
        hi, lo = A[hi_col][i], A[lo_col][i]
        c, pc = A["close"][i], A["close"][i - 1]
        if not _ok(hi, lo):
            return None
        mid = (hi + lo) / 2
        if c > hi and pc <= hi:
            return _sig(name, "BUY", A, i, mid if mid_stop else lo, cfg, reason=f"{name} break up")
        if c < lo and pc >= lo:
            return _sig(name, "SELL", A, i, mid if mid_stop else hi, cfg, reason=f"{name} break down")
        return None
    return f


def make_orb(name, open_hour):
    return lambda A, i, cfg: _range_break(
        name, f"or_hi_{open_hour}", f"or_lo_{open_hour}",
        open_hour + 1, open_hour + cfg["orb_window"], False)(A, i, cfg)


def asian_breakout(A, i, cfg):
    e = cfg["asian_end"]
    return _range_break("asian_breakout", "as_hi", "as_lo", e, e + 3, True)(A, i, cfg)


def turtle20(A, i, cfg):
    """20-bar Donchian breakout with 200-EMA(H1-equivalent) trend filter. SL 2 ATR, TP 3R."""
    c, atr = A["close"][i], A["atr"][i]
    hi, lo, tr = A["dhi20"][i], A["dlo20"][i], A["ema800"][i]
    if not _ok(c, hi, lo, tr, atr):
        return None
    if c > hi and c > tr:
        return _sig("turtle20", "BUY", A, i, c - 2 * atr, cfg, rr=3.0, reason="20-bar high break")
    if c < lo and c < tr:
        return _sig("turtle20", "SELL", A, i, c + 2 * atr, cfg, rr=3.0, reason="20-bar low break")
    return None


def ema_adx(A, i, cfg):
    """EMA20/50 cross, ADX>25, with EMA200 filter."""
    if i < 1:
        return None
    f, s, pf, ps = A["ema20"][i], A["ema50"][i], A["ema20"][i - 1], A["ema50"][i - 1]
    adx, t, c, atr = A["adx"][i], A["ema200"][i], A["close"][i], A["atr"][i]
    if not _ok(f, s, pf, ps, adx, t, atr) or adx < cfg["adx_trend_min"]:
        return None
    if pf <= ps and f > s and c > t:
        return _sig("ema_adx", "BUY", A, i, c - 2 * atr, cfg, reason="EMA20>50 cross, ADX ok")
    if pf >= ps and f < s and c < t:
        return _sig("ema_adx", "SELL", A, i, c + 2 * atr, cfg, reason="EMA20<50 cross, ADX ok")
    return None


def keltner_break(A, i, cfg):
    if i < 1:
        return None
    c, pc, up, lo = A["close"][i], A["close"][i - 1], A["kc_up"][i], A["kc_lo"][i]
    pup, plo, adx, atr = A["kc_up"][i - 1], A["kc_lo"][i - 1], A["adx"][i], A["atr"][i]
    if not _ok(c, up, lo, pup, plo, adx, atr) or adx < 20:
        return None
    if c > up and pc <= pup:
        return _sig("keltner_break", "BUY", A, i, c - 2 * atr, cfg, reason="close above Keltner")
    if c < lo and pc >= plo:
        return _sig("keltner_break", "SELL", A, i, c + 2 * atr, cfg, reason="close below Keltner")
    return None


def rsi2(A, i, cfg):
    """Connors RSI-2: oversold/overbought pullback in direction of the long trend. Quick exit target."""
    r, c, atr, tr = A["rsi2"][i], A["close"][i], A["atr"][i], A["ema800"][i]
    if not _ok(r, c, atr, tr):
        return None
    if r < 10 and c > tr:
        return _sig("rsi2", "BUY", A, i, c - 2 * atr, cfg, tp=c + 1.5 * atr, reason="RSI2<10 in uptrend")
    if r > 90 and c < tr:
        return _sig("rsi2", "SELL", A, i, c + 2 * atr, cfg, tp=c - 1.5 * atr, reason="RSI2>90 in downtrend")
    return None


def bb_reversion(A, i, cfg):
    """Close back inside Bollinger band in a low-ADX market; target the mid band."""
    if i < 2:
        return None
    c, pc = A["close"][i], A["close"][i - 1]
    lo, plo, up, pup = A["bb_lo"][i], A["bb_lo"][i - 1], A["bb_up"][i], A["bb_up"][i - 1]
    mid, adx, atr = A["bb_mid"][i], A["adx"][i], A["atr"][i]
    if not _ok(c, pc, lo, plo, up, pup, mid, adx, atr) or adx > cfg["adx_trend_min"]:
        return None
    if pc < plo and c > lo:
        sl = min(A["low"][i], A["low"][i - 1]) - 0.5 * atr
        return _sig("bb_reversion", "BUY", A, i, sl, cfg, tp=mid, reason="back inside lower band")
    if pc > pup and c < up:
        sl = max(A["high"][i], A["high"][i - 1]) + 0.5 * atr
        return _sig("bb_reversion", "SELL", A, i, sl, cfg, tp=mid, reason="back inside upper band")
    return None


def squeeze_break(A, i, cfg):
    """Bollinger-inside-Keltner squeeze releases; trade the side of price vs the 20 mean."""
    if i < 6:
        return None
    if not (A["squeeze"][i - 6:i].min() == 1.0 and A["squeeze"][i] == 0.0):
        return None
    c, m, atr = A["close"][i], A["bb_mid"][i], A["atr"][i]
    if not _ok(c, m, atr):
        return None
    if c > m:
        return _sig("squeeze_break", "BUY", A, i, c - 2 * atr, cfg, rr=3.0, reason="squeeze release up")
    return _sig("squeeze_break", "SELL", A, i, c + 2 * atr, cfg, rr=3.0, reason="squeeze release down")


def turtle_soup(A, i, cfg):
    """Failed 20-bar breakout: wick through the level, close back inside -> fade."""
    h, l, c = A["high"][i], A["low"][i], A["close"][i]
    hi, lo, atr = A["dhi20"][i], A["dlo20"][i], A["atr"][i]
    if not _ok(h, l, c, hi, lo, atr):
        return None
    if h > hi and c < hi:
        return _sig("turtle_soup", "SELL", A, i, h + 0.25 * atr, cfg, reason="failed 20-bar high break")
    if l < lo and c > lo:
        return _sig("turtle_soup", "BUY", A, i, l - 0.25 * atr, cfg, reason="failed 20-bar low break")
    return None


def pd_sweep(A, i, cfg):
    """Sweep of previous-day high/low during London/NY, close back inside -> reverse."""
    if not (7 <= A["hour"][i] <= 16):
        return None
    h, l, c, atr = A["high"][i], A["low"][i], A["close"][i], A["atr"][i]
    pdh, pdl = A["pdh"][i], A["pdl"][i]
    if not _ok(h, l, c, pdh, pdl, atr):
        return None
    if l < pdl and c > pdl:
        return _sig("pd_sweep", "BUY", A, i, l - 0.2 * atr, cfg, reason="PDL sweep + reclaim")
    if h > pdh and c < pdh:
        return _sig("pd_sweep", "SELL", A, i, h + 0.2 * atr, cfg, reason="PDH sweep + reclaim")
    return None


STRATEGIES = {
    "orb_london": make_orb("orb_london", 7),
    "orb_ny": make_orb("orb_ny", 13),
    "asian_breakout": asian_breakout,
    "turtle20": turtle20,
    "ema_adx": ema_adx,
    "keltner_break": keltner_break,
    "rsi2": rsi2,
    "bb_reversion": bb_reversion,
    "squeeze_break": squeeze_break,
    "turtle_soup": turtle_soup,
    "pd_sweep": pd_sweep,
}


def _arrays(df):
    return {c: df[c].to_numpy() for c in df.columns}


# --------------------------------------------------------------------------
# LIVE / SIMULATOR ENTRY POINT  (same call shape as your PullbackRider contract)
# --------------------------------------------------------------------------
def generate_signal(symbol, rates_m15, rates_h1=None, rates_h4=None,
                    current_hour_utc=None, strategy="all", config=None, **kwargs):
    """
    Returns the first signal found (priority = STRATEGIES order), or None.
    strategy: "all", a name, or a list of names.   kwargs: return_all=True,
    drop_forming=True (drop the last, still-forming bar of your rates).
    Needs ~900+ M15 bars for the EMA800 trend filter strategies.
    """
    cfg = {**DEFAULT_CONFIG, **(config or {})}
    df = to_df(rates_m15)
    if kwargs.get("drop_forming"):
        df = df.iloc[:-1]
    d = add_indicators(df, cfg)
    A = _arrays(d)
    i = len(d) - 1
    if current_hour_utc is not None:
        A["hour"][i] = current_hour_utc
    names = list(STRATEGIES) if strategy == "all" else ([strategy] if isinstance(strategy, str) else list(strategy))
    found = []
    for n in names:
        s = STRATEGIES[n](A, i, cfg)
        if s:
            s["symbol"] = symbol
            if not kwargs.get("return_all"):
                return s
            found.append(s)
    return found if kwargs.get("return_all") else None


# --------------------------------------------------------------------------
# BACKTESTER
# --------------------------------------------------------------------------
def _stats(rs, risk_pct):
    if len(rs) == 0:
        return {"trades": 0, "win%": 0.0, "pf": 0.0, "avgR": 0.0, "ret%": 0.0, "maxdd%": 0.0}
    r = np.array(rs, dtype=float)
    gain, loss = r[r > 0].sum(), -r[r < 0].sum()
    eq = np.cumprod(1 + r * risk_pct / 100.0)
    peak = np.maximum.accumulate(np.r_[1.0, eq])[1:]
    return {"trades": len(r), "win%": 100.0 * (r > 0).mean(),
            "pf": gain / loss if loss > 0 else 99.0, "avgR": r.mean(),
            "ret%": (eq[-1] - 1) * 100, "maxdd%": ((peak - eq) / peak).max() * 100}


def run_strategy(d, A, fn, cfg, spread, warm=900):
    n = len(d)
    days = d.index.strftime("%Y%m%d").to_numpy()
    counts, trades = {}, []
    i = warm
    while i < n - 1:
        if counts.get(days[i], 0) >= cfg["max_trades_per_day"]:
            i += 1
            continue
        s = fn(A, i, cfg)
        if s is None:
            i += 1
            continue
        side, sl, tp = s["direction"], s["sl"], s["tp"]
        entry = A["open"][i + 1]
        risk = abs(entry - sl)
        if risk <= 0 or (side == "BUY" and sl >= entry) or (side == "SELL" and sl <= entry):
            i += 1
            continue
        end = min(n - 1, i + 1 + cfg["max_bars"])
        j, exit_px = i + 1, None
        while j <= end:
            hi, lo = A["high"][j], A["low"][j]
            if side == "BUY":
                if lo <= sl:
                    exit_px = sl
                    break
                if hi >= tp:
                    exit_px = tp
                    break
            else:
                if hi >= sl:
                    exit_px = sl
                    break
                if lo <= tp:
                    exit_px = tp
                    break
            j += 1
        if exit_px is None:
            j = end
            exit_px = A["close"][j]
        move = (exit_px - entry) if side == "BUY" else (entry - exit_px)
        trades.append((d.index[i + 1], (move - spread) / risk))
        counts[days[i]] = counts.get(days[i], 0) + 1
        i = j
    return trades


def backtest(df_raw, symbol, only=None, cfg=None, spread=None):
    cfg = {**DEFAULT_CONFIG, **(cfg or {})}
    spread = default_spread(symbol) if spread is None else spread
    d = add_indicators(to_df(df_raw), cfg)
    A = _arrays(d)
    cut = d.index[int(len(d) * cfg["train_frac"])]
    rows = []
    names = only or list(STRATEGIES)
    for name in names:
        tr = run_strategy(d, A, STRATEGIES[name], cfg, spread)
        is_r = [r for t, r in tr if t < cut]
        oos_r = [r for t, r in tr if t >= cut]
        si, so = _stats(is_r, cfg["risk_pct"]), _stats(oos_r, cfg["risk_pct"])
        ok = (si["pf"] >= cfg["min_pf"] and so["pf"] >= cfg["min_pf"]
              and so["trades"] >= cfg["min_trades_oos"]
              and si["maxdd%"] <= cfg["max_dd_pct"] and so["maxdd%"] <= cfg["max_dd_pct"])
        rows.append({"strategy": name,
                     "IS_trades": si["trades"], "IS_pf": si["pf"], "IS_ret%": si["ret%"], "IS_dd%": si["maxdd%"],
                     "OOS_trades": so["trades"], "OOS_win%": so["win%"], "OOS_pf": so["pf"],
                     "OOS_avgR": so["avgR"], "OOS_ret%": so["ret%"], "OOS_dd%": so["maxdd%"],
                     "PASS": "YES" if ok else "no"})
        print(f"  done {name:<15} IS {si['trades']:>4} trades | OOS {so['trades']:>4} trades", flush=True)
    res = pd.DataFrame(rows).sort_values("OOS_pf", ascending=False)
    return res, spread, cut


def load_csv(path):
    df = pd.read_csv(path, sep=None, engine="python")
    return df


def main():
    ap = argparse.ArgumentParser(description="Backtest the strategy suite on an M15 CSV.")
    ap.add_argument("csv")
    ap.add_argument("symbol")
    ap.add_argument("--spread", type=float, default=None, help="round-trip spread in price units")
    ap.add_argument("--only", default=None, help="comma list of strategy names")
    ap.add_argument("--risk", type=float, default=None, help="risk %% per trade")
    a = ap.parse_args()
    cfg = {}
    if a.risk:
        cfg["risk_pct"] = a.risk
    only = a.only.split(",") if a.only else None
    if only:
        bad = [x for x in only if x not in STRATEGIES]
        if bad:
            sys.exit(f"unknown strategy: {bad}. Available: {list(STRATEGIES)}")
    print(f"Loading {a.csv} ...")
    raw = load_csv(a.csv)
    res, spread, cut = backtest(raw, a.symbol, only, cfg, a.spread)
    pd.set_option("display.width", 220)
    pd.set_option("display.max_columns", 30)
    print(f"\n{a.symbol}  spread={spread}  in-sample < {cut:%Y-%m-%d} <= out-of-sample\n")
    print(res.round(2).to_string(index=False))
    out = f"suite_results_{a.symbol}.csv"
    res.to_csv(out, index=False)
    print(f"\nSaved {out}.  PASS=YES means profit factor >= {DEFAULT_CONFIG['min_pf']} in BOTH "
          f"periods, >= {DEFAULT_CONFIG['min_trades_oos']} OOS trades, drawdown <= "
          f"{DEFAULT_CONFIG['max_dd_pct']}%.  Still demo-test before live.")


if __name__ == "__main__":
    main()
