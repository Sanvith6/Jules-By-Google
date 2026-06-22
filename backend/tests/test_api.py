import pytest
from fastapi.testclient import TestClient

# Mock instrumentator to prevent routing errors in TestClient with specific versions of Starlette
from unittest.mock import patch
with patch("prometheus_fastapi_instrumentator.Instrumentator.instrument") as mock_instrument:
    mock_instrument.return_value.expose.return_value = None
    from backend.app.main import app

client = TestClient(app)

def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to DevOps Copilot API"}

# Basic checks to ensure routes are registered properly without 404
def test_routes_registered():
    res = client.get("/api/incidents/")
    # If the route exists, it will likely return a 500 error if DB is down, or 200 if DB mocked/empty list
    assert res.status_code in [200, 500]
