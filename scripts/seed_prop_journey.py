import os
import sys
from datetime import datetime, timezone
import openpyxl

# Add repo root to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from database.connection import SessionLocal
from database.models import Payout, Expense, TradingAccount, TradingFirm, generate_uuid, utc_now

def seed_journey():
    db = SessionLocal()
    try:
        # Load excel
        excel_path = r"C:\Users\HP\.gemini\antigravity\scratch\Prop_Firm_Journey_Tracker.xlsx"
        wb = openpyxl.load_workbook(excel_path, data_only=True)
        ws = wb["Account Master Tracker"]
        fx = 85.50

        # Ensure firms exist
        firms = {f.name: f for f in db.query(TradingFirm).all()}
        nys_firm = firms.get("NYS Markets")
        if not nys_firm:
            nys_firm = TradingFirm(
                id=generate_uuid(),
                name="NYS Markets",
                website="https://nysmarkets.com",
                support_email="support@nysmarkets.com",
                profit_split_default="80",
                payout_frequency_days=7,
            )
            db.add(nys_firm)
            db.flush()
            firms["NYS Markets"] = nys_firm

        # Get or create accounts in TradingAccount
        existing_accs = {str(a.login): a for a in db.query(TradingAccount).all()}

        # Ensure 211960 exists
        acc_211960 = existing_accs.get("211960")
        if not acc_211960:
            acc_211960 = TradingAccount(
                id=generate_uuid(),
                firm_id=nys_firm.id,
                account_label="NYS $10k Passed & Paid Out (#211960)",
                login="211960",
                server="NYS-Server",
                currency="USD",
                starting_balance=10000.0,
                current_balance=9895.0,
                current_equity=9895.0,
                current_phase="Funded & Paid Out",
                account_type="2-Step Evaluation",
                challenge_start_date=datetime(2026, 8, 16, tzinfo=timezone.utc),
                is_mt5_linked=False,
                is_archived=True,
                notes="Passed Phase 1 & 2. Successfully paid out $145.00 via Rise Works.",
            )
            db.add(acc_211960)
            db.flush()
            existing_accs["211960"] = acc_211960

        # Clear old payouts and expenses
        db.query(Payout).delete()
        db.query(Expense).delete()
        db.commit()

        # Seed real Payout 1 (Received)
        payout_1 = Payout(
            id=generate_uuid(),
            account_id=acc_211960.id,
            firm_id=nys_firm.id,
            status="RECEIVED",
            request_date=datetime(2026, 10, 18, 10, 0, tzinfo=timezone.utc),
            bank_received_date=datetime(2026, 10, 22, 14, 30, tzinfo=timezone.utc),
            currency="USD",
            requested_amount=200.00,
            received_amount=145.00,
            fees=15.00,
            exchange_rate=fx,
            transaction_reference="RISE-WIRE-20261022-211960",
            notes="Passed Phase 1 & Phase 2. $200 gross requested, 80% split minus Rise rail fee = $145.00 net received. Realized in Indian bank: ₹12,397.50 INR.",
        )
        db.add(payout_1)

        # Seed real Payout 2 (Requested / Pending from active 286991)
        acc_286991 = existing_accs.get("286991")
        if acc_286991:
            payout_2 = Payout(
                id=generate_uuid(),
                account_id=acc_286991.id,
                firm_id=nys_firm.id,
                status="REQUESTED",
                request_date=datetime(2026, 11, 20, 12, 0, tzinfo=timezone.utc),
                bank_received_date=None,
                currency="USD",
                requested_amount=200.00,
                received_amount=None,
                fees=0.00,
                exchange_rate=fx,
                transaction_reference="NYS-PENDING-286991",
                notes="Instant 10k Funded account target profit payout ($200 requested, 80% split = $160 trader share = ₹13,680.00 INR).",
            )
            db.add(payout_2)

        # Iterate all 20 rows of Account Master Tracker to record real expenses
        total_exp_usd = 0.0
        for r in range(4, 24):
            num = ws.cell(r, 1).value
            firm_name = ws.cell(r, 2).value or "Prop Firm"
            login_val = str(ws.cell(r, 3).value or "")
            order_id = str(ws.cell(r, 4).value or "")
            challenge_type = str(ws.cell(r, 6).value or "")
            pdate_raw = str(ws.cell(r, 7).value or "2026-10-01")
            cost_usd = float(ws.cell(r, 8).value or 0.0)
            pay_method = str(ws.cell(r, 10).value or "Card")

            if cost_usd <= 0:
                continue

            try:
                exp_date = datetime.strptime(pdate_raw.strip()[:10], "%Y-%m-%d").replace(tzinfo=timezone.utc)
            except Exception:
                exp_date = utc_now()

            # Find matching account if any
            acc = existing_accs.get(login_val)
            acc_id = acc.id if acc else (acc_286991.id if acc_286991 else None)

            cost_inr = cost_usd * fx
            expense = Expense(
                id=generate_uuid(),
                account_id=acc_id,
                category="EVALUATION_FEE" if "Instant" not in challenge_type else "RESET_FEE",
                amount=cost_usd,
                currency="USD",
                date=exp_date,
                description=f"{firm_name} - {challenge_type} ({login_val}) [₹{cost_inr:,.2f} INR via {pay_method}]",
                receipt_ref=order_id,
            )
            db.add(expense)
            total_exp_usd += cost_usd

        db.commit()
        print(f"Successfully seeded database from Excel!")
        print(f"Expenses inserted: ${total_exp_usd:.2f} USD (₹{total_exp_usd*fx:,.2f} INR)")
        print(f"Payouts: 1 RECEIVED ($145.00 / ₹{145.0*fx:,.2f}), 1 REQUESTED ($200.00)")
        print(f"Net Realized: -${total_exp_usd - 145.0:.2f} USD (-₹{(total_exp_usd - 145.0)*fx:,.2f} INR)")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_journey()
