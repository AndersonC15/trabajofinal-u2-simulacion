"""Logging sin cuerpos, semillas, cabeceras ni trazas enviadas al cliente."""

import logging


def configure_logging() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
