"""Repository utilizado para cargar la configuración JSON real."""

from abc import ABC, abstractmethod

from app.models.project import Project


class ProjectRepository(ABC):
    @abstractmethod
    def get_default(self) -> Project:
        """Entrega el proyecto predeterminado sin exponer rutas al cliente."""
        raise NotImplementedError
