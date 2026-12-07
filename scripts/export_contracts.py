"""Exporta contratos desde Pydantic/OpenAPI; --check detecta archivos desactualizados."""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.config import Settings  # noqa: E402
from app.main import create_app  # noqa: E402
from app.schemas.activity_schema import ActivitySchema  # noqa: E402
from app.schemas.error_schema import ErrorResponse  # noqa: E402
from app.schemas.project_schema import ProjectSchema  # noqa: E402
from app.schemas.simulation_request import SimulationRequest  # noqa: E402
from app.schemas.simulation_response import (  # noqa: E402
    MonteCarloResponse,
    ReplicationResponse,
)


def export(check: bool = False) -> None:
    app = create_app(Settings(_env_file=None, environment="test"))
    documents = {"contracts/openapi.json": app.openapi()}
    for model in (
        ActivitySchema,
        ProjectSchema,
        SimulationRequest,
        ReplicationResponse,
        MonteCarloResponse,
        ErrorResponse,
    ):
        documents[f"contracts/schemas/{model.__name__}.schema.json"] = {
            "$schema": "https://json-schema.org/draft/2020-12/schema",
            **model.model_json_schema(),
        }
    for filename, value in documents.items():
        path = ROOT / filename
        content = json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
        if check:
            if not path.exists() or path.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Contrato desactualizado: {filename}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
    print(f"{len(documents)} contratos {'verificados' if check else 'exportados'}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    export(parser.parse_args().check)
