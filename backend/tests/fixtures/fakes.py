"""Dobles explícitos para integración local; nunca utilizados por la API de producción."""

import json
from pathlib import Path

from app.core.random.random_generator import RandomGenerator
from app.core.scheduling.pert import SchedulingEngine
from app.models.simulation_result import ActivityResult, ScheduleResult


class FixedGenerator(RandomGenerator):
    def random(self) -> float:
        return 0.5

    def get_state(self) -> int:
        return 0


class FixtureScheduler(SchedulingEngine):
    def analyze(self, activities, durations) -> ScheduleResult:
        path = Path(__file__).resolve().parents[3] / "contracts/examples/replication.demo.json"
        data = json.loads(path.read_text())
        return ScheduleResult(
            total_duration=data["total_duration"],
            activities=tuple(ActivityResult(**item) for item in data["activities"]),
            critical_activity_ids=tuple(data["critical_activity_ids"]),
            representative_critical_path=tuple(data["representative_critical_path"]),
        )
