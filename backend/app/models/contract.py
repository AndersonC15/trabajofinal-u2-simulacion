"""Contrato académico en días simulados y USD."""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Contract:
    deadline: float
    daily_penalty: float
