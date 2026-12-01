"""Límites reales del cuerpo, tipo de contenido, tasa y cabeceras de respuesta."""

import json
import logging

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.config import Settings
from app.security.rate_limit import InMemoryRateLimiter

logger = logging.getLogger("constructsim.http")


class SafetyMiddleware:
    def __init__(self, app: ASGIApp, settings: Settings):
        self.app = app
        self.settings = settings
        self.limiter = InMemoryRateLimiter(
            settings.requests_per_minute, settings.max_tracked_clients
        )

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        response_started = False

        async def secure_send(message: Message) -> None:
            nonlocal response_started
            if message["type"] == "http.response.start":
                response_started = True
                headers = list(message.get("headers", []))
                headers.extend(
                    [
                        (b"x-content-type-options", b"nosniff"),
                        (b"x-frame-options", b"DENY"),
                        (b"referrer-policy", b"no-referrer"),
                        (b"permissions-policy", b"camera=(), microphone=(), geolocation=()"),
                        (b"cache-control", b"no-store"),
                    ]
                )
                # Swagger/ReDoc usan recursos externos; no se habilitan en producción.
                if scope["path"] not in {"/docs", "/redoc", "/docs/oauth2-redirect"}:
                    headers.append(
                        (b"content-security-policy", b"default-src 'none'; frame-ancestors 'none'")
                    )
                if self.settings.environment == "production":
                    headers.append((b"strict-transport-security", b"max-age=31536000"))
                message = {**message, "headers": headers}
            await send(message)

        async def reject(status: int, code: str, message: str, retry: int = 0) -> None:
            body = json.dumps({"error": {"code": code, "message": message}}).encode()
            headers = [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode()),
            ]
            if retry:
                headers.append((b"retry-after", str(retry).encode()))
            await secure_send({"type": "http.response.start", "status": status, "headers": headers})
            await secure_send({"type": "http.response.body", "body": body})

        if self.settings.rate_limit_enabled and scope["path"] not in {"/health", "/api/v1/health"}:
            client = scope.get("client")
            retry = self.limiter.retry_after(client[0] if client else "unknown")
            if retry:
                await reject(
                    429, "rate_limit_exceeded", "Demasiadas solicitudes. Intenta más tarde.", retry
                )
                return

        headers = dict(scope["headers"])
        if scope["method"] in {"POST", "PUT", "PATCH"}:
            media_type = headers.get(b"content-type", b"").split(b";")[0].strip().lower()
            if media_type != b"application/json":
                await reject(415, "unsupported_media_type", "Se requiere application/json.")
                return
        try:
            declared_length = int(headers.get(b"content-length", b"0"))
        except ValueError:
            await reject(400, "invalid_content_length", "Content-Length no es válido.")
            return
        if declared_length < 0:
            await reject(400, "invalid_content_length", "Content-Length no es válido.")
            return
        if declared_length > self.settings.max_request_bytes:
            await reject(413, "request_too_large", "La solicitud supera el tamaño permitido.")
            return

        body = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body.extend(message.get("body", b""))
            if len(body) > self.settings.max_request_bytes:
                await reject(413, "request_too_large", "La solicitud supera el tamaño permitido.")
                return
            if not message.get("more_body", False):
                break

        consumed = False

        async def replay_receive() -> Message:
            nonlocal consumed
            if consumed:
                return await receive()
            consumed = True
            return {"type": "http.request", "body": bytes(body), "more_body": False}

        try:
            await self.app(scope, replay_receive, secure_send)
        except Exception:
            # Solo se registra el tipo del fallo, sin entradas ni traceback sensible.
            logger.error("Unhandled request failure")
            if response_started:
                raise
            await reject(500, "internal_error", "Ocurrió un error interno.")
