"""Escenarios locales: entradas verificadas, sin resultados inventados almacenados."""

from typing import Annotated

from pydantic import Field

from app.schemas.activity_schema import StrictSchema
from app.schemas.simulation_request import MonteCarloRequest


class ScenarioInput(StrictSchema):
    name: Annotated[str, Field(min_length=1, max_length=120)]
    description: Annotated[str, Field(max_length=1000)] = ""
    configuration: MonteCarloRequest


class ScenarioResponse(ScenarioInput):
    id: str
    created_at: str
