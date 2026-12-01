"""Beta-PERT clásica por rechazo: propuesta U(0,1), envolvente analítica."""

import math
from functools import lru_cache

from app.core.distributions.inverse_transform import validate_parameters
from app.core.random.random_generator import RandomGenerator


@lru_cache(maxsize=128)
def beta_parameters(a: float, m: float, b: float) -> tuple[float, float, float, float]:
    validate_parameters(a, m, b)
    if a == b:
        raise ValueError("Una duración constante no tiene densidad Beta continua.")
    alpha, beta = 1 + 4 * (m - a) / (b - a), 1 + 4 * (b - m) / (b - a)
    log_normalizer = math.lgamma(alpha) + math.lgamma(beta) - math.lgamma(alpha + beta)
    peak = (alpha - 1) / (alpha + beta - 2)
    log_peak = beta_log_density(peak, alpha, beta, log_normalizer)
    return alpha, beta, log_normalizer, log_peak + 1e-12


def beta_log_density(y: float, alpha: float, beta: float, log_normalizer: float) -> float:
    if y <= 0:
        return -log_normalizer if alpha == 1 else -math.inf
    if y >= 1:
        return -log_normalizer if beta == 1 else -math.inf
    return (alpha - 1) * math.log(y) + (beta - 1) * math.log1p(-y) - log_normalizer


def sample_beta_pert(
    generator: RandomGenerator, optimistic: float, mode: float, pessimistic: float
) -> float:
    validate_parameters(optimistic, mode, pessimistic)
    if optimistic == pessimistic:
        return optimistic
    alpha, beta, log_normalizer, log_envelope = beta_parameters(optimistic, mode, pessimistic)
    for _ in range(10000):
        y, v = generator.random(), generator.random()
        log_density = beta_log_density(y, alpha, beta, log_normalizer)
        if math.isfinite(log_density) and (v == 0 or math.log(v) <= log_density - log_envelope):
            return optimistic + (pessimistic - optimistic) * y
    raise ArithmeticError("Beta-PERT excedió el límite de intentos de aceptación-rechazo.")
