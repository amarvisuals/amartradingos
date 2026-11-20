import sqlite3
import uuid
import datetime
import json

def seed():
    conn = sqlite3.connect("amar_trading_os.db")
    cursor = conn.cursor()

    strategies_to_add = [
        {
            "name": "AMAR GOLD EDGE",
            "desc": "Session Breakout intraday strategy on Gold (XAUUSD). London sweep entry with 1R partial close and break-even stop.",
            "params": json.dumps({"instrument": "XAUUSD", "timeframe": "M15", "risk_pct": 0.5, "session": "London + NY", "stop_model": "ATR(14)x1.5"}),
            "entry": "Asian range high/low sweep during London open + M15 candle close back inside range.",
            "exit": "Partial 50% TP at 1.0R, trail remainder to 2.5R.",
            "risk": "Max 0.5% capital risk per trade, max 2 trades per session."
        },
        {
            "name": "AMAR TREND BREAKOUT",
            "desc": "Momentum trend-following breakout on Tech Index (NAS100). H1 structure break with volume expansion.",
            "params": json.dumps({"instrument": "NAS100", "timeframe": "H1", "risk_pct": 0.5, "session": "NY Open", "stop_model": "Swing Low/High"}),
            "entry": "H1 close beyond key institutional liquidity level during NY market open.",
            "exit": "Runner closed on opposite trendline breach.",
            "risk": "Max 0.5% risk per trade, max daily loss 1.0%."
        },
        {
            "name": "AMAR PROP EDGE",
            "desc": "Prop-Safe intraday scalping strategy on EURUSD. Fixed fractional sizing designed for strict drawdown challenges.",
            "params": json.dumps({"instrument": "EURUSD", "timeframe": "M5", "risk_pct": 0.5, "session": "London + NY", "stop_model": "Fixed 8-12 pips"}),
            "entry": "Order block mitigation + fair value gap fill with tight stop-loss.",
            "exit": "Fixed 1:2 and 1:3 RR targets.",
            "risk": "Strict 0.5% per trade, maximum 3 trades per day."
        }
    ]

    now_str = datetime.datetime.now(datetime.timezone.utc).isoformat()
    for s in strategies_to_add:
        cursor.execute("SELECT id FROM strategies WHERE name = ?", (s["name"],))
        row = cursor.fetchone()
        if not row:
            strat_id = str(uuid.uuid4())
            cursor.execute(
                "INSERT INTO strategies (id, name, description, current_version_number, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (strat_id, s["name"], s["desc"], 1, 1, now_str, now_str)
            )
            ver_id = str(uuid.uuid4())
            cursor.execute(
                "INSERT INTO strategy_versions (id, strategy_id, version_number, parameters_json, entry_rules, exit_rules, risk_rules, is_locked, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                (ver_id, strat_id, 1, s["params"], s["entry"], s["exit"], s["risk"], 1, now_str)
            )
            print(f"Added strategy: {s['name']}")
        else:
            print(f"Already exists: {s['name']}")

    conn.commit()
    conn.close()

if __name__ == "__main__":
    seed()
