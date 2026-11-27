# Arquitectura

## Alcance de la integración

El repositorio es un monorepo: `backend/` y `frontend/` tienen dependencias y
comprobaciones independientes. La raíz corresponde a `ConstructSim/` en el árbol
solicitado. No existía código de aplicación que migrar.

Está implementado el arranque de FastAPI, su endpoint de salud y una página React
que lo consulta. Las demás carpetas son puntos de extensión, no funcionalidades
terminadas. No hay base de datos ni librería de renderizado 3D seleccionadas.

## Flujo implementado

```mermaid
flowchart LR
  Page[HomePage] --> Status[BackendStatus]
  Status --> Hook[useBackendHealth]
  Hook --> Client[services/api.ts]
  Client -->|GET /api/v1/health| Controller[controllers/health.py]
  Controller --> Schema[schemas/health.py]
```

`app/main.py` compone la aplicación y el middleware. `app/config.py` carga
variables de entorno y `.env`. El controlador de salud no necesita un servicio
ni un repositorio porque no realiza cálculos ni accede a datos.

## Responsabilidad prevista por capa

| Ruta | Responsabilidad |
| --- | --- |
| `backend/app/models` | Entidades del dominio y, si se acuerda, modelos persistentes. |
| `backend/app/controllers` | Rutas HTTP, códigos de respuesta y dependencias de petición. |
| `backend/app/services` | Casos de uso y coordinación entre dominio y acceso a datos. |
| `backend/app/schemas` | Validación y serialización de contratos de API. |
| `backend/app/repositories` | Acceso a datos detrás de interfaces; motor pendiente. |
| `backend/app/security` | Autenticación y autorización cuando se definan. |
| `backend/app/core/random` | Generadores pseudoaleatorios y semillas reproducibles. |
| `backend/app/core/distributions` | Distribuciones y muestreo. |
| `backend/app/core/validation` | Reglas del dominio y validez de entradas de simulación. |
| `backend/app/core/scheduling` | Dependencias y planificación de actividades. |
| `backend/app/core/simulation` | Orquestación del motor de simulación. |
| `backend/app/core/statistics` | Cálculo y análisis de resultados. |
| `frontend/src/components` | Componentes reutilizables. |
| `frontend/src/pages` | Composición de pantallas. |
| `frontend/src/charts` | Gráficos de resultados cuando existan datos reales. |
| `frontend/src/services` | Cliente HTTP. |
| `frontend/src/store` | Estado compartido si resulta necesario; sin librería elegida. |
| `frontend/src/hooks` | Lógica React reutilizable y ciclo de vida. |
| `frontend/src/types` | Tipos de los contratos consumidos. |
| `frontend/src/simulation3d/scene` | Composición de la futura escena 3D. |
| `frontend/src/simulation3d/machinery` | Representación de maquinaria. |
| `frontend/src/simulation3d/building` | Representación de la obra. |
| `frontend/src/simulation3d/workers` | Representación de trabajadores. |
| `frontend/src/simulation3d/animations` | Animaciones vinculadas al estado de simulación. |
| `frontend/public/models` | Modelos 3D estáticos; actualmente vacío. |
| `frontend/public/textures` | Texturas; actualmente vacío. |

Los cálculos de `core` deben poder probarse sin FastAPI ni frontend. El dominio
no debe depender de los controladores. La escena 3D deberá representar resultados
del motor sin convertirse en una segunda implementación de los cálculos.

## Configuración y dependencias

El backend usa Python 3.12+, FastAPI, Pydantic Settings y Uvicorn. Las herramientas
de desarrollo están en `requirements-dev.txt`. Se fijan versiones directas; el
backend todavía no tiene un archivo de bloqueo de dependencias transitivas.

El frontend usa Node.js 24, React, TypeScript y Vite. `package-lock.json` registra
el árbol resuelto para `npm ci`. Vite lee `.env` desde la raíz mediante `envDir`.
Solo se debe usar el prefijo `VITE_` para valores públicos.

## Verificación y automatización

Backend: Ruff y pytest, con pruebas del contrato de salud y CORS. Frontend:
comprobación estricta de tipos y build. No hay todavía pruebas de interfaz en
navegador, del dominio ni del motor de simulación. Los workflows de CI se
configuran para `develop` y `main`; su ejecución remota depende de GitHub Actions.
