"""
Purge all demo/fake accounts, firms, and strategies from Amar Trading OS database.
Preserves ONLY the 6 real active accounts (#286969, #286968, #286967, #286966, #286965, #286991).
"""

import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "amar_trading_os.db")

def purge_fake_data():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Find real accounts
    cur.execute("SELECT id, login, account_label FROM trading_accounts WHERE login IN ('286969', '286968', '286967', '286966', '286965', '286991')")
    real_accounts = cur.fetchall()
    real_ids = [r[0] for r in real_accounts]
    real_ids_str = ",".join([f"'{i}'" for i in real_ids])

    print(f"Preserving {len(real_accounts)} REAL active accounts:")
    for r in real_accounts:
        print(f"  - Login #{r[1]}: {r[2]}")

    if not real_ids:
        print("ERROR: No real accounts found! Aborting.")
        conn.close()
        return

    # Delete fake accounts from child tables
    tables_with_account_id = [
        "account_rules", "account_snapshots", "account_stage_events",
        "balance_ledger_entries", "bot_assignments", "expenses", "payouts",
        "sync_cursors", "trading_orders", "trading_positions", "trading_deals"
    ]

    for tbl in tables_with_account_id:
        cur.execute(f"DELETE FROM {tbl} WHERE account_id NOT IN ({real_ids_str})")
        print(f"Cleaned non-real rows from {tbl}: {cur.rowcount}")

    # Delete fake accounts
    cur.execute(f"DELETE FROM trading_accounts WHERE id NOT IN ({real_ids_str})")
    print(f"Deleted fake trading accounts: {cur.rowcount}")

    # Clean up trading_firms: keep only NYS Markets
    cur.execute("SELECT id FROM trading_firms WHERE name = 'NYS Markets'")
    nys_firm = cur.fetchone()
    if nys_firm:
        cur.execute(f"DELETE FROM trading_firms WHERE id != '{nys_firm[0]}'")
        print(f"Deleted non-NYS trading firms: {cur.rowcount}")

    # Clean demo strategies
    cur.execute("DELETE FROM strategies WHERE name LIKE '%DEMO%'")
    print(f"Deleted demo strategies: {cur.rowcount}")

    conn.commit()
    conn.close()
    print("SUCCESS: Database purged of all fake/demo data. Only REAL fleet accounts remain.")

if __name__ == "__main__":
    purge_fake_data()
