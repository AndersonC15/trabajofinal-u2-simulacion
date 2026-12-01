"""Multa media en USD, por días simulados de atraso sin redondeo prematuro."""

from collections.abc import Sequence


def expected_penalty(durations: Sequence[float], deadline: float, daily_penalty: float) -> float:
    if not len(durations) or daily_penalty < 0:
        raise ValueError("Parámetros de multa inválidos.")
    return sum(max(0.0, duration - deadline) * daily_penalty for duration in durations) / len(
        durations
    )
