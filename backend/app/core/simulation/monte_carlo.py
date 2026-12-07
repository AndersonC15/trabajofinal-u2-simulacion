"""Monte Carlo académico: muestreo propio, criticidad completa y replay almacenado."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from time import perf_counter

import numpy as np

from app.core.distributions.distribution_strategy import DistributionStrategy
from app.core.scheduling.pert import SchedulingEngine, deterministic_durations
from app.core.statistics.descriptive import describe_durations
from app.core.statistics.penalties import expected_penalty
from app.core.statistics.probability import wilson_interval
from app.models.simulation_result import (
    HistogramBin,
    MonteCarloResult,
    ReplicationResult,
    ScheduleResult,
    SimulationConfiguration,
)


@dataclass(frozen=True, slots=True)
class SimulationRun:
    summary: MonteCarloResult
    deterministic: ScheduleResult
    replication: ReplicationResult
    cdf: tuple[dict[str, float], ...]
    percentiles: dict[str, float]
    confidence_interval: tuple[float, float]
    elapsed_seconds: float
    algorithm_version: str
    rng_final_state: int


class MonteCarloEngine(ABC):
    @abstractmethod
    def run(
        self,
        configuration: SimulationConfiguration,
        distribution: DistributionStrategy,
        scheduler: SchedulingEngine,
    ) -> MonteCarloResult:
        raise NotImplementedError


class AcademicMonteCarlo(MonteCarloEngine):
    def run(self, configuration, distribution, scheduler) -> MonteCarloResult:
        return self.execute(configuration, distribution, scheduler).summary

    def execute(
        self,
        configuration: SimulationConfiguration,
        distribution: DistributionStrategy,
        scheduler: SchedulingEngine,
        progress=None,
    ) -> SimulationRun:
        if not 2 <= configuration.replications <= 50000:
            raise ValueError("Monte Carlo requiere entre 2 y 50000 réplicas.")
        started = perf_counter()
        activities = configuration.activities
        deterministic = scheduler.analyze(
            activities, deterministic_durations(activities, configuration.distribution)
        )
        totals = np.empty(configuration.replications, dtype=float)
        counts = dict.fromkeys((a.id for a in activities), 0)
        first = None
        if progress is not None:
            progress(0, configuration.replications)
        for index in range(configuration.replications):
            durations = {
                a.id: distribution.sample(a.optimistic, a.most_likely, a.pessimistic)
                for a in activities
            }
            schedule = scheduler.analyze(activities, durations)
            totals[index] = schedule.total_duration
            if progress is not None and (
                (index + 1) % 500 == 0 or index + 1 == configuration.replications
            ):
                progress(index + 1, configuration.replications)
            for activity_id in schedule.critical_activity_ids:
                counts[activity_id] += 1
            if index == 0:
                delay = max(0.0, schedule.total_duration - configuration.deadline)
                first = ReplicationResult(
                    0,
                    configuration.seed,
                    configuration.distribution,
                    schedule,
                    configuration.deadline,
                    schedule.total_duration <= configuration.deadline,
                    delay,
                    delay * configuration.daily_penalty,
                )
        if first is None:
            raise ArithmeticError("La ejecución no generó ninguna réplica.")
        successes = int(np.count_nonzero(totals <= configuration.deadline))
        probability = successes / configuration.replications
        statistics = describe_durations(totals)
        bin_counts, edges = np.histogram(totals, bins=min(30, max(1, int(np.sqrt(len(totals))))))
        # NumPy amplía el rango automáticamente en muestras constantes.
        if edges[0] < 0:
            edges = np.linspace(0, max(0.5, float(totals.max()) + 0.5), len(edges))
            bin_counts, edges = np.histogram(totals, bins=edges)
        summary = MonteCarloResult(
            configuration.replications,
            configuration.seed,
            configuration.distribution,
            **statistics,
            compliance_probability=probability,
            noncompliance_probability=1 - probability,
            expected_penalty=expected_penalty(
                totals, configuration.deadline, configuration.daily_penalty
            ),
            histogram=tuple(
                HistogramBin(float(edges[i]), float(edges[i + 1]), int(count))
                for i, count in enumerate(bin_counts)
            ),
            criticality_index={
                key: value / configuration.replications for key, value in counts.items()
            },
            deterministic_critical_path=deterministic.representative_critical_path,
            deterministic_critical_activity_ids=deterministic.critical_activity_ids,
        )
        ordered = np.sort(totals)
        locations = sorted(
            set(float(v) for v in np.quantile(ordered, np.linspace(0, 1, 101)))
            | {float(configuration.deadline)}
        )
        cdf = tuple(
            {
                "duration": x,
                "probability": float(np.searchsorted(ordered, x, side="right") / len(ordered)),
            }
            for x in locations
        )
        percentiles = {f"p{p:02d}": float(np.percentile(ordered, p)) for p in (5, 50, 90, 95)}
        return SimulationRun(
            summary,
            deterministic,
            first,
            cdf,
            percentiles,
            wilson_interval(successes, len(totals)),
            perf_counter() - started,
            "constructsim-v2/lcg32-v1",
            distribution.generator.get_state(),
        )
