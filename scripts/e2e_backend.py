"""Servidor efímero para E2E: solo loopback y escenarios en carpeta temporal."""

import argparse
import os
import sys
import tempfile
from pathlib import Path

import uvicorn

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8001)
    parser.add_argument("--frontend-port", type=int, default=4173)
    options = parser.parse_args()
    if not 1024 <= options.frontend_port <= 65535:
        parser.error("El puerto del frontend debe estar entre 1024 y 65535.")
    with tempfile.TemporaryDirectory(prefix="constructsim-e2e-") as directory:
        os.environ["CONSTRUCTSIM_SCENARIOS_DIR"] = directory
        os.environ["CONSTRUCTSIM_ENVIRONMENT"] = "test"
        os.environ["CONSTRUCTSIM_RATE_LIMIT_ENABLED"] = "false"
        os.environ["CONSTRUCTSIM_CORS_ORIGINS"] = f'["http://127.0.0.1:{options.frontend_port}"]'
        uvicorn.run("app.main:app", host="127.0.0.1", port=options.port)


if __name__ == "__main__":
    main()
