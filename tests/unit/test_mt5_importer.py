from decimal import Decimal
from datetime import datetime, timezone
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database.connection import Base
from database.models import TradingAccount, TradingDeal, BalanceLedgerEntry, generate_uuid
from services.mt5_connector.importer import inspect_mt5_csv, commit_mt5_csv


@pytest.fixture
def test_db():
    engine = create_engine("sqlite:///:memory:", echo=False)
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine)
    db = TestingSession()
    yield db
    db.close()


SAMPLE_CSV = """Account: 1002948; Server: FTMO-Server; Currency: USD
Time,Deal,Order,Position,Symbol,Type,Entry,Volume,Price,Commission,Swap,Fee,Profit,Comment
2026.10.15 10:00:00,101,201,301,,BALANCE,IN,0.00,0.00,0.00,0.00,0.00,100000.00,Deposit
2026.10.16 12:30:00,102,202,302,XAUUSD,BUY,IN,1.00,2740.50,-7.00,0.00,0.00,0.00,Gold Long
2026.10.16 14:45:00,103,203,302,XAUUSD,SELL,OUT,1.00,2755.50,0.00,-2.50,0.00,1500.00,Target Hit
"""


def test_import_preview_and_commit(test_db):
    acc = TradingAccount(
        id=generate_uuid(),
        account_label="FTMO Test Account",
        login="1002948",
        server="FTMO-Server",
        starting_balance=Decimal("100000.00"),
        current_balance=Decimal("100000.00"),
        current_equity=Decimal("100000.00"),
    )
    test_db.add(acc)
    test_db.commit()

    # 1. Preview
    preview = inspect_mt5_csv(SAMPLE_CSV, acc, test_db, "test.csv")
    assert preview.account_matched is True
    assert preview.total_rows == 3
    assert preview.trading_deals_count == 2
    assert preview.balance_operations_count == 1
    assert preview.net_pnl_preview == Decimal("1490.50")  # 1500 - 7 - 2.50

    # 2. Commit
    commit_res = commit_mt5_csv(SAMPLE_CSV, acc, test_db, "test.csv")
    assert commit_res.status == "committed"
    assert commit_res.deals_inserted == 2
    assert commit_res.ledger_entries_inserted == 1
    assert commit_res.reconstructed_positions_created == 1

    # Verify deals saved in DB
    db_deals = test_db.query(TradingDeal).filter(TradingDeal.account_id == acc.id).all()
    assert len(db_deals) == 2

    # Verify balance operations saved in ledger (not mixed into deals)
    db_ledger = test_db.query(BalanceLedgerEntry).filter(BalanceLedgerEntry.account_id == acc.id).all()
    assert len(db_ledger) == 1
    assert db_ledger[0].amount == Decimal("100000.00")
    assert db_ledger[0].entry_type == "DEPOSIT"

    # 3. Re-importing same file must not duplicate records
    preview2 = inspect_mt5_csv(SAMPLE_CSV, acc, test_db, "test.csv")
    assert preview2.duplicate_rows == 3
    assert preview2.valid_rows == 0

    commit_res2 = commit_mt5_csv(SAMPLE_CSV, acc, test_db, "test.csv")
    assert commit_res2.deals_inserted == 0
    assert commit_res2.ledger_entries_inserted == 0
    assert commit_res2.duplicate_deals_skipped == 3

