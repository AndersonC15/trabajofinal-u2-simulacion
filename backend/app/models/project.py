"""Proyecto y red de actividades sin dependencia de la API."""

from dataclasses import dataclass

from app.models.activity import Activity
from app.models.contract import Contract


@dataclass(frozen=True, slots=True)
class Project:
    id: str
    name: str
    activities: tuple[Activity, ...]
    contract: Contract
    is_demo: bool
