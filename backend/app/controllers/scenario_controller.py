"""Guardar/cargar escenarios exclusivamente en la carpeta local configurada."""

from fastapi import APIRouter, HTTPException, Request, Response

from app.schemas.scenario_schema import ScenarioInput, ScenarioResponse

router = APIRouter(prefix="/scenarios", tags=["scenarios"])


@router.get("", response_model=list[ScenarioResponse])
def list_scenarios(request: Request):
    return request.app.state.scenarios.list()


@router.post("", response_model=ScenarioResponse, status_code=201)
def save_scenario(payload: ScenarioInput, request: Request):
    return request.app.state.scenarios.save(payload)


@router.get("/{scenario_id}", response_model=ScenarioResponse)
def get_scenario(scenario_id: str, request: Request):
    try:
        return request.app.state.scenarios.get(scenario_id)
    except KeyError:
        raise HTTPException(404, "Escenario no encontrado.") from None


@router.delete("/{scenario_id}", status_code=204)
def delete_scenario(scenario_id: str, request: Request):
    try:
        request.app.state.scenarios.delete(scenario_id)
    except KeyError:
        raise HTTPException(404, "Escenario no encontrado.") from None
    return Response(status_code=204)
