import sqlite3

def audit():
    conn = sqlite3.connect("amar_trading_os.db")
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [r[0] for r in cursor.fetchall() if not r[0].startswith("sqlite_")]
    print("=== DATABASE TABLE ROW COUNTS ===")
    for t in sorted(tables):
        cursor.execute(f"SELECT count(*) FROM {t}")
        cnt = cursor.fetchone()[0]
        print(f"  {t:<25}: {cnt:>5} rows")

    print("\n=== TRADING ACCOUNTS ===")
    cursor.execute("SELECT id, account_label, login, server, current_phase, current_balance, starting_balance FROM trading_accounts")
    for a in cursor.fetchall():
        print(f"  Label: {a[1]:<22} | Login: {str(a[2]):<10} | Phase: {a[4]:<10} | Balance: ${float(a[5]):>10.2f} | Start: ${float(a[6]):>10.2f}")

    print("\n=== TRADING FIRMS ===")
    cursor.execute("SELECT id, name, website FROM trading_firms")
    for f in cursor.fetchall():
        print(f"  ID: {f[0]} | Name: {f[1]}")

    print("\n=== STRATEGIES ===")
    cursor.execute("SELECT id, name, is_active FROM strategies")
    for s in cursor.fetchall():
        print(f"  ID: {s[0]} | Name: {s[1]} | Active: {s[2]}")

    print("\n=== PAYOUTS ===")
    cursor.execute("SELECT id, account_id, status, requested_amount, received_amount, request_date FROM payouts")
    for p in cursor.fetchall():
        print(f"  ID: {p[0]} | Account: {p[1]} | Status: {p[2]} | Req: ${float(p[3]):.2f} | Rec: ${float(p[4] or 0):.2f}")

    print("\n=== EXPENSES ===")
    cursor.execute("SELECT id, category, amount, currency, date, description FROM expenses")
    for e in cursor.fetchall():
        print(f"  Cat: {e[1]:<20} | Amount: ${float(e[2]):>8.2f} {e[3]} | Desc: {e[5]}")

    print("\n=== RECENT TRADING DEALS (Top 5) ===")
    cursor.execute("SELECT deal_ticket, symbol, deal_type, volume, price, profit, time FROM trading_deals ORDER BY time DESC LIMIT 5")
    for d in cursor.fetchall():
        print(f"  Ticket: {d[0]} | {d[1]} {d[2]} {float(d[3])} lots @ {float(d[4])} | P/L: ${float(d[5]):.2f} | {d[6]}")

    print("\n=== BACKTEST RUNS ===")
    cursor.execute("SELECT id, name, symbol, timeframe, net_profit, win_rate, max_drawdown_pct FROM backtests")
    for b in cursor.fetchall():
        print(f"  Name: {b[1]} | {b[2]} {b[3]} | Net P/L: ${float(b[4]):.2f} | WR: {float(b[5]):.1f}% | MaxDD: {float(b[6]):.1f}%")

if __name__ == "__main__":
    audit()
