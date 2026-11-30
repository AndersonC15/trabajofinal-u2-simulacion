"""Estructuras de intercambio entre Pedro, Steven y el adaptador HTTP."""

from dataclasses import dataclass
from typing import Literal

from app.models.activity import Activity

DistributionName = Literal["triangular", "beta_pert"]


@dataclass(frozen=True, slots=True)
class ActivityResult:
    id: str
    name: str
    visual_key: str
    duration: float
    start: float
    end: float
    slack: float
    critical: bool


@dataclass(frozen=True, slots=True)
class ScheduleResult:
    total_duration: float
    activities: tuple[ActivityResult, ...]
    critical_activity_ids: tuple[str, ...]
    representative_critical_path: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class SimulationConfiguration:
    seed: int
    distribution: DistributionName
    replications: int
    deadline: float
    daily_penalty: float
    activities: tuple[Activity, ...]


@dataclass(frozen=True, slots=True)
class ReplicationResult:
    replication_index: int
    seed: int
    distribution: DistributionName
    schedule: ScheduleResult
    deadline: float
    compliant: bool
    delay_days: float
    penalty: float
    is_demo: bool = False


@dataclass(frozen=True, slots=True)
class HistogramBin:
    lower: float
    upper: float
    count: int


@dataclass(frozen=True, slots=True)
class MonteCarloResult:
    replications: int
    seed: int
    distribution: DistributionName
    mean_duration: float
    sample_variance: float
    standard_deviation: float
    min_duration: float
    max_duration: float
    compliance_probability: float
    noncompliance_probability: float
    expected_penalty: float
    histogram: tuple[HistogramBin, ...]
    criticality_index: dict[str, float]
    deterministic_critical_path: tuple[str, ...]
    deterministic_critical_activity_ids: tuple[str, ...]
    is_demo: bool = False


@dataclass(frozen=True, slots=True)
class StatisticalTestResult:
    statistic: float | None
    p_value: float | None
    rejected: bool | None
    status: str = "computed"
    details: str = ""
