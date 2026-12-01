"""Rachas sobre/bajo la mediana; se omiten los empates con la mediana."""

import math
from collections.abc import Sequence
from statistics import median

from scipy.stats import norm

from app.core.validation.common import not_applicable, validate_sample
from app.models.simulation_result import StatisticalTestResult


def _choose(n: int, k: int) -> int:
    return math.comb(n, k) if 0 <= k <= n else 0


def runs_test(values: Sequence[float], significance: float) -> StatisticalTestResult:
    sample = validate_sample(values, significance)
    center = median(sample)
    signs = [v > center for v in sample if v != center]
    n1, n2 = sum(signs), len(signs) - sum(signs)
    if not n1 or not n2:
        return not_applicable("No hay dos grupos respecto de la mediana; rachas no es aplicable.")
    n = n1 + n2
    runs = 1 + sum(signs[i] != signs[i - 1] for i in range(1, n))
    mean = 1 + 2 * n1 * n2 / n
    variance = 2 * n1 * n2 * (2 * n1 * n2 - n) / (n * n * (n - 1))
    if variance <= 0:
        return not_applicable("La varianza de rachas es nula.")
    statistic = abs(runs - mean) / math.sqrt(variance)
    if n <= 50:
        denominator = _choose(n, n1)
        p_value = 0.0
        for r in range(2, n + 1):
            k = r // 2
            ways = (
                2 * _choose(n1 - 1, k - 1) * _choose(n2 - 1, k - 1)
                if r % 2 == 0
                else _choose(n1 - 1, k) * _choose(n2 - 1, k - 1)
                + _choose(n1 - 1, k - 1) * _choose(n2 - 1, k)
            )
            if abs(r - mean) >= abs(runs - mean) - 1e-12:
                p_value += ways / denominator
        p_value = min(1.0, p_value)
        method = "exacta condicional bilateral"
    else:
        corrected = max(0.0, abs(runs - mean) - 0.5) / math.sqrt(variance)
        p_value = float(2 * norm.sf(corrected))
        method = "normal con corrección de continuidad"
    return StatisticalTestResult(
        statistic,
        p_value,
        p_value < significance,
        "computed",
        f"{runs} rachas; n+={n1}, n-={n2}; {method}; empates omitidos.",
    )
