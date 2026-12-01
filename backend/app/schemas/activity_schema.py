"""Fuente de verdad HTTP: días finitos, no negativos y triples ordenados."""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.core.scheduling.activity_graph import build_activity_graph
from app.core.scheduling.topological_sort import topological_sort
from app.models.activity import Activity

Identifier = Annotated[str, Field(pattern=r"^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$")]
NonNegative = Annotated[float, Field(strict=True, ge=0, le=1_000_000, allow_inf_nan=False)]
Positive = Annotated[float, Field(strict=True, gt=0, le=1_000_000, allow_inf_nan=False)]
Probability = Annotated[float, Field(strict=True, ge=0, le=1, allow_inf_nan=False)]
Seed = Annotated[int, Field(strict=True, ge=0, le=2**32 - 1)]


class StrictSchema(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, allow_inf_nan=False)


class ActivitySchema(StrictSchema):
    id: Identifier
    name: Annotated[str, Field(strict=True, min_length=1, max_length=120)]
    optimistic: NonNegative
    most_likely: NonNegative
    pessimistic: NonNegative
    predecessors: Annotated[list[Identifier], Field(max_length=20)]
    visual_key: Annotated[str, Field(pattern=r"^[a-z][a-z0-9_]{0,63}$")]

    @model_validator(mode="after")
    def validate_times_and_dependencies(self):
        if not self.optimistic <= self.most_likely <= self.pessimistic:
            raise ValueError("Se requiere optimistic <= most_likely <= pessimistic.")
        if self.id in self.predecessors:
            raise ValueError("Una actividad no puede depender de sí misma.")
        if len(set(self.predecessors)) != len(self.predecessors):
            raise ValueError("Las predecesoras no deben repetirse.")
        return self


def validate_activity_network(activities: list[ActivitySchema]) -> None:
    """Valida referencias y aciclicidad mediante el núcleo de planificación."""
    ids = {activity.id for activity in activities}
    if len(ids) != len(activities):
        raise ValueError("Los identificadores de actividades deben ser únicos.")
    if any(set(activity.predecessors) - ids for activity in activities):
        raise ValueError("Todas las predecesoras deben existir en el proyecto.")
    topological_sort(build_activity_graph(to_activities(activities)))


Activities = Annotated[list[ActivitySchema], Field(min_length=1, max_length=20)]


def to_activities(activities: list[ActivitySchema]) -> tuple[Activity, ...]:
    return tuple(
        Activity(**{**activity.model_dump(), "predecessors": tuple(activity.predecessors)})
        for activity in activities
    )
