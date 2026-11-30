"""Precedencias fin-inicio y validación estructural independiente de HTTP."""

from collections.abc import Sequence

from app.models.activity import Activity


def build_activity_graph(activities: Sequence[Activity]) -> dict[str, tuple[str, ...]]:
    if not activities:
        raise ValueError("El proyecto requiere al menos una actividad.")
    graph = {a.id: tuple(a.predecessors) for a in activities}
    if len(graph) != len(activities):
        raise ValueError("Los identificadores deben ser únicos.")
    for node, predecessors in graph.items():
        if node in predecessors or len(set(predecessors)) != len(predecessors):
            raise ValueError("Autodependencia o predecesoras repetidas.")
        if set(predecessors) - graph.keys():
            raise ValueError("Todas las predecesoras deben existir.")
    return graph
