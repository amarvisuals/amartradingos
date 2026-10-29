from decimal import Decimal
from fastapi.testclient import TestClient
from services.api.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] in ["healthy", "degraded"]
    assert data["safety"]["live_execution_enabled"] is False
    assert data["safety"]["mt5_read_only"] is True


def test_dashboard_summary_endpoint():
    res = client.get("/api/v1/dashboard/summary")
    assert res.status_code == 200
    data = res.json()
    assert "currencies" in data
    assert "payouts" in data
    assert "requested_total" in data["payouts"]
    assert "received_total" in data["payouts"]
    assert "read_only_badge" in data


def test_accounts_crud_and_stages():
    # 1. Create account
    create_payload = {
        "account_label": "PyTest Alpha Challenge",
        "currency": "USD",
        "starting_balance": "50000.00",
        "current_phase": "Phase 1",
        "account_type": "Evaluation",
    }
    res = client.post("/api/v1/accounts", json=create_payload)
    assert res.status_code == 201
    acc = res.json()
    account_id = acc["id"]
    assert acc["account_label"] == "PyTest Alpha Challenge"

    # 2. Advance stage
    stage_payload = {
        "to_phase": "Phase 2",
        "reason": "PyTest verified target reached",
    }
    stage_res = client.post(f"/api/v1/accounts/{account_id}/stages", json=stage_payload)
    assert stage_res.status_code == 200
    stage_data = stage_res.json()
    assert stage_data["from_phase"] == "Phase 1"
    assert stage_data["to_phase"] == "Phase 2"

    # 3. Check stage history
    hist_res = client.get(f"/api/v1/accounts/{account_id}/stages")
    assert hist_res.status_code == 200
    history = hist_res.json()
    assert len(history) >= 2


def test_payout_requested_vs_received():
    # Create requested payout
    acc_res = client.get("/api/v1/accounts")
    accounts = acc_res.json()
    assert len(accounts) > 0
    target_account_id = accounts[0]["id"]

    p_payload = {
        "account_id": target_account_id,
        "requested_amount": "5000.00",
        "status": "REQUESTED",
    }
    create_res = client.post("/api/v1/payouts", json=p_payload)
    assert create_res.status_code == 201
    payout = create_res.json()
    payout_id = payout["id"]
    assert payout["received_amount"] is None

    # Check stats - requested amount present, received is 0 for this payout
    stats_res = client.get("/api/v1/payouts/stats?currency=USD")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert float(stats["total_requested"]) >= 5000.0

