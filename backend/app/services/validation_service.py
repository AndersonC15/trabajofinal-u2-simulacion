"""Pruebas del LCG y ajuste por transformación integral de probabilidad (PIT)."""

from dataclasses import asdict

from scipy.special import betainc

from app.core.distributions.acceptance_rejection import beta_parameters
from app.core.distributions.distribution_factory import DistributionFactory
from app.core.distributions.inverse_transform import triangular_cdf
from app.core.random.lcg import LCG
from app.core.statistics.descriptive import describe_durations
from app.core.validation.chi_square import chi_square
from app.core.validation.common import not_applicable
from app.core.validation.kolmogorov_smirnov import kolmogorov_smirnov
from app.core.validation.runs_test import runs_test


def validate_generator(
    seed: int,
    samples: int,
    significance: float,
    distribution: str | None = None,
    optimistic: float = 0,
    most_likely: float = 0.5,
    pessimistic: float = 1,
) -> dict:
    generator = LCG(seed)
    if distribution is None:
        values = [generator.random() for _ in range(samples)]
        pit = values
    else:
        strategy = DistributionFactory.create(distribution, generator)
        values = [strategy.sample(optimistic, most_likely, pessimistic) for _ in range(samples)]
        if optimistic == pessimistic:
            pit = None
        elif distribution == "beta_pert":
            alpha, beta, _, _ = beta_parameters(optimistic, most_likely, pessimistic)
            pit = [
                float(betainc(alpha, beta, (x - optimistic) / (pessimistic - optimistic)))
                for x in values
            ]
        else:
            pit = [triangular_cdf(x, optimistic, most_likely, pessimistic) for x in values]
    statistics = describe_durations(values)
    names = ("chi_square", "kolmogorov_smirnov", "runs")
    results = (
        [
            chi_square(pit, significance),
            kolmogorov_smirnov(pit, significance),
            runs_test(values, significance),
        ]
        if pit is not None
        else [
            not_applicable("Duración constante: no existe distribución continua para esta prueba.")
            for _ in names
        ]
    )
    return {
        "seed": seed,
        "samples": samples,
        "tests": [
            {"name": name, **asdict(result)} for name, result in zip(names, results, strict=True)
        ],
        "sample_mean": statistics["mean_duration"],
        "sample_variance": statistics["sample_variance"],
        "sample_min": statistics["min_duration"],
        "sample_max": statistics["max_duration"],
        "significance": significance,
        "distribution": distribution or "uniform",
        "note": (
            "No rechazar H0 no demuestra independencia ni aleatoriedad. "
            "Nivel por prueba; sin corrección múltiple."
        ),
    }
