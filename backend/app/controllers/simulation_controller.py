"""Cálculos aislados en procesos; controladores sin fórmulas matemáticas."""

from fastapi import APIRouter, HTTPException, Request

from app.schemas.job_schema import JobResponse
from app.schemas.simulation_request import MonteCarloRequest, ReplayRequest, SingleSimulationRequest
from app.schemas.simulation_response import MonteCarloResponse, ReplicationResponse
from app.services.job_manager import SimulationJob

router = APIRouter(prefix="/simulations", tags=["simulations"])


def serialize_job(job: SimulationJob) -> JobResponse:
    return JobResponse(
        id=job.id,
        status=job.status,
        completed=job.completed,
        total=job.total,
        result=job.result,
        error=job.error,
    )


@router.post("/single", response_model=ReplicationResponse)
async def run_single(payload: SingleSimulationRequest, request: Request):
    return await request.app.state.jobs.calculate("single", payload.model_dump())


@router.post("/replay", response_model=ReplicationResponse)
async def replay(payload: ReplayRequest, request: Request):
    return await request.app.state.jobs.calculate("replay", payload.model_dump())


@router.post("/monte-carlo", response_model=MonteCarloResponse)
async def run_monte_carlo(payload: MonteCarloRequest, request: Request):
    return await request.app.state.jobs.calculate("summary", payload.model_dump())


@router.post("/jobs", response_model=JobResponse, status_code=202)
async def create_job(payload: MonteCarloRequest, request: Request):
    return serialize_job(request.app.state.jobs.submit("monte_carlo", payload.model_dump()))


@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(job_id: str, request: Request):
    try:
        return serialize_job(request.app.state.jobs.get(job_id))
    except KeyError:
        raise HTTPException(404, "Cálculo no encontrado.") from None


@router.delete("/jobs/{job_id}", response_model=JobResponse)
async def cancel_job(job_id: str, request: Request):
    try:
        request.app.state.jobs.get(job_id)
        return serialize_job(request.app.state.jobs.cancel(job_id))
    except KeyError:
        raise HTTPException(404, "Cálculo no encontrado.") from None
