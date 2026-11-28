"""Configuración del backend desde el entorno y el archivo .env raíz."""

from pathlib import Path

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="CONSTRUCTSIM_",
        env_file=Path(__file__).resolve().parents[3] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    environment: str = Field(default="development", pattern="^(development|production|test)$")
    max_request_bytes: int = Field(default=131072, ge=1024, le=1048576)
    requests_per_minute: int = Field(default=120, ge=1, le=10000)
    max_tracked_clients: int = Field(default=4096, ge=1, le=100000)
    rate_limit_enabled: bool = True
    scenarios_dir: Path = Path(__file__).resolve().parents[3] / "data" / "scenarios"

    @model_validator(mode="after")
    def validate_origins(self):
        if any(origin == "*" or origin.endswith("/") for origin in self.cors_origins):
            raise ValueError("CORS requiere orígenes explícitos sin barra final.")
        if self.environment == "production" and any(
            not origin.startswith("https://") for origin in self.cors_origins
        ):
            raise ValueError("Los orígenes de producción deben utilizar HTTPS.")
        return self
