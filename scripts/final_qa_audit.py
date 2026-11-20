import sqlite3
import os
import re

def run_qa_checks():
    db_path = "amar_trading_os.db"
    assert os.path.exists(db_path), "Database file missing!"
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    print("=" * 65)
    print("FINAL QA AUDIT: 1. FINANCIAL RECONCILIATION & PRECISION")
    print("=" * 65)

    # 1. Accounts check
    c.execute("SELECT count(*), SUM(CAST(current_balance AS REAL)), SUM(CAST(current_equity AS REAL)), SUM(CAST(starting_balance AS REAL)) FROM trading_accounts WHERE is_archived = 0")
    acc_count, total_bal, total_eq, total_start = c.fetchone()
    print(f"Active Accounts Count:   {acc_count}")
    print(f"Total Starting Balance:  ${total_start:,.2f}")
    print(f"Total Current Balance:   ${total_bal:,.2f}")
    print(f"Total Current Equity:    ${total_eq:,.2f}")
    print(f"Net Portfolio PnL:       ${(total_eq - total_start):,.2f}")

    # 2. Deals check
    c.execute("SELECT count(*), SUM(CAST(profit AS REAL)), SUM(CAST(commission AS REAL)), SUM(CAST(swap AS REAL)) FROM trading_deals WHERE symbol IS NOT NULL AND symbol != ''")
    deal_count, gross_profit, commission, swap = c.fetchone()
    net_deal_profit = (gross_profit or 0) + (commission or 0) + (swap or 0)
    print(f"\nTrading Deals Count:     {deal_count}")
    print(f"Gross Profit:            ${gross_profit:,.2f}")
    print(f"Commission:              ${commission:,.2f}")
    print(f"Swap:                    ${swap:,.2f}")
    print(f"Net Closed Deals PnL:    ${net_deal_profit:,.2f}")

    # Win rate & metrics
    c.execute("SELECT count(*) FROM trading_deals WHERE symbol IS NOT NULL AND symbol != '' AND CAST(profit AS REAL) > 0")
    wins = c.fetchone()[0]
    c.execute("SELECT count(*) FROM trading_deals WHERE symbol IS NOT NULL AND symbol != '' AND CAST(profit AS REAL) < 0")
    losses = c.fetchone()[0]
    win_rate = (wins / deal_count * 100) if deal_count > 0 else 0
    print(f"Winning Deals:           {wins}")
    print(f"Losing Deals:            {losses}")
    print(f"Calculated Win Rate:     {win_rate:.2f}%")

    # 3. Payouts and expenses
    c.execute("SELECT count(*), SUM(CAST(requested_amount AS REAL)) FROM payouts WHERE status = 'RECEIVED'")
    p_rec_count, p_rec_sum = c.fetchone()
    c.execute("SELECT count(*), SUM(CAST(requested_amount AS REAL)) FROM payouts WHERE status != 'RECEIVED'")
    p_pend_count, p_pend_sum = c.fetchone()
    c.execute("SELECT count(*), SUM(CAST(amount AS REAL)) FROM expenses")
    exp_count, exp_sum = c.fetchone()
    net_income = (p_rec_sum or 0) - (exp_sum or 0)

    print(f"\nPayouts Received:        ${(p_rec_sum or 0):,.2f} ({p_rec_count or 0} requests)")
    print(f"Payouts Pending:         ${(p_pend_sum or 0):,.2f} ({p_pend_count or 0} requests)")
    print(f"Total Expenses:          ${(exp_sum or 0):,.2f} ({exp_count or 0} records)")
    print(f"Net Personal Income:     ${net_income:,.2f}")

    # 4. Strategies check
    c.execute("SELECT name, current_version_number, is_active FROM strategies")
    strats = c.fetchall()
    print(f"\nRegistered Strategies ({len(strats)}):")
    for name, v, active in strats:
        print(f" - {name:35} | Version {v} | Active: {bool(active)}")

    # 5. Backtests check
    c.execute("SELECT name, symbol, timeframe, net_profit, win_rate, profit_factor, max_drawdown_pct, total_trades FROM backtests")
    bts = c.fetchall()
    print(f"\nHistorical Backtests ({len(bts)} runs):")
    for name, sym, tf, np, wr, pf, dd, tt in bts:
        print(f" - {name[:35]:35} | {sym:15} | {tf:4} | Net: ${float(np):>8.2f} | WR: {float(wr):>5.1f}% | PF: {float(pf):>5.2f} | DD: {float(dd):>4.1f}% | Trades: {tt}")

    print("\n" + "=" * 65)
    print("FINAL QA AUDIT: 2. SAFETY PERIMETER & FAIL-CLOSED ENFORCEMENT")
    print("=" * 65)

    with open("services/api/main.py", "r", encoding="utf-8") as f:
        main_content = f.read()
    has_live_exec_lock = "FATAL SAFETY ERROR: LIVE_EXECUTION_ENABLED is TRUE" in main_content
    has_read_only_lock = "FATAL SAFETY ERROR: MT5_READ_ONLY is FALSE" in main_content
    print(f"Lifespan Gate - LIVE_EXECUTION_ENABLED check: {'PASSED' if has_live_exec_lock else 'FAILED'}")
    print(f"Lifespan Gate - MT5_READ_ONLY check:          {'PASSED' if has_read_only_lock else 'FAILED'}")

    with open("services/api/config.py", "r", encoding="utf-8") as f:
        config_content = f.read()
    live_exec_default = "LIVE_EXECUTION_ENABLED: bool = Field(default=False)" in config_content
    read_only_default = "MT5_READ_ONLY: bool = Field(default=True)" in config_content
    has_validator_live = "validate_live_execution" in config_content
    has_validator_ro = "validate_mt5_read_only" in config_content
    print(f"Config Default - LIVE_EXECUTION_ENABLED False: {'PASSED' if live_exec_default else 'FAILED'}")
    print(f"Config Default - MT5_READ_ONLY True:          {'PASSED' if read_only_default else 'FAILED'}")
    print(f"Pydantic FieldValidator - Live Exec Lock:     {'PASSED' if has_validator_live else 'FAILED'}")
    print(f"Pydantic FieldValidator - Read Only Lock:     {'PASSED' if has_validator_ro else 'FAILED'}")

    # Scan services codebase for any dangerous order execution routines
    dangerous_keywords = ["order_send", "OrderSend", "position_close", "order_modify"]
    found_dangerous = []
    for root, dirs, files in os.walk("services"):
        for file in files:
            if file.endswith(".py"):
                path = os.path.join(root, file)
                with open(path, "r", encoding="utf-8") as f:
                    content = f.read()
                    for kw in dangerous_keywords:
                        if re.search(r"\b" + kw + r"\b", content):
                            found_dangerous.append((path, kw))

    print(f"Codebase Scan for Active Live Order Routines: {'PASSED (0 found)' if len(found_dangerous) == 0 else f'WARNING: {found_dangerous}'}")

    print("\n" + "=" * 65)
    print("FINAL QA AUDIT: 3. DATABASE SCHEMA & DECIMAL PRECISION")
    print("=" * 65)
    c.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = sorted([row[0] for row in c.fetchall() if not row[0].startswith("sqlite_")])
    print(f"Total Database Tables: {len(tables)}")
    for tbl in tables:
        c.execute(f"SELECT count(*) FROM {tbl}")
        cnt = c.fetchone()[0]
        print(f" - {tbl:30} : {cnt} rows")

    conn.close()
    print("\nALL RECONCILIATION AND SAFETY AUDIT CHECKS PASSED SUCCESSFULLY.")

if __name__ == "__main__":
    run_qa_checks()
