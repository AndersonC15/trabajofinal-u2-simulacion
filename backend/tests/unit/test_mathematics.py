"""Casos analíticos independientes y contraste de distribuciones sin reemplazar el muestreo."""

import math
import statistics

import pytest
from app.core.distributions.acceptance_rejection import beta_log_density, beta_parameters
from app.core.distributions.distribution_factory import DistributionFactory
from app.core.distributions.inverse_transform import inverse_triangular, triangular_cdf
from app.core.random.lcg import LCG
from app.core.scheduling.pert import PertEngine
from app.core.scheduling.topological_sort import topological_sort
from app.core.statistics.descriptive import sample_variance
from app.core.validation.chi_square import chi_square
from app.core.validation.kolmogorov_smirnov import kolmogorov_smirnov
from app.core.validation.runs_test import runs_test
from app.models.activity import Activity
from app.schemas.simulation_request import MonteCarloRequest
from app.services.simulation_facade import SimulationFacade
from scipy.stats import beta, triang


def activity(key, predecessors=(), a=1, m=1, b=1):
    return Activity(key, key, a, m, b, tuple(predecessors), "site_preparation")


def test_lcg_known_sequence_state_and_range():
    generator = LCG(0)
    assert [int(generator.random() * 2**32) for _ in range(3)] == [
        1013904223,
        1196435762,
        3519870697,
    ]
    first, second = LCG(12345), LCG(12345)
    assert [first.random() for _ in range(1000)] == [second.random() for _ in range(1000)]
    assert first.get_state() == second.get_state()
    assert 0 <= LCG(2**32 - 1).random() < 1


@pytest.mark.parametrize("a,m,b", [(0, 1, 4), (1, 1, 5), (1, 5, 5), (0, 0, 0)])
def test_inverse_transform_matches_reference_quantiles(a, m, b):
    for u in [0, 0.01, 0.2, 0.5, 0.9, 0.999, 1]:
        expected = a if a == b else triang.ppf(u, (m - a) / (b - a), loc=a, scale=b - a)
        assert inverse_triangular(u, a, m, b) == pytest.approx(expected, abs=1e-12)


@pytest.mark.parametrize("scale", [1.0, 1e-160, 1e-200, 1e-300])
@pytest.mark.parametrize("mode", [0.0, 1.0, 2.0])
def test_triangular_quantiles_and_cdf_preserve_shape_at_tiny_scales(scale, mode):
    for u in [0.0, 0.125, 0.5, 0.875, 1.0]:
        value = inverse_triangular(u, 0.0, mode * scale, 2 * scale)
        # Compare in normalized units: an absolute 1e-12 tolerance would hide total loss.
        expected = triang.ppf(u, mode / 2, loc=0, scale=2)
        assert value / scale == pytest.approx(expected, abs=1e-12)
        assert triangular_cdf(value, 0.0, mode * scale, 2 * scale) == pytest.approx(u, abs=1e-12)


def test_unrepresentable_variance_is_rejected_instead_of_reported_as_constant():
    with pytest.raises(ValueError, match="no permite representar la varianza"):
        sample_variance([1e-200, 2e-200, 3e-200])
    assert sample_variance([1e-200] * 3) == 0


def test_fractional_constant_duration_produces_nonnegative_histogram(simulation_request):
    from app.schemas.simulation_response import RunResponse

    simulation_request.update(
        replications=20,
        activities=[
            dict(
                id="A",
                name="A",
                optimistic=0.1,
                most_likely=0.1,
                pessimistic=0.1,
                predecessors=[],
                visual_key="foundation",
            )
        ],
    )
    configuration = MonteCarloRequest.model_validate(simulation_request).to_configuration()
    result = SimulationFacade(PertEngine()).execute(configuration)
    assert result.summary.mean_duration == 0.1
    assert result.summary.sample_variance == 0
    assert all(bin.lower >= 0 for bin in result.summary.histogram)
    assert sum(bin.count for bin in result.summary.histogram) == 20
    RunResponse.from_domain(result)


@pytest.mark.parametrize("distribution", ["triangular", "beta_pert"])
def test_sampling_moments_and_constants(distribution):
    generator = LCG(12345)
    strategy = DistributionFactory.create(distribution, generator)
    state = generator.get_state()
    assert strategy.sample(3, 3, 3) == 3
    assert generator.get_state() == state
    values = [strategy.sample(1, 2, 7) for _ in range(30000)]
    expected = (1 + 2 + 7) / 3 if distribution == "triangular" else (1 + 4 * 2 + 7) / 6
    assert min(values) >= 1 and max(values) <= 7
    assert statistics.mean(values) == pytest.approx(expected, abs=0.035)


def test_beta_envelope_dominates_entire_parameter_cases():
    for a, m, b in [(0, 0, 1), (0, 1, 1), (0, 0.5, 1), (1, 1.01, 9)]:
        alpha, beta_shape, normalizer, log_bound = beta_parameters(a, m, b)
        for i in range(1001):
            x = i / 1000
            log_density = beta_log_density(x, alpha, beta_shape, normalizer)
            assert log_density <= log_bound + 1e-12
            if 0 < x < 1:
                assert math.exp(log_density) == pytest.approx(
                    beta.pdf(x, alpha, beta_shape), rel=1e-10
                )


def test_pert_parallel_ties_slack_and_milestones():
    activities = [
        activity("A"),
        activity("B", ["A"]),
        activity("C", ["A"]),
        activity("D", ["B", "C"]),
        activity("E", ["A"]),
        activity("Q", ["D"], 0, 0, 0),
    ]
    result = PertEngine().analyze(activities, dict(A=2, B=3, C=3, D=4, E=1, Q=0))
    assert result.total_duration == 9
    assert set(result.critical_activity_ids) == {"A", "B", "C", "D", "Q"}
    assert next(a for a in result.activities if a.id == "E").slack == 6
    assert next(a for a in result.activities if a.id == "D").start == 5


def test_cycles_rejected_before_sampling():
    with pytest.raises(ValueError, match="ciclo"):
        topological_sort({"A": ["B"], "B": ["A"]})


def test_constant_monte_carlo_is_analytically_exact():
    request = MonteCarloRequest(
        seed=1,
        distribution="triangular",
        replications=100,
        deadline=2,
        daily_penalty=5,
        activities=[
            dict(
                id="A",
                name="A",
                optimistic=3,
                most_likely=3,
                pessimistic=3,
                predecessors=[],
                visual_key="foundation",
            )
        ],
    )
    result = SimulationFacade(PertEngine()).execute(request.to_configuration())
    assert result.summary.mean_duration == 3
    assert result.summary.sample_variance == 0
    assert result.summary.noncompliance_probability == 1
    assert result.summary.expected_penalty == 5
    assert result.summary.criticality_index == {"A": 1}
    assert sum(b.count for b in result.summary.histogram) == 100


def test_replay_matches_first_replication_and_summary_is_reproducible(simulation_request):
    simulation_request["replications"] = 200
    configuration = MonteCarloRequest.model_validate(simulation_request).to_configuration()
    facade = SimulationFacade(PertEngine())
    first = facade.execute(configuration)
    second = facade.execute(configuration)
    assert first.summary == second.summary
    assert first.replication == facade.single(configuration, 0)
    assert facade.single(configuration, 5) == facade.single(configuration, 5)
    assert first.rng_final_state == second.rng_final_state


def test_statistical_tests_detect_nonuniform_or_ordered_samples():
    assert chi_square([0.01] * 100, 0.05).rejected
    assert kolmogorov_smirnov([0.01] * 100, 0.05).rejected
    assert runs_test(list(range(100)), 0.05).rejected
    assert runs_test([1] * 20, 0.05).status == "not_applicable"


@pytest.mark.parametrize("distribution", ["triangular", "beta_pert"])
def test_fifty_thousand_replications_against_symmetric_analytic_case(distribution):
    request = MonteCarloRequest(
        seed=12345,
        distribution=distribution,
        replications=50000,
        deadline=2,
        daily_penalty=100,
        activities=[
            dict(
                id="A",
                name="Duración simétrica",
                optimistic=1,
                most_likely=2,
                pessimistic=3,
                predecessors=[],
                visual_key="foundation",
            )
        ],
    )
    result = SimulationFacade(PertEngine()).execute(request.to_configuration())
    assert result.summary.replications == 50000
    assert result.summary.mean_duration == pytest.approx(2, abs=0.02)
    assert result.summary.compliance_probability == pytest.approx(0.5, abs=0.02)
    assert result.summary.criticality_index["A"] == 1
    assert sum(item.count for item in result.summary.histogram) == 50000


def test_enumerates_both_critical_paths_and_enforces_bound():
    from app.core.scheduling.critical_path import find_critical_paths

    activities = [
        activity("A"),
        activity("B", ["A"]),
        activity("C", ["A"]),
        activity("D", ["B", "C"]),
    ]
    schedule = PertEngine().analyze(activities, dict(A=1, B=2, C=2, D=1))
    assert set(find_critical_paths(activities, schedule)) == {("A", "B", "D"), ("A", "C", "D")}
    with pytest.raises(ValueError, match="cota"):
        find_critical_paths(activities, schedule, max_paths=1)
