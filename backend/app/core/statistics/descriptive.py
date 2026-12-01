"""Estadística descriptiva sin redondear los datos internos."""

import sys
from collections.abc import Sequence

import numpy as np


def sample_variance(durations: Sequence[float]) -> float:
    values = np.asarray(durations, dtype=float)
    if len(values) < 2 or not np.isfinite(values).all():
        raise ValueError("Se requieren al menos dos duraciones finitas.")
    if np.all(values == values[0]):
        return 0.0
    variance = float(values.var(ddof=1))
    if not np.isfinite(variance) or (variance < sys.float_info.min and np.any(values != values[0])):
        raise ValueError(
            "La escala de las duraciones no permite representar la varianza con precisión. "
            "Usa duraciones en días de una escala mayor."
        )
    return variance


def describe_durations(durations: Sequence[float]) -> dict[str, float]:
    values = np.asarray(durations, dtype=float)
    if len(values) < 2 or not np.isfinite(values).all():
        raise ValueError("Se requieren al menos dos duraciones finitas.")
    variance = sample_variance(values)
    minimum, maximum = float(values.min()), float(values.max())
    return {
        "mean_duration": minimum if minimum == maximum else float(values.mean()),
        "sample_variance": variance,
        "standard_deviation": float(np.sqrt(variance)),
        "min_duration": minimum,
        "max_duration": maximum,
    }
