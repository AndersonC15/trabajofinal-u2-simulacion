"""Pearson: conteos propios y cola chi-cuadrado de SciPy como auxiliar."""

from collections.abc import Sequence

from scipy.stats import chi2

from app.core.validation.common import validate_sample
from app.models.simulation_result import StatisticalTestResult


def chi_square(values: Sequence[float], significance: float) -> StatisticalTestResult:
    sample = validate_sample(values, significance)
    if len(sample) < 10 or any(v < 0 or v > 1 for v in sample):
        raise ValueError("Chi-cuadrado requiere al menos 10 valores en [0,1].")
    bins = min(10, len(sample) // 5)
    counts = [0] * bins
    for value in sample:
        counts[min(bins - 1, int(value * bins))] += 1
    expected = len(sample) / bins
    statistic = sum((count - expected) ** 2 / expected for count in counts)
    p_value = float(chi2.sf(statistic, bins - 1))
    return StatisticalTestResult(
        statistic,
        p_value,
        p_value < significance,
        "computed",
        f"{bins} intervalos equiprobables; frecuencia esperada {expected:g}; gl={bins - 1}.",
    )
