"""Cola local acotada; CPU aislada por spawn, cancelación y timeout efectivos."""

import asyncio
import multiprocessing
import secrets
from dataclasses import asdict, dataclass, field
from time import monotonic
from typing import Any

from app.core.scheduling.pert import PertEngine
from app.schemas.simulation_request import MonteCarloRequest, ReplayRequest, SingleSimulationRequest
from app.schemas.simulation_response import MonteCarloResponse, ReplicationResponse, RunResponse
from app.services.simulation_facade import SimulationFacade
from app.services.validation_service import validate_generator


def execute_worker(sender, kind: str, payload: dict) -> None:
    try:
        facade = SimulationFacade(PertEngine())
        if kind in {"monte_carlo", "summary"}:
            request = MonteCarloRequest.model_validate(payload)

            def progress(completed: int, total: int):
                sender.send(("progress", completed, total))

            result = facade.execute(request.to_configuration(), progress)
            data = (
                RunResponse.from_domain(result).model_dump(mode="json")
                if kind == "monte_carlo"
                else MonteCarloResponse.model_validate(asdict(result.summary)).model_dump(
                    mode="json"
                )
            )
        elif kind in {"single", "replay"}:
            request = (
                ReplayRequest if kind == "replay" else SingleSimulationRequest
            ).model_validate(payload)
            result = facade.single(
                request.to_configuration(), getattr(request, "replication_index", 0)
            )
            data = ReplicationResponse.from_domain(result).model_dump(mode="json")
        else:
            data = validate_generator(**payload)
        sender.send(("result", data))
    except (ValueError, ArithmeticError) as error:
        sender.send(("error", str(error)))
    except Exception:
        sender.send(("error", "No se pudo completar el cálculo. Revisa la configuración."))
    finally:
        sender.close()


@dataclass
class SimulationJob:
    id: str
    kind: str
    payload: dict
    status: str = "queued"
    completed: int = 0
    total: int = 0
    result: dict[str, Any] | None = None
    error: str | None = None
    created: float = field(default_factory=monotonic)
    task: asyncio.Task | None = None
    process: Any = None


class CapacityError(Exception):
    pass


class JobManager:
    def __init__(self, timeout_seconds: float = 120):
        self.timeout_seconds = timeout_seconds
        self.jobs: dict[str, SimulationJob] = {}
        self.slot = asyncio.Semaphore(1)
        self.context = multiprocessing.get_context("spawn")

    def submit(self, kind: str, payload: dict) -> SimulationJob:
        active = [job for job in self.jobs.values() if job.status in {"queued", "running"}]
        if len(active) >= 2:
            raise CapacityError("Hay un cálculo activo y otro en cola. Intenta cuando terminen.")
        terminal = [job for job in self.jobs.values() if job.status not in {"queued", "running"}]
        while len(terminal) >= 10:
            oldest = min(terminal, key=lambda job: job.created)
            self.jobs.pop(oldest.id, None)
            terminal.remove(oldest)
        job = SimulationJob(
            secrets.token_hex(12), kind, payload, total=payload.get("replications", 0)
        )
        self.jobs[job.id] = job
        job.task = asyncio.create_task(self._monitor(job))
        return job

    async def _monitor(self, job: SimulationJob) -> None:
        receiver = sender = None
        acquired = False
        try:
            await self.slot.acquire()
            acquired = True
            if job.status == "cancelled":
                return
            receiver, sender = self.context.Pipe(duplex=False)
            job.process = self.context.Process(
                target=execute_worker, args=(sender, job.kind, job.payload), daemon=True
            )
            job.status = "running"
            job.process.start()
            sender.close()
            started = monotonic()
            while True:
                if monotonic() - started > self.timeout_seconds:
                    raise TimeoutError("El cálculo superó el tiempo máximo permitido.")
                if receiver.poll():
                    message = await asyncio.to_thread(receiver.recv)
                    if message[0] == "progress":
                        job.completed, job.total = message[1], message[2]
                    elif message[0] == "result":
                        job.result, job.status = message[1], "completed"
                        job.completed = job.total
                        return
                    else:
                        raise ValueError(message[1])
                elif not job.process.is_alive():
                    raise RuntimeError("El proceso de cálculo terminó sin resultado.")
                await asyncio.sleep(0.05)
        except asyncio.CancelledError:
            job.status = "cancelled"
        except (ValueError, TimeoutError) as error:
            job.status, job.error = "failed", str(error)
        except Exception:
            job.status, job.error = "failed", "No se pudo ejecutar el proceso de simulación."
        finally:
            if job.process is not None and job.process.pid is not None:
                if job.process.is_alive():
                    job.process.terminate()
                await asyncio.to_thread(job.process.join, 3)
                if job.process.is_alive():
                    job.process.kill()
                    await asyncio.to_thread(job.process.join, 3)
                job.process.close()
            if receiver is not None:
                receiver.close()
            if sender is not None:
                sender.close()
            if acquired:
                self.slot.release()

    def cancel(self, job_id: str) -> SimulationJob:
        job = self.jobs[job_id]
        if job.status in {"queued", "running"}:
            job.status = "cancelled"
            if job.task is not None:
                job.task.cancel()
        return job

    async def calculate(self, kind: str, payload: dict) -> dict:
        job = self.submit(kind, payload)
        try:
            await job.task
            if job.status != "completed" or job.result is None:
                raise ValueError(job.error or "El cálculo fue cancelado.")
            return job.result
        finally:
            self.jobs.pop(job.id, None)

    async def close(self) -> None:
        for job in list(self.jobs.values()):
            self.cancel(job.id)
        await asyncio.gather(
            *(job.task for job in self.jobs.values() if job.task), return_exceptions=True
        )

    def get(self, job_id: str) -> SimulationJob:
        job = self.jobs.get(job_id)
        if job is None or job.kind != "monte_carlo":
            raise KeyError(job_id)
        return job
