"""Caso de uso de lectura del proyecto de ejemplo."""

from app.models.project import Project
from app.repositories.project_repository import ProjectRepository


class ProjectService:
    def __init__(self, repository: ProjectRepository):
        self._repository = repository

    def get_default(self) -> Project:
        return self._repository.get_default()
