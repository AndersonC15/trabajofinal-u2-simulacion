"""Límite local de ventana fija, acotado en memoria y por proceso."""

from collections import OrderedDict
from math import ceil
from time import monotonic


class InMemoryRateLimiter:
    def __init__(self, requests_per_minute: int, max_clients: int):
        self.limit = requests_per_minute
        self.max_clients = max_clients
        self.clients: OrderedDict[str, tuple[float, int]] = OrderedDict()

    def retry_after(self, client: str) -> int:
        now = monotonic()
        expires, count = self.clients.pop(client, (now + 60, 0))
        if expires <= now:
            expires, count = now + 60, 0
        self.clients[client] = (expires, count + 1)
        if len(self.clients) > self.max_clients:
            self.clients.popitem(last=False)
        return max(1, ceil(expires - now)) if count >= self.limit else 0
