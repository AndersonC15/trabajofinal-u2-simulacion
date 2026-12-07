"""Servidor real y flujo de cálculo/PDF/escenarios; limpia procesos y datos temporales."""

import importlib
import json
import os
import pkgutil
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))


def main():
    import app
    import networkx
    import numpy
    import scipy

    for module in pkgutil.walk_packages(app.__path__, prefix="app."):
        importlib.import_module(module.name)
    print(f"Imports OK: NumPy {numpy.__version__}, SciPy {scipy.__version__}")
    print(f"NetworkX {networkx.__version__}; módulos de la aplicación importados.")
    with tempfile.TemporaryDirectory(prefix="constructsim-smoke-") as directory:
        with socket.socket() as candidate:
            candidate.bind(("127.0.0.1", 0))
            port = candidate.getsockname()[1]
        environment = {
            **os.environ,
            "CONSTRUCTSIM_SCENARIOS_DIR": directory,
            "CONSTRUCTSIM_ENVIRONMENT": "test",
            "CONSTRUCTSIM_RATE_LIMIT_ENABLED": "false",
        }
        process = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "app.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
            ],
            cwd=ROOT / "backend",
            env=environment,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        base = f"http://127.0.0.1:{port}"

        def call(path, payload=None, method=None):
            request = Request(
                base + path,
                data=json.dumps(payload).encode() if payload is not None else None,
                method=method,
                headers={"Content-Type": "application/json"} if payload is not None else {},
            )
            with urlopen(request, timeout=5) as response:
                return response.status, response.read()

        try:
            for _ in range(100):
                if process.poll() is not None:
                    raise RuntimeError("Uvicorn no pudo arrancar.")
                try:
                    assert json.loads(call("/health")[1])["status"] == "ok"
                    break
                except URLError:
                    time.sleep(0.1)
            else:
                raise TimeoutError("Uvicorn no respondió a tiempo.")
            assert "/api/v1/simulations/jobs" in json.loads(call("/openapi.json")[1])["paths"]
            project = json.loads(call("/api/v1/projects/default")[1])
            assert len(project["activities"]) == 17
            request = Request(base + "/health", headers={"Origin": "http://localhost:5173"})
            with urlopen(request, timeout=3) as response:
                assert response.headers["Access-Control-Allow-Origin"] == "http://localhost:5173"
            payload = json.loads((ROOT / "contracts/examples/simulation-request.json").read_text())
            payload["replications"] = 1000
            payload["deadline"] = 74
            job = json.loads(call("/api/v1/simulations/jobs", payload)[1])
            for _ in range(300):
                job = json.loads(call("/api/v1/simulations/jobs/" + job["id"])[1])
                if job["status"] not in {"queued", "running"}:
                    break
                time.sleep(0.1)
            assert job["status"] == "completed", job
            assert job["result"]["summary"]["replications"] == 1000
            assert sum(b["count"] for b in job["result"]["summary"]["histogram"]) == 1000
            assert call("/api/v1/reports/" + job["id"] + ".pdf")[1].startswith(b"%PDF")
            scenario = json.loads(
                call("/api/v1/scenarios", {"name": "Smoke temporal", "configuration": payload})[1]
            )
            assert (
                json.loads(call("/api/v1/scenarios/" + scenario["id"])[1])["name"]
                == "Smoke temporal"
            )
            assert call("/api/v1/scenarios/" + scenario["id"], method="DELETE")[0] == 204
            print("HTTP real: health, OpenAPI, CORS, 1000 réplicas, PDF y JSON local verificados.")
        finally:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)


if __name__ == "__main__":
    main()
