"""Pruebas del LCG y las distribuciones, aisladas del event loop."""

from fastapi import APIRouter, Request

from app.schemas.simulation_request import DistributionValidationRequest, LcgValidationRequest
from app.schemas.simulation_response import ValidationResponse

router = APIRouter(prefix="/validation", tags=["validation"])


@router.post("/lcg", response_model=ValidationResponse)
async def validate_lcg(payload: LcgValidationRequest, request: Request):
    return await request.app.state.jobs.calculate("validation", payload.model_dump())


@router.post("/distributions", response_model=ValidationResponse)
async def validate_distributions(payload: DistributionValidationRequest, request: Request):
    return await request.app.state.jobs.calculate("validation", payload.model_dump())
