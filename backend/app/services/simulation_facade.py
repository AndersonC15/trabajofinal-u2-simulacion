"""Fachada: inyección por ejecución sin compartir el estado del generador."""

from collections.abc import Sequence

from app.core.distributions.distribution_factory import DistributionFactory
from app.core.random.lcg import LCG
from app.core.scheduling.pert import SchedulingEngine, deterministic_durations
from app.core.simulation.monte_carlo import AcademicMonteCarlo, SimulationRun
from app.core.simulation.replication import run_replication
from app.models.activity import Activity
from app.models.simulation_result import (
    DistributionName,
    MonteCarloResult,
    ReplicationResult,
    ScheduleResult,
    SimulationConfiguration,
)


class SimulationFacade:
    def __init__(self, scheduler: SchedulingEngine):
        self.scheduler = scheduler

    def analyze(
        self, activities: Sequence[Activity], distribution: DistributionName
    ) -> ScheduleResult:
        return self.scheduler.analyze(activities, deterministic_durations(activities, distribution))

    def single(self, configuration: SimulationConfiguration, index: int = 0) -> ReplicationResult:
        strategy = DistributionFactory.create(configuration.distribution, LCG(configuration.seed))
        return run_replication(configuration, strategy, self.scheduler, index)

    def execute(self, configuration: SimulationConfiguration, progress=None) -> SimulationRun:
        strategy = DistributionFactory.create(configuration.distribution, LCG(configuration.seed))
        return AcademicMonteCarlo().execute(configuration, strategy, self.scheduler, progress)

    def monte_carlo(self, configuration: SimulationConfiguration) -> MonteCarloResult:
        return self.execute(configuration).summary
