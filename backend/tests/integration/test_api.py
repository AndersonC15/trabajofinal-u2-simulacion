import json

import pytest


def test_health_and_openapi(api_client):
    assert api_client.get("/health").json() == {"status": "ok", "service": "constructsim-api"}
    schema = api_client.get("/openapi.json").json()
    assert "/health" in schema["paths"]
    assert schema["paths"]["/api/v1/simulations/monte-carlo"]["post"]["responses"]["200"]


def test_default_project_contains_shared_demo(api_client):
    response = api_client.get("/api/v1/projects/default")
    assert response.status_code == 200
    project = response.json()
    assert project["is_demo"] is True
    assert [activity["id"] for activity in project["activities"]] == list("ABCDEFGHIJKLMNOPQ")
    assert project["activities"][9]["predecessors"] == ["G", "H", "I"]


@pytest.mark.parametrize(
    "path",
    [
        "pert/analyze",
        "simulations/single",
        "simulations/monte-carlo",
        "validation/lcg",
        "validation/distributions",
    ],
)
def test_valid_algorithms_return_real_results(api_client, simulation_request, path):
    payload = simulation_request
    payload["replications"] = 20
    if path == "simulations/single":
        payload["replications"] = 1
    elif path == "pert/analyze":
        payload = {key: payload[key] for key in ("distribution", "activities")}
    elif path.startswith("validation/"):
        payload = {"seed": 12345, "samples": 100, "significance": 0.05}
        if path.endswith("distributions"):
            payload.update(distribution="beta_pert", optimistic=1, most_likely=2, pessimistic=4)
    response = api_client.post("/api/v1/" + path, json=payload)
    assert response.status_code == 200, response.text
    assert "error" not in response.json()


@pytest.mark.parametrize(
    "field,value",
    [
        ("replications", 50001),
        ("replications", 1),
        ("replications", True),
        ("seed", -1),
        ("seed", 2**32),
        ("seed", True),
        ("seed", "123"),
        ("deadline", 0),
        ("deadline", -1),
        ("daily_penalty", -0.01),
        ("distribution", "normal"),
        ("activities", []),
    ],
)
def test_rejects_invalid_simulation_parameters(api_client, simulation_request, field, value):
    simulation_request[field] = value
    response = api_client.post("/api/v1/simulations/monte-carlo", json=simulation_request)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


@pytest.mark.parametrize("value", ["NaN", "Infinity", "-Infinity"])
def test_rejects_nonfinite_numbers(api_client, simulation_request, value):
    body = json.dumps({**simulation_request, "deadline": "NONFINITE"}).replace('"NONFINITE"', value)
    response = api_client.post(
        "/api/v1/simulations/monte-carlo",
        content=body,
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422


@pytest.mark.parametrize(
    "case",
    [
        "duplicate",
        "unknown_predecessor",
        "self_dependency",
        "times",
        "too_many",
        "long_id",
        "missing_name",
        "negative",
        "unknown_field",
    ],
)
def test_rejects_invalid_activities(api_client, simulation_request, case):
    activities = simulation_request["activities"]
    if case == "duplicate":
        activities[1]["id"] = activities[0]["id"]
    elif case == "unknown_predecessor":
        activities[0]["predecessors"] = ["missing"]
    elif case == "self_dependency":
        activities[0]["predecessors"] = ["A"]
    elif case == "times":
        activities[0]["optimistic"] = 100
    elif case == "too_many":
        activities.extend([activities[0]] * 4)
    elif case == "long_id":
        activities[0]["id"] = "A" * 33
    elif case == "missing_name":
        del activities[0]["name"]
    elif case == "negative":
        activities[0]["optimistic"] = -1
    elif case == "unknown_field":
        activities[0]["unexpected"] = True
    assert (
        api_client.post("/api/v1/simulations/monte-carlo", json=simulation_request).status_code
        == 422
    )


def test_zero_duration_milestone_is_valid(api_client, simulation_request):
    simulation_request["replications"] = 20
    assert simulation_request["activities"][-1]["pessimistic"] == 0
    assert (
        api_client.post("/api/v1/simulations/monte-carlo", json=simulation_request).status_code
        == 200
    )


def test_validation_rejects_unrepresentable_variance_without_division_by_zero(api_client):
    response = api_client.post(
        "/api/v1/validation/distributions",
        json=dict(
            seed=12345,
            samples=100,
            significance=0.05,
            distribution="triangular",
            optimistic=0.0,
            most_likely=1e-200,
            pessimistic=2e-200,
        ),
    )
    assert response.status_code == 422, response.text
    assert "no permite representar la varianza" in response.json()["error"]["message"]
