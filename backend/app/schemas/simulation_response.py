"""Contratos futuros, sin generar resultados de cálculo ficticios."""

import math
from dataclasses import asdict
from typing import Annotated, Literal

from pydantic import Field, model_validator

from app.models.simulation_result import DistributionName, ReplicationResult
from app.schemas.activity_schema import (
    Identifier,
    NonNegative,
    Probability,
    Seed,
    StrictSchema,
)

ResultNumber = Annotated[float, Field(strict=True, ge=0, allow_inf_nan=False)]


class ActivityResultSchema(StrictSchema):
    id: Identifier
    name: Annotated[str, Field(min_length=1, max_length=120)]
    visual_key: Annotated[str, Field(pattern=r"^[a-z][a-z0-9_]{0,63}$")]
    duration: ResultNumber
    start: ResultNumber
    end: ResultNumber
    slack: ResultNumber
    critical: bool

    @model_validator(mode="after")
    def validate_interval(self):
        if self.end < self.start or not math.isclose(
            self.end - self.start, self.duration, rel_tol=1e-9, abs_tol=1e-9
        ):
            raise ValueError("El intervalo debe cumplir end - start = duration.")
        if self.critical != math.isclose(self.slack, 0, abs_tol=1e-9):
            raise ValueError("critical debe coincidir con la holgura nula.")
        return self


class ScheduleResponse(StrictSchema):
    total_duration: ResultNumber
    activities: Annotated[list[ActivityResultSchema], Field(min_length=1, max_length=20)]
    critical_activity_ids: list[Identifier]
    representative_critical_path: list[Identifier]

    @model_validator(mode="after")
    def validate_schedule(self):
        ids = {item.id for item in self.activities}
        critical = {item.id for item in self.activities if item.critical}
        if len(ids) != len(self.activities):
            raise ValueError("Los identificadores de resultados deben ser únicos.")
        if set(self.critical_activity_ids) != critical:
            raise ValueError("Deben incluirse todas las actividades críticas.")
        if len(set(self.critical_activity_ids)) != len(self.critical_activity_ids):
            raise ValueError("Los identificadores críticos no deben repetirse.")
        if len(set(self.representative_critical_path)) != len(self.representative_critical_path):
            raise ValueError("La ruta representativa no debe repetir actividades.")
        if not set(self.representative_critical_path) <= critical:
            raise ValueError("La ruta representativa debe contener actividades críticas.")
        if not math.isclose(
            max(item.end for item in self.activities), self.total_duration, abs_tol=1e-9
        ):
            raise ValueError("La duración total debe coincidir con el último fin.")
        return self


class ReplicationResponse(ScheduleResponse):
    replication_index: Annotated[int, Field(strict=True, ge=0)]
    seed: Seed
    distribution: DistributionName
    deadline: NonNegative
    compliant: bool
    delay_days: ResultNumber
    penalty: ResultNumber
    is_demo: bool

    @model_validator(mode="after")
    def validate_contract_outcome(self):
        delay = max(0, self.total_duration - self.deadline)
        if self.compliant != (self.total_duration <= self.deadline) or not math.isclose(
            self.delay_days, delay, rel_tol=1e-9, abs_tol=1e-9
        ):
            raise ValueError("El cumplimiento y el retraso deben coincidir con el plazo.")
        return self

    @classmethod
    def from_domain(cls, result: ReplicationResult):
        data = asdict(result)
        schedule = data.pop("schedule")
        return cls.model_validate({**data, **schedule})


class HistogramBin(StrictSchema):
    lower: ResultNumber
    upper: ResultNumber
    count: Annotated[int, Field(strict=True, ge=0)]

    @model_validator(mode="after")
    def validate_bounds(self):
        if self.upper <= self.lower:
            raise ValueError("El límite superior debe ser mayor al inferior.")
        return self


class MonteCarloResponse(StrictSchema):
    replications: Annotated[int, Field(strict=True, ge=2, le=50000)]
    seed: Seed
    distribution: DistributionName
    mean_duration: ResultNumber
    sample_variance: ResultNumber
    standard_deviation: ResultNumber
    min_duration: ResultNumber
    max_duration: ResultNumber
    compliance_probability: Probability
    noncompliance_probability: Probability
    expected_penalty: ResultNumber
    histogram: Annotated[list[HistogramBin], Field(min_length=1, max_length=200)]
    criticality_index: dict[Identifier, Probability]
    deterministic_critical_path: list[Identifier]
    deterministic_critical_activity_ids: list[Identifier]
    is_demo: bool

    @model_validator(mode="after")
    def validate_summary(self):
        if not math.isclose(
            self.compliance_probability + self.noncompliance_probability, 1, abs_tol=1e-9
        ):
            raise ValueError("Las probabilidades deben sumar uno.")
        if not self.min_duration <= self.mean_duration <= self.max_duration:
            raise ValueError("La media debe estar entre mínimo y máximo.")
        if sum(item.count for item in self.histogram) != self.replications:
            raise ValueError("El histograma debe contabilizar todas las réplicas.")
        return self


class StatisticalTestResult(StrictSchema):
    name: Literal["chi_square", "kolmogorov_smirnov", "runs"]
    statistic: ResultNumber | None
    p_value: Probability | None
    rejected: bool | None
    status: Literal["computed", "not_applicable"]
    details: str


class ValidationResponse(StrictSchema):
    seed: Seed
    samples: Annotated[int, Field(strict=True, ge=20, le=50000)]
    tests: Annotated[list[StatisticalTestResult], Field(min_length=1, max_length=3)]
    sample_mean: ResultNumber
    sample_variance: ResultNumber
    sample_min: ResultNumber
    sample_max: ResultNumber
    significance: Probability
    distribution: str
    note: str


class CdfPoint(StrictSchema):
    duration: ResultNumber
    probability: Probability


class RunResponse(StrictSchema):
    summary: MonteCarloResponse
    deterministic: ScheduleResponse
    replication: ReplicationResponse
    cdf: list[CdfPoint]
    percentiles: dict[str, ResultNumber]
    confidence_interval: tuple[Probability, Probability]
    elapsed_seconds: ResultNumber
    algorithm_version: str
    rng_final_state: Seed

    @classmethod
    def from_domain(cls, result):
        data = asdict(result)
        data["replication"] = ReplicationResponse.from_domain(result.replication).model_dump()
        return cls.model_validate(data)
