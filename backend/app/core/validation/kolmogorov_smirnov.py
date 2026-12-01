"""D+/D- de una muestra; p-valor auxiliar para CDF continua conocida."""

from collections.abc import Sequence

from scipy.stats import kstwo

from app.core.validation.common import validate_sample
from app.models.simulation_result import StatisticalTestResult


def kolmogorov_smirnov(values: Sequence[float], significance: float) -> StatisticalTestResult:
    sample = sorted(validate_sample(values, significance))
    if any(v < 0 or v > 1 for v in sample):
        raise ValueError("Se requieren uniformes o valores PIT en [0,1].")
    n = len(sample)
    statistic = max(max((i + 1) / n - value, value - i / n) for i, value in enumerate(sample))
    p_value = float(kstwo.sf(statistic, n))
    return StatisticalTestResult(
        statistic,
        p_value,
        p_value < significance,
        "computed",
        "KS bilateral; parámetros teóricos conocidos, sin estimarlos de la muestra.",
    )
