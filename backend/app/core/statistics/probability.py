"""Probabilidad empírica e intervalo Wilson bilateral de 95%."""

import math
from collections.abc import Sequence


def compliance_probability(durations: Sequence[float], deadline: float) -> float:
    if not len(durations) or not math.isfinite(deadline):
        raise ValueError("Se requieren duraciones y un plazo finito.")
    return sum(d <= deadline for d in durations) / len(durations)


def wilson_interval(successes: int, samples: int) -> tuple[float, float]:
    if samples < 1 or not 0 <= successes <= samples:
        raise ValueError("Conteos inválidos.")
    z = 1.959963984540054
    p, n = successes / samples, samples
    center = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return max(0.0, center - half), min(1.0, center + half)
