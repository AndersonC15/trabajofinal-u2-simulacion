"""Composición e inyección de dependencias, fuera del núcleo matemático."""

from pathlib import Path

from app.core.scheduling.pert import PertEngine
from app.repositories.json_project_repository import JsonProjectRepository
from app.services.project_service import ProjectService
from app.services.simulation_facade import SimulationFacade


def get_project_service() -> ProjectService:
    example = Path(__file__).resolve().parents[3] / "data" / "project.example.json"
    return ProjectService(JsonProjectRepository(example))


def get_simulation_facade() -> SimulationFacade:
    return SimulationFacade(PertEngine())
