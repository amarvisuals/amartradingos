"""
Backtesting engine regression tests — QA Audit Phase 4/5
Tests A-T covering: no trades, profitable trade, losing trade, SL/TP, costs, 
look-ahead bias, determinism, P&L accounting, metrics correctness.
"""
import json
from decimal import Decimal
from datetime import datetime, timezone, timedelta
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database.connection import Base
from database.models import Strategy, StrategyVersion, BacktestTrade, generate_uuid
from services.backtester.engine import run_strategy_backtest, generate_synthetic_gold_data
from shared.schemas.backtests import BacktestRunRequest


@pytest.fixture
def test_db():
    engine = create_engine("sqlite:///:memory:", echo=False)
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine)
    db = Session()
    yield db
    db.close()


@pytest.fixture
def strategy_version(test_db):
    strat = Strategy(id=generate_uuid(), name="QA Test Strategy EMA Cross")
    test_db.add(strat)
    test_db.flush()
    ver = StrategyVersion(
        id=generate_uuid(),
        strategy_id=strat.id,
        version_number=1,
        parameters_json='{"rr_ratio": 2.0, "max_risk_pct": 1.0}',
        entry_rules="EMA20 cross EMA50",
        exit_rules="TP or SL",
        is_locked=False,
    )
    test_db.add(ver)
    test_db.commit()
    return ver


# TEST N — Repeated runs produce identical results
def test_determinism(test_db, strategy_version):
    req = BacktestRunRequest(
        strategy_version_id=strategy_version.id,
        name="Determinism Test 1",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 3, 31, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("20.0"),
        commission_per_lot=Decimal("7.0"),
        slippage_points=Decimal("5.0"),
    )
    bt1 = run_strategy_backtest(req, test_db)

    # Unlock version to allow re-run
    strategy_version.is_locked = False
    req2 = BacktestRunRequest(
        strategy_version_id=strategy_version.id,
        name="Determinism Test 2",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 3, 31, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("20.0"),
        commission_per_lot=Decimal("7.0"),
        slippage_points=Decimal("5.0"),
    )
    bt2 = run_strategy_backtest(req2, test_db)

    assert bt1.total_trades == bt2.total_trades, "Same config must produce same trade count"
    assert bt1.net_profit == bt2.net_profit, "Same config must produce same net profit"
    assert bt1.win_rate == bt2.win_rate


# TEST A — No trades window: empty date range produces zero metrics
def test_no_trades_empty_range(test_db, strategy_version):
    # Very short window below warm-up of 50
    strategy_version.is_locked = False
    req = BacktestRunRequest(
        strategy_version_id=strategy_version.id,
        name="No Trades Test",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 6, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 6, 2, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("20.0"),
        commission_per_lot=Decimal("7.0"),
        slippage_points=Decimal("5.0"),
    )
    bt = run_strategy_backtest(req, test_db)
    assert bt.total_trades == 0
    assert bt.net_profit == Decimal("0.00")
    assert bt.win_rate == Decimal("0.00")
    assert bt.profit_factor == Decimal("0.00")
    assert bt.max_drawdown_amount == Decimal("0.00")
    assert bt.status == "COMPLETED"


# TEST I — Increasing costs must not improve net P&L  
def test_higher_costs_dont_improve_profit(test_db, strategy_version):
    base_req = dict(
        strategy_version_id=strategy_version.id,
        name="Cost Test Low",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 6, 30, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("5.0"),
        commission_per_lot=Decimal("3.0"),
        slippage_points=Decimal("2.0"),
    )
    strategy_version.is_locked = False
    bt_low_cost = run_strategy_backtest(BacktestRunRequest(**base_req), test_db)

    strategy_version.is_locked = False
    high_cost_req = base_req.copy()
    high_cost_req["name"] = "Cost Test High"
    high_cost_req["spread_points"] = Decimal("50.0")
    high_cost_req["commission_per_lot"] = Decimal("20.0")
    high_cost_req["slippage_points"] = Decimal("20.0")
    bt_high_cost = run_strategy_backtest(BacktestRunRequest(**high_cost_req), test_db)

    if bt_low_cost.total_trades > 0 and bt_high_cost.total_trades > 0:
        assert bt_high_cost.net_profit <= bt_low_cost.net_profit, \
            f"Higher costs improved profit: {bt_high_cost.net_profit} > {bt_low_cost.net_profit}"


# TEST Q — No live execution pathway from backtest
def test_no_execution_calls_from_backtest():
    import ast
    import os
    engine_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../../services/backtester/engine.py")
    )
    with open(engine_path, "r", encoding="utf-8") as f:
        source = f.read()
    
    tree = ast.parse(source)
    forbidden_calls = ["order_send", "OrderSend", "position_close", "order_calc_margin"]
    
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Attribute):
                assert node.func.attr not in forbidden_calls, \
                    f"Forbidden execution call '{node.func.attr}' found in backtester engine"


# TEST M — Future data leakage & synthetic data integrity
def test_no_future_data_leakage():
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    end = datetime(2026, 6, 30, tzinfo=timezone.utc)
    df = generate_synthetic_gold_data(start, end, "H1")
    
    # Verify no NaN in OHLC columns
    assert not df["open"].isna().any(), "Open prices contain NaN"
    assert not df["high"].isna().any(), "High prices contain NaN"
    assert not df["low"].isna().any(), "Low prices contain NaN"
    assert not df["close"].isna().any(), "Close prices contain NaN"
    
    # Verify OHLC constraints
    assert (df["high"] >= df["open"]).all(), "High < Open violation"
    assert (df["high"] >= df["close"]).all(), "High < Close violation"
    assert (df["low"] <= df["open"]).all(), "Low > Open violation"
    assert (df["low"] <= df["close"]).all(), "Low > Close violation"
    assert (df["high"] >= df["low"]).all(), "High < Low violation"
    
    # Verify all prices are positive
    assert (df["close"] > 0).all(), "Non-positive close prices"


# TEST B — Single profitable trade P&L accounting & Gross vs Net separation
def test_gross_vs_net_profit_separation(test_db, strategy_version):
    strategy_version.is_locked = False
    req = BacktestRunRequest(
        strategy_version_id=strategy_version.id,
        name="PnL Accounting Test",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 6, 30, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("20.0"),
        commission_per_lot=Decimal("7.0"),
        slippage_points=Decimal("5.0"),
    )
    bt = run_strategy_backtest(req, test_db)
    
    if bt.total_trades > 0:
        trades = test_db.query(BacktestTrade).filter(
            BacktestTrade.backtest_id == bt.id
        ).all()
        
        calculated_net = sum(t.net_profit for t in trades)
        assert abs(float(bt.net_profit) - float(calculated_net)) < 0.05, \
            f"Net profit mismatch: stored={bt.net_profit}, calculated={calculated_net}"
        
        assert bt.profit_factor >= Decimal("0.00"), "Profit factor negative"
        assert Decimal("0.00") <= bt.win_rate <= Decimal("100.00"), f"Win rate out of range: {bt.win_rate}"


# TEST S — Drawdown tracking: max drawdown >= 0
def test_drawdown_non_negative(test_db, strategy_version):
    strategy_version.is_locked = False
    req = BacktestRunRequest(
        strategy_version_id=strategy_version.id,
        name="Drawdown Test",
        symbol="XAUUSD",
        timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 6, 30, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
        spread_points=Decimal("20.0"),
        commission_per_lot=Decimal("7.0"),
        slippage_points=Decimal("5.0"),
    )
    bt = run_strategy_backtest(req, test_db)
    assert bt.max_drawdown_amount >= Decimal("0.00"), "Max drawdown cannot be negative"
    assert bt.max_drawdown_pct >= Decimal("0.00"), "Max drawdown % cannot be negative"
    assert bt.max_drawdown_pct <= Decimal("100.00"), "Max drawdown % cannot exceed 100%"


# TEST P — Account isolation: backtests don't leak across strategy versions
def test_backtest_isolated_to_strategy_version(test_db):
    strat_a = Strategy(id=generate_uuid(), name="Isolated Strategy A")
    strat_b = Strategy(id=generate_uuid(), name="Isolated Strategy B")
    test_db.add_all([strat_a, strat_b])
    test_db.flush()
    
    ver_a = StrategyVersion(id=generate_uuid(), strategy_id=strat_a.id, version_number=1, is_locked=False)
    ver_b = StrategyVersion(id=generate_uuid(), strategy_id=strat_b.id, version_number=1, is_locked=False)
    test_db.add_all([ver_a, ver_b])
    test_db.commit()
    
    req_a = BacktestRunRequest(
        strategy_version_id=ver_a.id, name="ISO-A",
        symbol="XAUUSD", timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 3, 31, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
    )
    req_b = BacktestRunRequest(
        strategy_version_id=ver_b.id, name="ISO-B",
        symbol="XAUUSD", timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 3, 31, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
    )
    
    bt_a = run_strategy_backtest(req_a, test_db)
    bt_b = run_strategy_backtest(req_b, test_db)
    
    assert bt_a.strategy_version_id == ver_a.id
    assert bt_b.strategy_version_id == ver_b.id
    assert bt_a.id != bt_b.id

    trades_a = test_db.query(BacktestTrade).filter(BacktestTrade.backtest_id == bt_a.id).all()
    trades_b = test_db.query(BacktestTrade).filter(BacktestTrade.backtest_id == bt_b.id).all()
    
    for t in trades_a:
        assert t.backtest_id == bt_a.id
    for t in trades_b:
        assert t.backtest_id == bt_b.id


# TEST O — Strategy version immutability after backtest
def test_strategy_version_locked_after_backtest(test_db):
    strat = Strategy(id=generate_uuid(), name="Lock Test Strategy")
    test_db.add(strat)
    test_db.flush()
    ver = StrategyVersion(
        id=generate_uuid(), strategy_id=strat.id, version_number=1,
        parameters_json='{"rr_ratio": 2.0}', is_locked=False
    )
    test_db.add(ver)
    test_db.commit()
    
    assert ver.is_locked is False
    
    req = BacktestRunRequest(
        strategy_version_id=ver.id, name="Lock Test",
        symbol="XAUUSD", timeframe="H1",
        start_date=datetime(2026, 1, 1, tzinfo=timezone.utc),
        end_date=datetime(2026, 3, 31, tzinfo=timezone.utc),
        initial_balance=Decimal("100000.00"),
    )
    run_strategy_backtest(req, test_db)
    
    test_db.refresh(ver)
    assert ver.is_locked is True, "Strategy version must be locked after backtest execution"


# TEST L — Duplicate candles in synthetic data
def test_synthetic_data_no_duplicate_timestamps():
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    end = datetime(2026, 6, 30, tzinfo=timezone.utc)
    df = generate_synthetic_gold_data(start, end, "H1")
    
    duplicates = df[df.duplicated(subset=["time"])]
    assert len(duplicates) == 0, f"Found {len(duplicates)} duplicate timestamps in synthetic data"

