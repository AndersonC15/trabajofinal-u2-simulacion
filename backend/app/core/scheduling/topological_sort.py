"""Ordenamiento de Kahn estable; rechaza ciclos explícitamente."""

import heapq
from collections.abc import Mapping, Sequence


def topological_sort(graph: Mapping[str, Sequence[str]]) -> tuple[str, ...]:
    degrees = {node: len(predecessors) for node, predecessors in graph.items()}
    successors: dict[str, list[str]] = {node: [] for node in graph}
    for node, predecessors in graph.items():
        for predecessor in predecessors:
            if predecessor not in graph:
                raise ValueError("Predecesora inexistente.")
            successors[predecessor].append(node)
    ready = [node for node, degree in degrees.items() if degree == 0]
    heapq.heapify(ready)
    result = []
    while ready:
        node = heapq.heappop(ready)
        result.append(node)
        for successor in successors[node]:
            degrees[successor] -= 1
            if degrees[successor] == 0:
                heapq.heappush(ready, successor)
    if len(result) != len(graph):
        raise ValueError("La red contiene un ciclo de precedencias.")
    return tuple(result)
