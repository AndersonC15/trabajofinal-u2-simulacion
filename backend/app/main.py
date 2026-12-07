"""Punto de entrada ASGI; compone configuración, middleware y controladores."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.config import Settings
from app.controllers.health import router as health_router
from app.controllers.pert_controller import router as pert_router
from app.controllers.project_controller import router as project_router
from app.controllers.report_controller import router as report_router
from app.controllers.scenario_controller import router as scenario_router
from app.controllers.simulation_controller import router as simulation_router
from app.controllers.validation_controller import router as validation_router
from app.exceptions import ProjectDataError
from app.repositories.scenario_repository import ScenarioRepository
from app.schemas.error_schema import ErrorResponse
from app.security.middleware import SafetyMiddleware
from app.services.job_manager import CapacityError, JobManager


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings if settings is not None else Settings()

    @asynccontextmanager
    async def lifespan(application):
        application.state.jobs = JobManager()
        application.state.scenarios = ScenarioRepository(settings.scenarios_dir)
        yield
        await application.state.jobs.close()

    application = FastAPI(
        title="ConstructSim API",
        lifespan=lifespan,
        version="0.2.0",
        description="Simulación PERT estocástica con LCG, Monte Carlo y reproducción 3D.",
        docs_url="/docs" if settings.environment != "production" else None,
        redoc_url="/redoc" if settings.environment != "production" else None,
        openapi_url="/openapi.json" if settings.environment != "production" else None,
    )
    application.add_middleware(SafetyMiddleware, settings=settings)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Accept", "Content-Type"],
    )
    application.include_router(health_router)
    application.include_router(health_router, prefix="/api/v1", include_in_schema=False)
    error_descriptions = {
        400: "Solicitud o cabecera inválida",
        404: "Recurso no encontrado",
        409: "El resultado todavía no está disponible",
        413: "El cuerpo supera el límite permitido",
        415: "Tipo de contenido no admitido",
        422: "Campos, límites o precedencias inválidos",
        429: "Límite de tasa o capacidad excedido",
        500: "Error interno",
        503: "Proyecto de ejemplo no disponible",
    }
    error_responses = {
        status: {"model": ErrorResponse, "description": description}
        for status, description in error_descriptions.items()
    }
    for router in (
        project_router,
        pert_router,
        simulation_router,
        validation_router,
        scenario_router,
        report_router,
    ):
        application.include_router(router, prefix="/api/v1", responses=error_responses)

    @application.exception_handler(RequestValidationError)
    async def invalid_request(request, error):
        return JSONResponse(
            status_code=422,
            content={
                "error": {
                    "code": "validation_error",
                    "message": "Solicitud inválida: revisa campos, límites y precedencias.",
                }
            },
        )

    @application.exception_handler(HTTPException)
    async def http_error(request, error):
        return JSONResponse(
            status_code=error.status_code,
            content={
                "error": {"code": "http_error", "message": "La solicitud no está disponible."}
            },
            headers=error.headers,
        )

    @application.exception_handler(ProjectDataError)
    async def project_unavailable(request, error):
        return JSONResponse(
            status_code=503,
            content={
                "error": {
                    "code": "project_unavailable",
                    "message": "El proyecto de ejemplo no está disponible.",
                }
            },
        )

    @application.exception_handler(ValueError)
    async def domain_error(request, error):
        return JSONResponse(
            status_code=422, content={"error": {"code": "domain_error", "message": str(error)}}
        )

    @application.exception_handler(CapacityError)
    async def capacity_error(request, error):
        return JSONResponse(
            status_code=429,
            content={"error": {"code": "capacity_exceeded", "message": str(error)}},
            headers={"Retry-After": "3"},
        )

    return application


app = create_app()
