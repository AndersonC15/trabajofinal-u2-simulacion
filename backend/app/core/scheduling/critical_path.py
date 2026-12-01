"""Enumeración acotada de rutas críticas; Monte Carlo cuenta nodos sin enumerarlas."""

from collections.abc import Sequence

from app.core.scheduling.activity_graph import build_activity_graph
from app.core.scheduling.topological_sort import topological_sort
from app.models.activity import Activity
from app.models.simulation_result import ScheduleResult


def find_critical_paths(
    activities: Sequence[Activity], schedule: ScheduleResult, max_paths: int = 1000
) -> tuple[tuple[str, ...], ...]:
    if max_paths < 1:
        raise ValueError("La cota de rutas debe ser positiva.")
    graph = build_activity_graph(activities)
    order = topological_sort(graph)
    results = {item.id: item for item in schedule.activities}
    if results.keys() != graph.keys():
        raise ValueError("El cronograma no corresponde a las actividades.")
    critical = set(schedule.critical_activity_ids)
    tolerance = max(1e-9, schedule.total_duration * 1e-12)
    successors: dict[str, list[str]] = {node: [] for node in critical}
    has_parent: set[str] = set()
    for node in order:
        if node not in critical:
            continue
        for parent in graph[node]:
            if parent in critical and abs(results[parent].end - results[node].start) <= tolerance:
                successors[parent].append(node)
                has_parent.add(node)
    paths: list[tuple[str, ...]] = []

    def visit(path: tuple[str, ...]) -> None:
        node = path[-1]
        if not successors[node]:
            if abs(results[node].end - schedule.total_duration) <= tolerance:
                if len(paths) >= max_paths:
                    raise ValueError("La red supera la cota de rutas críticas enumerables.")
                paths.append(path)
            return
        for successor in successors[node]:
            visit((*path, successor))

    for node in order:
        if node in critical and node not in has_parent:
            visit((node,))
    return tuple(paths)
