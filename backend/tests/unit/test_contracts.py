import json
from pathlib import Path

import pytest
from app.config import Settings
from app.core.distributions.distribution_factory import DistributionFactory
from app.core.random.lcg import LCG
from app.core.scheduling.pert import PertEngine
from app.models.activity import Activity
from app.repositories.json_project_repository import JsonProjectRepository
from app.schemas.error_schema import ErrorResponse
from app.schemas.project_schema import ProjectSchema
from app.schemas.simulation_request import SimulationRequest
from app.schemas.simulation_response import MonteCarloResponse, ReplicationResponse
from jsonschema import Draft202012Validator
from pydantic import ValidationError

ROOT = Path(__file__).resolve().parents[3]


@pytest.mark.parametrize(
    "filename,model",
    [
        ("project.json", ProjectSchema),
        ("simulation-request.json", SimulationRequest),
        ("replication.demo.json", ReplicationResponse),
        ("monte-carlo.demo.json", MonteCarloResponse),
        ("error.json", ErrorResponse),
    ],
)
def test_shared_examples_match_pydantic_and_exported_json_schema(filename, model):
    data = json.loads((ROOT / "contracts/examples" / filename).read_text())
    model.model_validate(data)
    schema = json.loads((ROOT / "contracts/schemas" / f"{model.__name__}.schema.json").read_text())
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema).validate(data)


def test_repository_loads_domain_without_http():
    project = JsonProjectRepository(ROOT / "data/project.example.json").get_default()
    assert isinstance(project.activities[0], Activity)
    assert project.is_demo
    assert project.contract.deadline == 74


def test_example_settings_are_loadable():
    settings = Settings(_env_file=ROOT / ".env.example")
    assert settings.max_request_bytes == 131072
    assert "http://localhost:5173" in settings.cors_origins


def test_production_requires_https_origins():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, environment="production", cors_origins=["http://example.test"])


def test_lcg_instances_have_independent_initial_state():
    first, second = LCG(123), LCG(456)
    assert first.get_state() == 123
    assert second.get_state() == 456
    assert 0 <= first.random() < 1


def test_factory_rejects_unknown_distribution():
    with pytest.raises(ValueError):
        DistributionFactory.create("unknown", LCG(1))


@pytest.mark.parametrize("distribution", ["triangular", "beta_pert"])
def test_distribution_algorithms_return_valid_samples(distribution):
    strategy = DistributionFactory.create(distribution, LCG(1))
    assert 1 <= strategy.sample(1, 2, 3) <= 3


def test_empty_pert_is_rejected():
    with pytest.raises(ValueError):
        PertEngine().analyze([], {})
