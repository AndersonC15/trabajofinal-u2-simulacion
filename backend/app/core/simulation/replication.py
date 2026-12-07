"""Réplica reproducible con estado continuo; replay consume el flujo original."""

from app.core.distributions.distribution_strategy import DistributionStrategy
from app.core.scheduling.pert import SchedulingEngine
from app.models.simulation_result import ReplicationResult, SimulationConfiguration


def run_replication(
    configuration: SimulationConfiguration,
    distribution: DistributionStrategy,
    scheduler: SchedulingEngine,
    index: int = 0,
) -> ReplicationResult:
    if not 0 <= index < configuration.replications:
        raise ValueError("El índice de réplica no pertenece a esta ejecución.")
    durations = {}
    for _ in range(index + 1):
        durations = {
            a.id: distribution.sample(a.optimistic, a.most_likely, a.pessimistic)
            for a in configuration.activities
        }
    schedule = scheduler.analyze(configuration.activities, durations)
    delay = max(0.0, schedule.total_duration - configuration.deadline)
    return ReplicationResult(
        index,
        configuration.seed,
        configuration.distribution,
        schedule,
        configuration.deadline,
        schedule.total_duration <= configuration.deadline,
        delay,
        delay * configuration.daily_penalty,
    )
