"""Estados reales de cálculo; progreso reportado por el proceso matemático."""

from typing import Literal

from pydantic import Field

from app.schemas.activity_schema import StrictSchema
from app.schemas.simulation_response import RunResponse


class JobResponse(StrictSchema):
    id: str
    status: Literal["queued", "running", "completed", "failed", "cancelled"]
    completed: int = Field(ge=0)
    total: int = Field(ge=0)
    result: RunResponse | None
    error: str | None
