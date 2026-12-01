"""LCG de 32 bits: estado privado y reproducible, versión lcg32-v1."""

from app.core.random.random_generator import RandomGenerator


class LCG(RandomGenerator):
    MODULUS = 2**32
    MULTIPLIER = 1664525
    INCREMENT = 1013904223
    VERSION = "lcg32-v1"

    def __init__(self, seed: int):
        if isinstance(seed, bool) or not isinstance(seed, int) or not 0 <= seed < self.MODULUS:
            raise ValueError("La semilla debe ser un entero entre 0 y 2**32 - 1.")
        self._state = seed

    def get_state(self) -> int:
        return self._state

    def random(self) -> float:
        self._state = (self.MULTIPLIER * self._state + self.INCREMENT) % self.MODULUS
        return self._state / self.MODULUS
