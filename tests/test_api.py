from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}

def test_lossless_simulation():
    response = client.post("/api/simulate", json={"packets": 5, "loss": 0})
    assert response.status_code == 200
    data = response.json()
    assert data["packets_delivered"] == 5
    assert data["delivery_success"]
    assert data["packets_dropped"] == 0
    assert data["channel_transmission_records"]
    assert data["window_history"]

def test_invalid_input():
    assert client.post("/api/simulate", json={"packets": 0}).status_code == 422

def test_burst_model():
    response = client.post("/api/simulate", json={"packets": 5, "channel_model": "burst", "good_state_loss_probability": 0, "bad_state_loss_probability": 0})
    assert response.status_code == 200
    assert response.json()["packets_delivered"] == 5
