"""Descarga de PDF solo para trabajos Monte Carlo terminados en esta sesión."""

from fastapi import APIRouter, HTTPException, Request, Response

from app.services.report_service import generate_report

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get(
    "/{job_id}.pdf", response_class=Response, responses={200: {"content": {"application/pdf": {}}}}
)
def get_report(job_id: str, request: Request):
    try:
        job = request.app.state.jobs.get(job_id)
    except KeyError:
        raise HTTPException(
            404, "Cálculo no encontrado; ejecuta de nuevo para generar su informe."
        ) from None
    if job.status != "completed" or job.result is None:
        raise HTTPException(409, "El cálculo todavía no tiene un resultado disponible.")
    return Response(
        content=generate_report(job.payload, job.result),
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="ConstructSim-informe.pdf"'},
    )
