from app.core.scheduling.pert import PertEngine
from app.schemas.simulation_request import MonteCarloRequest
from app.schemas.simulation_response import RunResponse
from app.services import report_service
from app.services.simulation_facade import SimulationFacade


def test_pdf_contains_deduction_and_preserves_input_decimals(monkeypatch, simulation_request):
    original_canvas = report_service.canvas.Canvas

    def uncompressed_canvas(*args, **kwargs):
        return original_canvas(*args, **{**kwargs, "pageCompression": 0})

    monkeypatch.setattr(report_service.canvas, "Canvas", uncompressed_canvas)
    simulation_request.update(replications=2, deadline=74.12345678901234)
    simulation_request["activities"][0].update(
        optimistic=0.123456789123456,
        most_likely=0.234567891234567,
        pessimistic=0.345678912345678,
    )
    request = MonteCarloRequest.model_validate(simulation_request)
    result = RunResponse.from_domain(
        SimulationFacade(PertEngine()).execute(request.to_configuration())
    ).model_dump(mode="json")
    document = report_service.generate_report(request.model_dump(mode="json"), result)
    assert document.startswith(b"%PDF")
    for text in [
        b"Despeje izquierdo",
        b"Despeje derecho",
        b"U <= p",
        b"U > p",
        b"74.12345678901234",
        b"0.123456789123456",
        b"0.234567891234567",
        b"0.345678912345678",
    ]:
        assert text in document


def test_pdf_does_not_round_rare_events_to_zero_or_certainty():
    assert report_service._format_probability(1 / 50000) == "0.002%"
    assert report_service._format_probability(49999 / 50000) == "99.998%"
    assert report_service._format_probability(1e-8) == "<0.001%"
    assert report_service._format_probability(1 - 1e-8) == ">99.999%"
    assert report_service._format_probability(0) == "0.000%"
    assert report_service._format_probability(1) == "100.000%"
