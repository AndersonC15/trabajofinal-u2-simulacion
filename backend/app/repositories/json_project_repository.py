"""Adaptador JSON de solo lectura; la ruta nunca procede de una petición."""

import json
from pathlib import Path

from pydantic import ValidationError

from app.exceptions import ProjectDataError
from app.models.activity import Activity
from app.models.contract import Contract
from app.models.project import Project
from app.repositories.project_repository import ProjectRepository
from app.schemas.project_schema import ProjectSchema


class JsonProjectRepository(ProjectRepository):
    def __init__(self, path: Path):
        self._path = path

    def get_default(self) -> Project:
        try:
            data = ProjectSchema.model_validate(json.loads(self._path.read_text(encoding="utf-8")))
        except (OSError, ValueError, ValidationError) as error:
            raise ProjectDataError("La configuración predeterminada no está disponible.") from error
        return Project(
            id=data.id,
            name=data.name,
            activities=tuple(
                Activity(**{**activity.model_dump(), "predecessors": tuple(activity.predecessors)})
                for activity in data.activities
            ),
            contract=Contract(deadline=data.deadline, daily_penalty=data.daily_penalty),
            is_demo=data.is_demo,
        )
