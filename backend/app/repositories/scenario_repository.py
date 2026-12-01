"""Archivos JSON locales con IDs del servidor, límite de cantidad y reemplazo atómico."""

import re
import secrets
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from threading import RLock

from app.schemas.scenario_schema import ScenarioInput, ScenarioResponse


class ScenarioRepository:
    def __init__(self, directory: Path):
        self.directory = directory
        self.lock = RLock()

    def _path(self, scenario_id: str) -> Path:
        if not re.fullmatch(r"[a-f0-9]{24}", scenario_id):
            raise KeyError(scenario_id)
        return self.directory / f"{scenario_id}.json"

    def list(self) -> list[ScenarioResponse]:
        with self.lock:
            if not self.directory.exists():
                return []
            return sorted(
                (self.get(path.stem) for path in self.directory.glob("*.json")),
                key=lambda scenario: scenario.created_at,
                reverse=True,
            )

    def get(self, scenario_id: str) -> ScenarioResponse:
        with self.lock:
            path = self._path(scenario_id)
            if not path.is_file():
                raise KeyError(scenario_id)
            return ScenarioResponse.model_validate_json(path.read_text(encoding="utf-8"))

    def save(self, scenario: ScenarioInput) -> ScenarioResponse:
        with self.lock:
            self.directory.mkdir(parents=True, exist_ok=True)
            if sum(1 for _ in self.directory.glob("*.json")) >= 100:
                raise ValueError(
                    "Se alcanzó el máximo local de 100 escenarios. Elimina uno antes de guardar."
                )
            result = ScenarioResponse(
                **scenario.model_dump(),
                id=secrets.token_hex(12),
                created_at=datetime.now(UTC).isoformat(),
            )
            path = self._path(result.id)
            temporary = None
            try:
                with tempfile.NamedTemporaryFile(
                    mode="w", suffix=".tmp", dir=self.directory, delete=False, encoding="utf-8"
                ) as stream:
                    temporary = Path(stream.name)
                    stream.write(result.model_dump_json(indent=2))
                temporary.replace(path)
            finally:
                if temporary is not None:
                    temporary.unlink(missing_ok=True)
            return result

    def delete(self, scenario_id: str) -> None:
        with self.lock:
            self.get(scenario_id)
            self._path(scenario_id).unlink()
