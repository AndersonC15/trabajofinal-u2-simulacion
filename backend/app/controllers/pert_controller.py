"""Endpoint preparado; el cálculo PERT pertenece a Pedro."""

from dataclasses import asdict
from typing import Annotated

from fastapi import APIRouter, Depends

from app.controllers.dependencies import get_simulation_facade
from app.schemas.activity_schema import to_activities
from app.schemas.simulation_request import PertRequest
from app.schemas.simulation_response import ScheduleResponse
from app.services.simulation_facade import SimulationFacade

router = APIRouter(prefix="/pert", tags=["pert"])


@router.post("/analyze", response_model=ScheduleResponse)
def analyze_pert(
    request: PertRequest, facade: Annotated[SimulationFacade, Depends(get_simulation_facade)]
):
    return ScheduleResponse.model_validate(
        asdict(facade.analyze(to_activities(request.activities), request.distribution))
    )
