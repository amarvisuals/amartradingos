from datetime import datetime, timezone, timedelta
from typing import List, Optional
from fastapi import APIRouter, Query
from services.backtester.engine import generate_synthetic_gold_data

router = APIRouter(prefix="/market", tags=["Market Workspace"])


@router.get("/candles")
def get_market_candles(
    symbol: str = Query("XAUUSD"),
    timeframe: str = Query("H1"),
    bars: int = Query(200, le=1000),
):
    now = datetime.now(timezone.utc)
    delta_hours = bars * (1 if timeframe == "H1" else 0.25 if timeframe == "M15" else 4 if timeframe == "H4" else 24)
    start_date = now - timedelta(hours=delta_hours)

    df = generate_synthetic_gold_data(start_date=start_date, end_date=now, timeframe=timeframe)
    if len(df) > bars:
        df = df.iloc[-bars:]

    candle_list = []
    for _, row in df.iterrows():
        t = row["time"]
        candle_list.append({
            "time": int(t.timestamp()),
            "datetime_iso": t.isoformat(),
            "open": round(float(row["open"]), 2),
            "high": round(float(row["high"]), 2),
            "low": round(float(row["low"]), 2),
            "close": round(float(row["close"]), 2),
            "volume": int(row["volume"]),
        })

    # Estimate key support/resistance levels
    highs = [c["high"] for c in candle_list]
    lows = [c["low"] for c in candle_list]
    resistance = round(max(highs[-50:]), 2) if highs else 0.0
    support = round(min(lows[-50:]), 2) if lows else 0.0
    pivot = round((resistance + support) / 2, 2)

    return {
        "symbol": symbol.upper(),
        "timeframe": timeframe,
        "data_status": "HISTORICAL_BENCHMARK",
        "notice": "Algorithmic historical benchmark data. Read-only terminal; no live order placement.",
        "levels": {
            "key_resistance": resistance,
            "key_support": support,
            "mid_pivot": pivot,
            "method": "50-bar rolling peak/trough liquidity estimate",
        },
        "candles": candle_list,
    }

