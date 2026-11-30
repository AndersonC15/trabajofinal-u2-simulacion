"""PERT/CPM mediante programación dinámica; una sola implementación para lote y réplica."""

import math
from abc import ABC, abstractmethod
from collections.abc import Mapping, Sequence

from app.core.scheduling.activity_graph import build_activity_graph
from app.core.scheduling.topological_sort import topological_sort
from app.models.activity import Activity
from app.models.simulation_result import ActivityResult, ScheduleResult


class SchedulingEngine(ABC):
    @abstractmethod
    def analyze(
        self, activities: Sequence[Activity], durations: Mapping[str, float]
    ) -> ScheduleResult:
        raise NotImplementedError


class PreparedNetwork:
    def __init__(self, activities: Sequence[Activity]):
        self.activities = tuple(activities)
        graph = build_activity_graph(activities)
        self.ids = {activity.id: i for i, activity in enumerate(activities)}
        self.order = [self.ids[node] for node in topological_sort(graph)]
        self.predecessors = [
            [self.ids[p] for p in activity.predecessors] for activity in activities
        ]
        self.successors: list[list[int]] = [[] for _ in activities]
        for i, predecessors in enumerate(self.predecessors):
            for predecessor in predecessors:
                self.successors[predecessor].append(i)

    def evaluate(self, durations: Sequence[float]):
        n = len(self.activities)
        if len(durations) != n or any(not math.isfinite(d) or d < 0 for d in durations):
            raise ValueError("Las duraciones deben ser finitas, no negativas y cubrir la red.")
        starts, ends = [0.0] * n, [0.0] * n
        for i in self.order:
            starts[i] = max((ends[p] for p in self.predecessors[i]), default=0.0)
            ends[i] = starts[i] + durations[i]
        total = max(ends)
        latest_starts = [total] * n
        slack = [0.0] * n
        tolerance = max(1e-9, total * 1e-12)
        for i in reversed(self.order):
            latest_finish = min((latest_starts[s] for s in self.successors[i]), default=total)
            latest_starts[i] = latest_finish - durations[i]
            difference = latest_starts[i] - starts[i]
            slack[i] = 0.0 if abs(difference) <= tolerance else max(0.0, difference)
        return total, starts, ends, slack

    def schedule(self, durations: Sequence[float], evaluated=None) -> ScheduleResult:
        total, starts, ends, slack = (
            evaluated if evaluated is not None else self.evaluate(durations)
        )
        critical = tuple(a.id for i, a in enumerate(self.activities) if slack[i] == 0)
        terminal = next(
            i
            for i in self.order
            if slack[i] == 0
            and math.isclose(ends[i], total, abs_tol=1e-9)
            and not self.successors[i]
        )
        path = [terminal]
        while self.predecessors[path[-1]]:
            candidates = self.predecessors[path[-1]]
            path.append(max(candidates, key=lambda i: (ends[i], -i)))
        return ScheduleResult(
            total,
            tuple(
                ActivityResult(
                    a.id,
                    a.name,
                    a.visual_key,
                    float(durations[i]),
                    starts[i],
                    ends[i],
                    slack[i],
                    slack[i] == 0,
                )
                for i, a in enumerate(self.activities)
            ),
            critical,
            tuple(self.activities[i].id for i in reversed(path)),
        )


class PertEngine(SchedulingEngine):
    def __init__(self):
        self._key = None
        self._network = None

    def analyze(
        self, activities: Sequence[Activity], durations: Mapping[str, float]
    ) -> ScheduleResult:
        if set(durations) != {a.id for a in activities}:
            raise ValueError("Las duraciones deben corresponder exactamente a las actividades.")
        key = tuple(activities)
        if key != self._key:
            self._network = PreparedNetwork(activities)
            self._key = key
        return self._network.schedule([durations[a.id] for a in activities])


def deterministic_durations(activities: Sequence[Activity], distribution: str) -> dict[str, float]:
    if distribution not in {"triangular", "beta_pert"}:
        raise ValueError("Distribución no admitida.")
    return {
        a.id: (a.optimistic + a.most_likely + a.pessimistic) / 3
        if distribution == "triangular"
        else (a.optimistic + 4 * a.most_likely + a.pessimistic) / 6
        for a in activities
    }
