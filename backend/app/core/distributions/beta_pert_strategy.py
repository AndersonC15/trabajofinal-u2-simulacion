"""Strategy Beta-PERT clásica, lambda=4, sin muestreadores de librerías."""

from app.core.distributions.acceptance_rejection import sample_beta_pert
from app.core.distributions.distribution_strategy import DistributionStrategy


class BetaPertStrategy(DistributionStrategy):
    def sample(self, optimistic: float, most_likely: float, pessimistic: float) -> float:
        return sample_beta_pert(self.generator, optimistic, most_likely, pessimistic)
