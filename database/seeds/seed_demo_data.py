import sys
import os
from decimal import Decimal
from datetime import datetime, timezone, timedelta

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from database.connection import SessionLocal
from database.models import (
    TradingFirm,
    TradingAccount,
    AccountRule,
    AccountStageEvent,
    TradingDeal,
    TradingPosition,
    BalanceLedgerEntry,
    Payout,
    Expense,
    Strategy,
    StrategyVersion,
    AuditEvent,
    NotificationEvent,
    AccountSnapshot,
    generate_uuid,
)


def seed_demo():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(TradingAccount).first():
            print("Database already contains accounts. Skipping seed.")
            return

        print("Seeding DEMO data into Amar Trading OS...")

        now = datetime.now(timezone.utc)

        # 1. Trading Firms
        ftmo = TradingFirm(
            id=generate_uuid(),
            name="FTMO",
            website="https://ftmo.com",
            description="Leading proprietary trading firm with 2-step evaluation."
        )
        tfe = TradingFirm(
            id=generate_uuid(),
            name="FundedNext",
            website="https://fundednext.com",
            description="Global prop firm with stellar challenge models."
        )
        db.add_all([ftmo, tfe])
        db.flush()

        # 2. Trading Accounts
        acc1 = TradingAccount(
            id=generate_uuid(),
            firm_id=ftmo.id,
            account_label="FTMO 100k Challenge #1 (DEMO)",
            login="21094821",
            server="FTMO-Demo",
            currency="USD",
            starting_balance=Decimal("100000.0000"),
            current_balance=Decimal("104320.5000"),
            current_equity=Decimal("104950.0000"),
            current_phase="Phase 1",
            account_type="Evaluation",
            challenge_start_date=now - timedelta(days=14),
            is_mt5_linked=False,
            notes="Trading London/NY overlap on Gold (XAUUSD). DEMO DATA."
        )

        acc2 = TradingAccount(
            id=generate_uuid(),
            firm_id=tfe.id,
            account_label="FundedNext 200k Account (DEMO)",
            login="8810293",
            server="FundedNext-Server2",
            currency="USD",
            starting_balance=Decimal("200000.0000"),
            current_balance=Decimal("212450.0000"),
            current_equity=Decimal("212450.0000"),
            current_phase="Funded",
            account_type="Funded",
            challenge_start_date=now - timedelta(days=45),
            is_mt5_linked=False,
            notes="Passed Phase 1 & 2. First payout received. DEMO DATA."
        )

        acc3 = TradingAccount(
            id=generate_uuid(),
            firm_id=None,
            account_label="Personal Raw Spread Vault (DEMO)",
            login="5019284",
            server="ICMarketsSC-Live",
            currency="USD",
            starting_balance=Decimal("25000.0000"),
            current_balance=Decimal("27890.2000"),
            current_equity=Decimal("27890.2000"),
            current_phase="Completed",
            account_type="Personal",
            challenge_start_date=now - timedelta(days=90),
            is_mt5_linked=False,
            notes="Personal swing trading capital for Gold. DEMO DATA."
        )
        db.add_all([acc1, acc2, acc3])
        db.flush()

        # 3. Account Rules
        rule1 = AccountRule(
            id=generate_uuid(),
            account_id=acc1.id,
            profit_target_pct=Decimal("10.0"),
            profit_target_amount=Decimal("10000.0"),
            daily_loss_limit_pct=Decimal("5.0"),
            daily_loss_limit_amount=Decimal("5000.0"),
            max_loss_limit_pct=Decimal("10.0"),
            max_loss_limit_amount=Decimal("10000.0"),
            daily_drawdown_type="balance_based",
            max_drawdown_type="static",
            daily_reset_hour_utc=0,
            min_trading_days=4,
            max_trading_days=30,
            consistency_rule_desc="Max 50% profit from a single trade day.",
            payout_frequency_days=14,
        )

        rule2 = AccountRule(
            id=generate_uuid(),
            account_id=acc2.id,
            profit_target_pct=Decimal("0.0"),
            profit_target_amount=Decimal("0.0"),
            daily_loss_limit_pct=Decimal("5.0"),
            daily_loss_limit_amount=Decimal("10000.0"),
            max_loss_limit_pct=Decimal("10.0"),
            max_loss_limit_amount=Decimal("20000.0"),
            daily_drawdown_type="equity_based",
            max_drawdown_type="trailing_equity",
            daily_reset_hour_utc=0,
            min_trading_days=0,
            max_trading_days=0,
            consistency_rule_desc="Maintain risk below 1.5% per position.",
            payout_frequency_days=14,
        )
        db.add_all([rule1, rule2])

        # 4. Stage Events
        ev1 = AccountStageEvent(
            id=generate_uuid(),
            account_id=acc1.id,
            from_phase="New",
            to_phase="Phase 1",
            reason="Challenge initiated with starting balance $100k.",
            created_at=now - timedelta(days=14)
        )
        ev2_1 = AccountStageEvent(
            id=generate_uuid(),
            account_id=acc2.id,
            from_phase="New",
            to_phase="Phase 1",
            reason="Evaluation purchased.",
            created_at=now - timedelta(days=45)
        )
        ev2_2 = AccountStageEvent(
            id=generate_uuid(),
            account_id=acc2.id,
            from_phase="Phase 1",
            to_phase="Phase 2",
            reason="Target reached in 8 trading days.",
            created_at=now - timedelta(days=30)
        )
        ev2_3 = AccountStageEvent(
            id=generate_uuid(),
            account_id=acc2.id,
            from_phase="Phase 2",
            to_phase="Funded",
            reason="Phase 2 verification passed. KYC accepted.",
            created_at=now - timedelta(days=15)
        )
        db.add_all([ev1, ev2_1, ev2_2, ev2_3])

        # 5. Snapshots
        snap1 = AccountSnapshot(
            id=generate_uuid(),
            account_id=acc1.id,
            timestamp=now - timedelta(hours=1),
            balance=Decimal("104320.5000"),
            equity=Decimal("104950.0000"),
            margin=Decimal("1250.0000"),
            free_margin=Decimal("103700.0000"),
            floating_pl=Decimal("629.5000"),
            open_positions_count=1,
            is_reliable=True,
            source="manual_entry"
        )
        db.add(snap1)

        # 6. Strategies
        strat = Strategy(
            id=generate_uuid(),
            name="Amar Gold Liquidity Sweep (DEMO)",
            description="Trades Asian high/low liquidity sweeps during London Open on XAUUSD.",
            current_version_number=1,
            is_active=True
        )
        db.add(strat)
        db.flush()

        strat_ver = StrategyVersion(
            id=generate_uuid(),
            strategy_id=strat.id,
            version_number=1,
            parameters_json='{"timeframe": "M15", "sweep_lookback_bars": 24, "rr_ratio": 2.5, "max_risk_pct": 1.0}',
            entry_rules="Price sweeps Asian range extreme + 5m Fair Value Gap market structure shift.",
            exit_rules="Target opposite swing liquidity or 1:2.5 risk reward.",
            risk_rules="Maximum 1% risk per trade. Stop loss placed 2 pips beyond sweep candle wick.",
            is_locked=True
        )
        db.add(strat_ver)

        # 7. Deals and Reconstructed Positions (DEMO)
        deals = [
            TradingDeal(
                id=generate_uuid(),
                account_id=acc1.id,
                deal_ticket="90182101",
                order_ticket="80192801",
                position_id="70192001",
                time=now - timedelta(days=3, hours=4),
                symbol="XAUUSD",
                deal_type="BUY",
                entry_type="IN",
                volume=Decimal("2.0000"),
                price=Decimal("2735.5000"),
                commission=Decimal("-14.0000"),
                swap=Decimal("0.0"),
                fee=Decimal("0.0"),
                profit=Decimal("0.0"),
                comment="Gold Sweep Long (DEMO)",
                magic=10101,
                source="mt5_import"
            ),
            TradingDeal(
                id=generate_uuid(),
                account_id=acc1.id,
                deal_ticket="90182102",
                order_ticket="80192802",
                position_id="70192001",
                time=now - timedelta(days=3, hours=1),
                symbol="XAUUSD",
                deal_type="SELL",
                entry_type="OUT",
                volume=Decimal("2.0000"),
                price=Decimal("2752.2000"),
                commission=Decimal("0.0"),
                swap=Decimal("-5.2000"),
                fee=Decimal("0.0"),
                profit=Decimal("3340.0000"),
                comment="Target Hit (DEMO)",
                magic=10101,
                source="mt5_import"
            ),
            TradingDeal(
                id=generate_uuid(),
                account_id=acc1.id,
                deal_ticket="90182201",
                order_ticket="80192901",
                position_id="70192002",
                time=now - timedelta(days=1, hours=6),
                symbol="XAUUSD",
                deal_type="SELL",
                entry_type="IN",
                volume=Decimal("1.5000"),
                price=Decimal("2760.1000"),
                commission=Decimal("-10.5000"),
                swap=Decimal("0.0"),
                fee=Decimal("0.0"),
                profit=Decimal("0.0"),
                comment="Short NY Reversal (DEMO)",
                magic=10101,
                source="mt5_import"
            ),
            TradingDeal(
                id=generate_uuid(),
                account_id=acc1.id,
                deal_ticket="90182202",
                order_ticket="80192902",
                position_id="70192002",
                time=now - timedelta(days=1, hours=2),
                symbol="XAUUSD",
                deal_type="BUY",
                entry_type="OUT",
                volume=Decimal("1.5000"),
                price=Decimal("2753.4000"),
                commission=Decimal("0.0"),
                swap=Decimal("0.0"),
                fee=Decimal("0.0"),
                profit=Decimal("1005.0000"),
                comment="Closed NY Session (DEMO)",
                magic=10101,
                source="mt5_import"
            ),
        ]
        db.add_all(deals)

        pos1 = TradingPosition(
            id=generate_uuid(),
            account_id=acc1.id,
            position_id="70192001",
            symbol="XAUUSD",
            direction="BUY",
            volume=Decimal("2.0000"),
            open_time=now - timedelta(days=3, hours=4),
            close_time=now - timedelta(days=3, hours=1),
            open_price=Decimal("2735.5000"),
            close_price=Decimal("2752.2000"),
            stop_loss=Decimal("2728.0000"),
            take_profit=Decimal("2752.0000"),
            total_commission=Decimal("-14.0000"),
            total_swap=Decimal("-5.2000"),
            gross_profit=Decimal("3340.0000"),
            net_profit=Decimal("3320.8000"),
            strategy_id=strat.id,
            tags="London_Sweep,Gold",
            notes="Clean liquidity grab under 2736 level.",
            status="CLOSED",
            source="reconstructed"
        )

        pos2 = TradingPosition(
            id=generate_uuid(),
            account_id=acc1.id,
            position_id="70192002",
            symbol="XAUUSD",
            direction="SELL",
            volume=Decimal("1.5000"),
            open_time=now - timedelta(days=1, hours=6),
            close_time=now - timedelta(days=1, hours=2),
            open_price=Decimal("2760.1000"),
            close_price=Decimal("2753.4000"),
            stop_loss=Decimal("2766.0000"),
            take_profit=Decimal("2748.0000"),
            total_commission=Decimal("-10.5000"),
            total_swap=Decimal("0.0"),
            gross_profit=Decimal("1005.0000"),
            net_profit=Decimal("994.5000"),
            strategy_id=strat.id,
            tags="NY_Reversal,Gold",
            notes="Resistance rejection at 2760 key psychological zone.",
            status="CLOSED",
            source="reconstructed"
        )
        db.add_all([pos1, pos2])

        # 8. Payouts (DEMO: distinctly showing requested vs received)
        payout1 = Payout(
            id=generate_uuid(),
            account_id=acc2.id,
            firm_id=tfe.id,
            status="RECEIVED",
            request_date=now - timedelta(days=10),
            bank_received_date=now - timedelta(days=8),
            currency="USD",
            requested_amount=Decimal("8500.0000"),
            received_amount=Decimal("8460.0000"),
            fees=Decimal("40.0000"),
            exchange_rate=Decimal("1.0"),
            transaction_reference="WIRE-FN-9821873",
            notes="First funded account profit split (85%). DEMO DATA."
        )

        payout2 = Payout(
            id=generate_uuid(),
            account_id=acc2.id,
            firm_id=tfe.id,
            status="REQUESTED",
            request_date=now - timedelta(days=1),
            bank_received_date=None,
            currency="USD",
            requested_amount=Decimal("3950.0000"),
            received_amount=None,  # NOT received yet!
            fees=Decimal("0.0"),
            exchange_rate=Decimal("1.0"),
            transaction_reference="PENDING-APPROVAL",
            notes="Bi-weekly profit withdrawal request submitted. Pending review. DEMO DATA."
        )
        db.add_all([payout1, payout2])

        # 9. Expenses (DEMO)
        exp1 = Expense(
            id=generate_uuid(),
            account_id=acc1.id,
            category="CHALLENGE_PURCHASE",
            amount=Decimal("540.0000"),
            currency="USD",
            date=now - timedelta(days=14),
            description="FTMO $100k Evaluation Fee (DEMO)",
            receipt_ref="INV-FTMO-88123"
        )
        exp2 = Expense(
            id=generate_uuid(),
            account_id=acc2.id,
            category="CHALLENGE_PURCHASE",
            amount=Decimal("990.0000"),
            currency="USD",
            date=now - timedelta(days=45),
            description="FundedNext $200k Stellar 2-Step Fee (DEMO)",
            receipt_ref="INV-FN-49102"
        )
        exp3 = Expense(
            id=generate_uuid(),
            account_id=None,
            category="VPS_HOSTING",
            amount=Decimal("35.0000"),
            currency="USD",
            date=now - timedelta(days=7),
            description="Low-latency London Trading VPS Monthly Subscription (DEMO)",
            receipt_ref="INV-VPS-202610"
        )
        db.add_all([exp1, exp2, exp3])

        # 10. Audit Events
        audit1 = AuditEvent(
            id=generate_uuid(),
            entity_type="TradingAccount",
            entity_id=acc1.id,
            action="CREATE",
            actor="SYSTEM_DEMO_SEED",
            details_json='{"label": "FTMO 100k Challenge #1 (DEMO)", "balance": 100000}',
            timestamp=now - timedelta(days=14)
        )
        audit2 = AuditEvent(
            id=generate_uuid(),
            entity_type="Payout",
            entity_id=payout1.id,
            action="UPDATE_STATUS",
            actor="SYSTEM_DEMO_SEED",
            details_json='{"status": "RECEIVED", "received_amount": 8460}',
            timestamp=now - timedelta(days=8)
        )
        db.add_all([audit1, audit2])

        # 11. Notification
        notif1 = NotificationEvent(
            id=generate_uuid(),
            title="Welcome to Amar Trading OS",
            message="System initialized in READ-ONLY mode. Live execution is disabled.",
            severity="INFO",
            category="GENERAL",
            is_read=False,
            created_at=now
        )
        notif2 = NotificationEvent(
            id=generate_uuid(),
            title="FundedNext Payout In Review",
            message="Payout request of $3,950.00 submitted. Awaiting broker compliance approval.",
            severity="INFO",
            category="PAYOUT",
            is_read=False,
            created_at=now - timedelta(days=1)
        )
        db.add_all([notif1, notif2])

        db.commit()
        print("Demo seed completed successfully!")
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo()

