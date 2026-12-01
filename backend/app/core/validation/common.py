"""Validaciones y salidas comunes de las pruebas estadísticas."""

import math
from collections.abc import Sequence

from app.models.simulation_result import StatisticalTestResult


def validate_sample(values: Sequence[float], significance: float) -> list[float]:
    if len(values) < 2 or not 0 < significance < 1 or not all(math.isfinite(v) for v in values):
        raise ValueError("La muestra y la significancia no son válidas.")
    return list(values)


def not_applicable(message: str) -> StatisticalTestResult:
    return StatisticalTestResult(None, None, None, "not_applicable", message)
