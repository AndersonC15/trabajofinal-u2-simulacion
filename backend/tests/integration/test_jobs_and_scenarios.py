import time

from app.config import Settings
from app.main import create_app
from app.services.job_manager import JobManager
from fastapi.testclient import TestClient


def wait_for_job(client, job_id, timeout=25):
    started = time.monotonic()
    while time.monotonic() - started < timeout:
        response = client.get(f"/api/v1/simulations/jobs/{job_id}")
        assert response.status_code == 200, response.text
        job = response.json()
        if job["status"] not in {"queued", "running"}:
            return job
        time.sleep(0.05)
    raise AssertionError("El trabajo no terminó dentro del límite del test.")


def test_job_computes_real_results_and_pdf(api_client, simulation_request):
    simulation_request["replications"] = 1000
    simulation_request["deadline"] = 74
    response = api_client.post("/api/v1/simulations/jobs", json=simulation_request)
    assert response.status_code == 202
    job = wait_for_job(api_client, response.json()["id"])
    assert job["status"] == "completed", job
    result = job["result"]
    summary = result["summary"]
    assert summary["replications"] == 1000
    assert summary["is_demo"] is False
    assert 0 < summary["compliance_probability"] < 1
    assert sum(b["count"] for b in summary["histogram"]) == 1000
    assert result["replication"]["replication_index"] == 0
    report = api_client.get("/api/v1/reports/" + job["id"] + ".pdf")
    assert report.status_code == 200 and report.content.startswith(b"%PDF")
    assert report.headers["content-type"] == "application/pdf"


def test_capacity_health_and_real_cancellation(api_client, simulation_request):
    simulation_request["replications"] = 50000
    simulation_request["distribution"] = "beta_pert"
    first = api_client.post("/api/v1/simulations/jobs", json=simulation_request)
    second = api_client.post("/api/v1/simulations/jobs", json=simulation_request)
    third = api_client.post("/api/v1/simulations/jobs", json=simulation_request)
    assert first.status_code == second.status_code == 202
    assert third.status_code == 429
    started = time.monotonic()
    assert api_client.get("/health").status_code == 200
    assert time.monotonic() - started < 2
    for response in [first, second]:
        job_id = response.json()["id"]
        cancelled = api_client.delete("/api/v1/simulations/jobs/" + job_id)
        assert cancelled.status_code == 200 and cancelled.json()["status"] == "cancelled"
    assert api_client.get("/api/v1/simulations/jobs/missing").status_code == 404


def test_process_timeout_is_enforced():
    with TestClient(
        create_app(Settings(_env_file=None, environment="test", rate_limit_enabled=False))
    ) as client:
        client.app.state.jobs = JobManager(timeout_seconds=0.01)
        payload = dict(
            seed=1,
            distribution="beta_pert",
            replications=50000,
            deadline=1,
            daily_penalty=0,
            activities=[
                dict(
                    id="A",
                    name="A",
                    optimistic=1,
                    most_likely=2,
                    pessimistic=5,
                    predecessors=[],
                    visual_key="foundation",
                )
            ],
        )
        response = client.post("/api/v1/simulations/jobs", json=payload)
        job = wait_for_job(client, response.json()["id"])
        assert job["status"] == "failed" and "tiempo máximo" in job["error"]


def test_scenario_roundtrip_and_deletion_are_local(api_client, simulation_request, tmp_path):
    assert api_client.get("/api/v1/scenarios").json() == []
    response = api_client.post(
        "/api/v1/scenarios",
        json={"name": "Escenario de prueba", "configuration": simulation_request},
    )
    assert response.status_code == 201, response.text
    scenario = response.json()
    scenario_id = scenario["id"]
    assert (tmp_path / "scenarios" / f"{scenario_id}.json").is_file()
    assert (
        api_client.get("/api/v1/scenarios/" + scenario_id).json()["configuration"]
        == scenario["configuration"]
    )
    assert len(api_client.get("/api/v1/scenarios").json()) == 1
    assert api_client.delete("/api/v1/scenarios/" + scenario_id).status_code == 204
    assert api_client.get("/api/v1/scenarios/" + scenario_id).status_code == 404


def test_cycles_and_invalid_scenarios_are_rejected(api_client, simulation_request):
    simulation_request["activities"][0]["predecessors"] = ["Q"]
    assert (
        api_client.post(
            "/api/v1/scenarios", json={"name": "Inválido", "configuration": simulation_request}
        ).status_code
        == 422
    )
    assert api_client.post("/api/v1/simulations/jobs", json=simulation_request).status_code == 422
