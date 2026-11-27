# ConstructSim

Base de un proyecto de simulación de construcción con backend en Python/FastAPI y
frontend en React, TypeScript y Vite.

## Estado actual

Esta integración prepara la arquitectura y un arranque mínimo comprobable:

- API con `GET /api/v1/health`, configuración por entorno y CORS explícito.
- Página inicial que consulta la API y muestra si está disponible.
- Paquetes y directorios para desarrollar el dominio, el motor de simulación y la escena 3D.
- Pruebas del backend, comprobación de tipos, compilación del frontend y flujos de CI.

El motor de simulación, las distribuciones, la planificación, las estadísticas,
la persistencia, la autenticación y la visualización 3D **todavía no están implementados**.
Los directorios reservados se conservan con `__init__.py` o `.gitkeep`.

## Requisitos

- Python 3.12 o superior. CI configurado para 3.12 y 3.14.
- Node.js 24 y npm (el frontend declara esta versión principal en `engines`).
- Git.

## Ejecución local

Desde la raíz del repositorio, en la rama `develop`:

```bash
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-dev.txt
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

En otra terminal, desde la raíz:

```bash
cd frontend
npm ci --ignore-scripts
npm run dev
```

Abrir <http://localhost:5173>. El puerto del frontend es fijo para que coincida
con los orígenes CORS configurados. La API publica documentación en
<http://localhost:8000/docs> y el contrato OpenAPI en
<http://localhost:8000/openapi.json>.

Comprobación rápida de la API:

```bash
curl http://localhost:8000/api/v1/health
```

Respuesta esperada:

```json
{"status":"ok","service":"constructsim-api"}
```

El backend y Vite leen el archivo `.env` de la raíz. `CONSTRUCTSIM_CORS_ORIGINS`
es una lista JSON de orígenes, sin rutas ni barra final. `VITE_API_BASE_URL`
incluye el prefijo `/api/v1`. Las variables `VITE_*` son públicas y se incorporan
al frontend; reiniciar Vite después de modificarlas. Los valores por defecto
permiten arrancar sin `.env`.

## Verificación

Con el entorno virtual activado, desde la raíz:

```bash
cd backend
python -m ruff check app tests
python -m ruff format --check app tests
python -m pytest
```

En el frontend:

```bash
cd frontend
npm run build
```

`build` comprueba TypeScript antes de generar `frontend/dist/`. También se puede
ejecutar `npm run typecheck` por separado y `npm run preview` para revisar el build.
Los flujos de GitHub Actions ejecutan estas comprobaciones en pull requests y
pushes a `develop` y `main` cuando cambian sus archivos correspondientes.

## Estructura

La raíz de este repositorio representa `ConstructSim/`; no se crea una segunda
carpeta contenedora.

```text
backend/
  app/
    models/ controllers/ services/ schemas/ repositories/ security/
    core/
      random/ distributions/ validation/ scheduling/ simulation/ statistics/
    config.py
    main.py
  tests/
  requirements.txt
  requirements-dev.txt
  pyproject.toml
frontend/
  public/models/
  public/textures/
  src/
    components/ pages/ charts/ services/ store/ hooks/ types/
    simulation3d/
      scene/ machinery/ building/ workers/ animations/
    App.tsx
    main.tsx
  index.html
  package.json
  package-lock.json
  vite.config.ts
  tsconfig.json
data/activities.example.json
docs/
.github/workflows/
.github/ISSUE_TEMPLATE/
.github/pull_request_template.md
.github/dependabot.yml
.env.example
.gitignore
CONTRIBUTING.md
README.md
LICENSE
```

## Documentación

- [Arquitectura](docs/architecture.md)
- [Requisitos y pendientes](docs/requirements.md)
- [Contrato de API](docs/api-contract.md)
- [Seguridad](docs/security.md)
- [Persistencia](docs/database.md)
- [Responsabilidades por módulo](docs/responsibilities.md)
- [Cómo contribuir](CONTRIBUTING.md)

`data/activities.example.json` es una plantilla vacía; no hay importación de
actividades ni un esquema de dominio aprobado todavía.

## Licencia

El archivo `LICENSE` preexistente está vacío. La licencia del proyecto está
pendiente de elección por su titular.
