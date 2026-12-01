"""Configuración compartida para la red académica ilustrativa."""

from typing import Annotated

from pydantic import Field, model_validator

from app.schemas.activity_schema import (
    Activities,
    Identifier,
    NonNegative,
    Positive,
    StrictSchema,
    validate_activity_network,
)


class ProjectSchema(StrictSchema):
    id: Identifier
    name: Annotated[str, Field(min_length=1, max_length=120)]
    description: Annotated[str, Field(min_length=1, max_length=1000)]
    is_demo: bool
    deadline: Positive
    daily_penalty: NonNegative
    activities: Activities

    @model_validator(mode="after")
    def validate_network(self):
        validate_activity_network(self.activities)
        return self
