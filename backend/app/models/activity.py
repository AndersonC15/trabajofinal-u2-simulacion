"""Entidad independiente de Pydantic, HTTP y motores gráficos."""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Activity:
    id: str
    name: str
    optimistic: float
    most_likely: float
    pessimistic: float
    predecessors: tuple[str, ...]
    visual_key: str
