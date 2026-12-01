"""Simple Factory; no es el patrón GoF Factory Method."""

from app.core.distributions.beta_pert_strategy import BetaPertStrategy
from app.core.distributions.distribution_strategy import DistributionStrategy
from app.core.distributions.triangular_strategy import TriangularStrategy
from app.core.random.random_generator import RandomGenerator
from app.models.simulation_result import DistributionName


class DistributionFactory:
    @staticmethod
    def create(name: DistributionName, generator: RandomGenerator) -> DistributionStrategy:
        strategies: dict[str, type[DistributionStrategy]] = {
            "triangular": TriangularStrategy,
            "beta_pert": BetaPertStrategy,
        }
        if name not in strategies:
            raise ValueError("Distribución no admitida.")
        return strategies[name](generator)
