"""Medición reproducible del núcleo para las dos distribuciones, sin publicar datos."""

import argparse
import json
import sys
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))


def main():
    from app.core.scheduling.pert import PertEngine
    from app.schemas.simulation_request import MonteCarloRequest
    from app.schemas.simulation_response import RunResponse
    from app.services.simulation_facade import SimulationFacade

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replications", type=int, default=50000)
    parser.add_argument("--deadline", type=float)
    parser.add_argument("--output", type=Path)
    options = parser.parse_args()
    payload = json.loads((ROOT / "contracts/examples/simulation-request.json").read_text())
    payload["replications"] = options.replications
    if options.deadline is not None:
        payload["deadline"] = options.deadline
    runs = {}
    for distribution in ("triangular", "beta_pert"):
        payload["distribution"] = distribution
        request = MonteCarloRequest.model_validate(payload)
        result = SimulationFacade(PertEngine()).execute(request.to_configuration())
        runs[distribution] = {
            "configuration": request.model_dump(mode="json"),
            "result": RunResponse.from_domain(result).model_dump(mode="json"),
        }
        summary = result.summary
        print(
            f"{distribution}: N={summary.replications}, media={summary.mean_duration:.8f}, "
            f"cumplimiento={summary.compliance_probability:.5f}, "
            f"multa={summary.expected_penalty:.8f}, tiempo núcleo={result.elapsed_seconds:.3f}s"
        )
    if options.output:
        document = {"created_at": datetime.now(UTC).isoformat(), "runs": runs}
        options.output.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n")
        print(f"Evidencia local: {options.output}")


if __name__ == "__main__":
    main()
