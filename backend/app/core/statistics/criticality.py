"""Cuenta todos los críticos, incluidos empates; no una única ruta elegida."""

from collections.abc import Sequence

from app.models.simulation_result import ScheduleResult


def criticality_index(schedules: Sequence[ScheduleResult]) -> dict[str, float]:
    if not schedules:
        raise ValueError("Se requiere al menos un cronograma.")
    ids = [a.id for a in schedules[0].activities]
    counts = dict.fromkeys(ids, 0)
    for schedule in schedules:
        if {a.id for a in schedule.activities} != set(ids):
            raise ValueError("Los cronogramas deben corresponder a la misma red.")
        for activity_id in schedule.critical_activity_ids:
            counts[activity_id] += 1
    return {key: value / len(schedules) for key, value in counts.items()}
