import pytest
from app.config import Settings
from app.main import create_app
from app.security.rate_limit import InMemoryRateLimiter
from fastapi.testclient import TestClient


def test_request_size_is_enforced_on_actual_body():
    settings = Settings(_env_file=None, environment="test", max_request_bytes=1024)
    with TestClient(create_app(settings)) as client:
        response = client.post(
            "/api/v1/pert/analyze",
            content=" " * 1025,
            headers={"Content-Type": "application/json", "Content-Length": "1"},
        )
    assert response.status_code == 413


def test_request_size_is_enforced_without_content_length():
    settings = Settings(_env_file=None, environment="test", max_request_bytes=1024)
    with TestClient(create_app(settings)) as client:
        response = client.post(
            "/api/v1/pert/analyze",
            content=iter([b" " * 800, b" " * 800]),
            headers={"Content-Type": "application/json"},
        )
    assert response.status_code == 413


def test_rate_limit_returns_retry_after():
    settings = Settings(_env_file=None, environment="test", requests_per_minute=1)
    with TestClient(create_app(settings)) as client:
        assert client.get("/api/v1/projects/default").status_code == 200
        response = client.get("/api/v1/projects/default")
        assert response.status_code == 429
        assert int(response.headers["Retry-After"]) > 0
        assert client.get("/health").status_code == 200


def test_rate_limiter_memory_is_bounded():
    limiter = InMemoryRateLimiter(requests_per_minute=2, max_clients=2)
    for client in ["one", "two", "three"]:
        assert limiter.retry_after(client) == 0
    assert len(limiter.clients) == 2


def test_rejects_non_json_body(api_client):
    response = api_client.post("/api/v1/pert/analyze", content="text/plain")
    assert response.status_code == 415


def test_security_headers_are_present(api_client):
    response = api_client.get("/health")
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert "default-src 'none'" in response.headers["content-security-policy"]


def test_internal_errors_do_not_leak_traces():
    app = create_app(Settings(_env_file=None, environment="test"))

    @app.get("/failure")
    def failure():
        raise RuntimeError("internal-sensitive-detail")

    with TestClient(app) as client:
        response = client.get("/failure")
    assert response.status_code == 500
    assert "internal-sensitive-detail" not in response.text
    assert "Traceback" not in response.text


@pytest.mark.parametrize("path", ["/docs", "/redoc", "/openapi.json"])
def test_interactive_documentation_is_disabled_in_production(path):
    settings = Settings(
        _env_file=None, environment="production", cors_origins=["https://example.test"]
    )
    with TestClient(create_app(settings)) as client:
        assert client.get(path).status_code == 404
