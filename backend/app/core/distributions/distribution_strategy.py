"""Strategy: el consumidor depende de este contrato y del generador inyectado."""

from abc import ABC, abstractmethod

from app.core.random.random_generator import RandomGenerator


class DistributionStrategy(ABC):
    def __init__(self, generator: RandomGenerator):
        self.generator = generator

    @abstractmethod
    def sample(self, optimistic: float, most_likely: float, pessimistic: float) -> float:
        """Entrega una duración en días; a=m=b debe tratarse como una constante."""
        raise NotImplementedError
