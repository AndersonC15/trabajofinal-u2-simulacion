"""Errores públicos sin información interna de la aplicación."""

from pydantic import Field

from app.schemas.activity_schema import StrictSchema


class ErrorDetail(StrictSchema):
    code: str = Field(min_length=1)
    message: str = Field(min_length=1)


class ErrorResponse(StrictSchema):
    error: ErrorDetail
