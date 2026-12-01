"""Contrato de Yandri: un generador por ejecución, nunca un Singleton."""

from abc import ABC, abstractmethod


class RandomGenerator(ABC):
    @abstractmethod
    def random(self) -> float:
        """Consume un valor uniforme en [0, 1) y conserva el estado siguiente."""
        raise NotImplementedError

    @abstractmethod
    def get_state(self) -> int:
        """Estado necesario para reproducir una ejecución, junto con su configuración."""
        raise NotImplementedError
