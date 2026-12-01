"""Strategy Triangular; las constantes no consumen uniformes."""

from app.core.distributions.distribution_strategy import DistributionStrategy
from app.core.distributions.inverse_transform import inverse_triangular, validate_parameters


class TriangularStrategy(DistributionStrategy):
    def sample(self, optimistic: float, most_likely: float, pessimistic: float) -> float:
        validate_parameters(optimistic, most_likely, pessimistic)
        if optimistic == pessimistic:
            return optimistic
        return inverse_triangular(self.generator.random(), optimistic, most_likely, pessimistic)
