"""Lectura del proyecto predeterminado, sin lógica matemática."""

from dataclasses import asdict
from typing import Annotated

from fastapi import APIRouter, Depends

from app.controllers.dependencies import get_project_service
from app.schemas.project_schema import ProjectSchema
from app.services.project_service import ProjectService

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("/default", response_model=ProjectSchema)
def get_default(service: Annotated[ProjectService, Depends(get_project_service)]) -> ProjectSchema:
    project = service.get_default()
    return ProjectSchema(
        id=project.id,
        name=project.name,
        description="Datos académicos sintéticos; Pedro debe validar la red definitiva.",
        is_demo=project.is_demo,
        deadline=project.contract.deadline,
        daily_penalty=project.contract.daily_penalty,
        activities=[asdict(activity) for activity in project.activities],
    )
