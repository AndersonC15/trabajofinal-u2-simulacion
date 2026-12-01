"""Solicitudes estrictas para PERT, Monte Carlo, replay y validación estadística."""

from typing import Annotated

from pydantic import Field, model_validator

from app.models.simulation_result import DistributionName, SimulationConfiguration
from app.schemas.activity_schema import (
    Activities,
    NonNegative,
    Positive,
    Seed,
    StrictSchema,
    to_activities,
    validate_activity_network,
)


class SimulationRequest(StrictSchema):
    seed: Seed
    distribution: DistributionName
    replications: Annotated[int, Field(strict=True, ge=1, le=50000)]
    deadline: Positive
    daily_penalty: NonNegative
    activities: Activities

    @model_validator(mode="after")
    def validate_network(self):
        validate_activity_network(self.activities)
        return self

    def to_configuration(self) -> SimulationConfiguration:
        return SimulationConfiguration(
            seed=self.seed,
            distribution=self.distribution,
            replications=self.replications,
            deadline=self.deadline,
            daily_penalty=self.daily_penalty,
            activities=to_activities(self.activities),
        )


class SingleSimulationRequest(SimulationRequest):
    replications: Annotated[int, Field(strict=True, ge=1, le=1)]


class MonteCarloRequest(SimulationRequest):
    replications: Annotated[int, Field(strict=True, ge=2, le=50000)]


class ReplayRequest(MonteCarloRequest):
    replication_index: Annotated[int, Field(strict=True, ge=0, le=49999)]

    @model_validator(mode="after")
    def validate_replication_index(self):
        if self.replication_index >= self.replications:
            raise ValueError("El índice no pertenece a esta ejecución.")
        return self


class PertRequest(StrictSchema):
    distribution: DistributionName
    activities: Activities

    @model_validator(mode="after")
    def validate_network(self):
        validate_activity_network(self.activities)
        return self


class LcgValidationRequest(StrictSchema):
    seed: Seed
    samples: Annotated[int, Field(strict=True, ge=20, le=50000)]
    significance: Annotated[float, Field(strict=True, gt=0, lt=1, allow_inf_nan=False)]


class DistributionValidationRequest(LcgValidationRequest):
    distribution: DistributionName
    optimistic: NonNegative
    most_likely: NonNegative
    pessimistic: NonNegative

    @model_validator(mode="after")
    def validate_times(self):
        if not self.optimistic <= self.most_likely <= self.pessimistic:
            raise ValueError("Se requiere optimistic <= most_likely <= pessimistic.")
        return self
