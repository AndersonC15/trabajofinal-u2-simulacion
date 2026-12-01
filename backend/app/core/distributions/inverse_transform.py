"""Transformada inversa Triangular por tramos, incluidos extremos y constantes."""

import math
import sys


def validate_parameters(a: float, m: float, b: float) -> None:
    if not all(math.isfinite(x) for x in (a, m, b)) or not 0 <= a <= m <= b:
        raise ValueError("Se requiere 0 <= optimista <= probable <= pesimista, finitos.")


def inverse_triangular(uniform: float, optimistic: float, mode: float, pessimistic: float) -> float:
    a, m, b = optimistic, mode, pessimistic
    validate_parameters(a, m, b)
    if not math.isfinite(uniform) or not 0 <= uniform <= 1:
        raise ValueError("El uniforme debe pertenecer a [0,1].")
    if a == b:
        return a
    if uniform <= (m - a) / (b - a):
        return a + _root_product(uniform, b - a, m - a)
    return b - _root_product(1 - uniform, b - a, b - m)


def _root_product(probability: float, width: float, distance: float) -> float:
    product = probability * width * distance
    if sys.float_info.min <= product < math.inf:
        # Preserve the established stream's results at ordinary construction scales.
        return math.sqrt(product)
    # Taking square roots first avoids underflow/overflow of the intermediate product.
    return math.sqrt(probability) * math.sqrt(width) * math.sqrt(distance)


def triangular_cdf(value: float, optimistic: float, mode: float, pessimistic: float) -> float:
    a, m, b = optimistic, mode, pessimistic
    validate_parameters(a, m, b)
    if not math.isfinite(value):
        raise ValueError("El valor de la CDF debe ser finito.")
    if value < a:
        return 0.0
    if value >= b:
        return 1.0
    if value <= m and m > a:
        return ((value - a) / (b - a)) * ((value - a) / (m - a))
    return 1 - ((b - value) / (b - a)) * ((b - value) / (b - m))
