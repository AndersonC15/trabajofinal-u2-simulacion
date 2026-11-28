"""Verifica el contrato público y la configuración CORS del arranque base."""

import pytest
from app.config import Settings
from app.main import create_app
from fastapi.testclient import TestClient


@pytest.fixture
def client():
    settings = Settings(_env_file=None, cors_origins=["http://localhost:5173"])
    with TestClient(create_app(settings)) as test_client:
        yield test_client


def test_health_contract(client):
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "constructsim-api"}


def test_allowed_browser_origin(client):
    response = client.get("/api/v1/health", headers={"Origin": "http://localhost:5173"})

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-credentials" not in response.headers


def test_unknown_browser_origin_is_not_allowed(client):
    response = client.get("/api/v1/health", headers={"Origin": "https://other.example"})

    assert "access-control-allow-origin" not in response.headers


@pytest.mark.parametrize("method, expected_status", [("GET", 200), ("POST", 200), ("DELETE", 200)])
def test_preflight_only_allows_implemented_methods(client, method, expected_status):
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": method,
        },
    )

    assert response.status_code == expected_status
