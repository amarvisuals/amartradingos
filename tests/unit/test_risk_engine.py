from decimal import Decimal
from datetime import datetime, timezone, timedelta
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database.connection import Base
from database.models import TradingAccount, AccountRule, AccountSnapshot, generate_uuid
from services.risk_engine.risk_calculator import calculate_account_risk


@pytest.fixture
def test_db():
    engine = create_engine("sqlite:///:memory:", echo=False)
    Base.metadata.create_all(bind=engine)
    TestingSession = sessionmaker(bind=engine)
    db = TestingSession()
    yield db
    db.close()


def test_calculate_account_risk_safe(test_db):
    now = datetime.now(timezone.utc)
    acc = TradingAccount(
        id=generate_uuid(),
        account_label="Test Safe Challenge",
        starting_balance=Decimal("100000.00"),
        current_balance=Decimal("102000.00"),
        current_equity=Decimal("102500.00"),
        current_phase="Phase 1",
        account_type="Evaluation",
        challenge_start_date=now - timedelta(days=5),
        is_mt5_linked=False,
    )
    test_db.add(acc)
    test_db.flush()

    rule = AccountRule(
        id=generate_uuid(),
        account_id=acc.id,
        profit_target_amount=Decimal("10000.00"),
        daily_loss_limit_amount=Decimal("5000.00"),
        max_loss_limit_amount=Decimal("10000.00"),
        daily_drawdown_type="balance_based",
        max_drawdown_type="static",
    )
    test_db.add(rule)

    snap = AccountSnapshot(
        id=generate_uuid(),
        account_id=acc.id,
        timestamp=now - timedelta(minutes=5),
        balance=Decimal("102000.00"),
        equity=Decimal("102500.00"),
    )
    test_db.add(snap)
    test_db.commit()

    risk = calculate_account_risk(acc, test_db)
    assert risk.risk_level == "SAFE"
    assert risk.daily_drawdown_amount == Decimal("0.00")
    assert risk.max_drawdown_amount == Decimal("0.00")
    assert risk.is_reliable is True


def test_calculate_account_risk_breached(test_db):
    now = datetime.now(timezone.utc)
    acc = TradingAccount(
        id=generate_uuid(),
        account_label="Test Breached Account",
        starting_balance=Decimal("100000.00"),
        current_balance=Decimal("89000.00"),  # -11% loss
        current_equity=Decimal("89000.00"),
        current_phase="Phase 1",
        account_type="Evaluation",
        challenge_start_date=now - timedelta(days=2),
        is_mt5_linked=False,
    )
    test_db.add(acc)
    test_db.flush()

    rule = AccountRule(
        id=generate_uuid(),
        account_id=acc.id,
        daily_loss_limit_amount=Decimal("5000.00"),
        max_loss_limit_amount=Decimal("10000.00"),
        daily_drawdown_type="balance_based",
        max_drawdown_type="static",
    )
    test_db.add(rule)

    snap = AccountSnapshot(
        id=generate_uuid(),
        account_id=acc.id,
        timestamp=now - timedelta(minutes=2),
        balance=Decimal("89000.00"),
        equity=Decimal("89000.00"),
    )
    test_db.add(snap)
    test_db.commit()

    risk = calculate_account_risk(acc, test_db)
    assert risk.risk_level == "BREACHED"
    assert risk.max_drawdown_amount == Decimal("11000.00")

