import json
from pathlib import Path

import pytest
from app.config import Settings
from app.main import create_app
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[2]


@pytest.fixture
def simulation_request():
    return json.loads((ROOT / "contracts/examples/simulation-request.json").read_text())


@pytest.fixture
def api_client(tmp_path):
    settings = Settings(
        _env_file=None,
        environment="test",
        rate_limit_enabled=False,
        scenarios_dir=tmp_path / "scenarios",
    )
    with TestClient(create_app(settings)) as client:
        yield client
