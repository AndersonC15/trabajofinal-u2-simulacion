# Guía de Steven

Responsabilidad: Monte Carlo, estadísticas, API, trabajos, escenarios e informe PDF. Tu rama es `feature/steven-monte-carlo-api`.
Esta guía tiene diez entregas con archivos exclusivos. Lee primero [la guía común](README.md)
y [el plan de integración](plan-integracion.md). El [prompt personal](prompts/steven.md)
incluye instrucciones para un asistente y conserva los mismos límites.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/steven-monte-carlo-api
```

Si la rama ya existe, cambiar a ella en vez de crearla otra vez. Registrar todos
los commits con tu identidad real. El proyecto se reintegra desde una referencia
existente: explicar en cada PR qué se reutilizó y qué se comprobó.

## Diez entregas

### Entrega 01: definir los esquemas HTTP

Qué revisar y poder explicar: Revisar restricciones Pydantic, entradas, salidas y errores HTTP. Los contratos generados ya están congelados en la base y deben coincidir cuando se conecte toda la API.

Archivos de esta entrega:

- `backend/app/schemas/activity_schema.py`
- `backend/app/schemas/error_schema.py`
- `backend/app/schemas/job_schema.py`
- `backend/app/schemas/project_schema.py`
- `backend/app/schemas/scenario_schema.py`
- `backend/app/schemas/simulation_request.py`
- `backend/app/schemas/simulation_response.py`

Requisitos previos: pedro:06.

```bash
python tools/team_workflow.py restore steven 1 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 1
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 01` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 1
git diff --cached
git commit -m "feat(simulation): definir los esquemas HTTP"
```

### Entrega 02: aplicar seguridad y límites

Qué revisar y poder explicar: Revisar tamaños máximos, límites de recursos, peticiones y errores sin trazas internas. No añadir cuentas, autenticación o servicios que no existen en la referencia.

Archivos de esta entrega:

- `backend/app/security/middleware.py`
- `backend/app/security/rate_limit.py`
- `backend/app/security/resource_limits.py`

Requisitos previos: steven:01.

```bash
python tools/team_workflow.py restore steven 2 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 2
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 02` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 2
git diff --cached
git commit -m "feat(simulation): aplicar seguridad y límites"
```

### Entrega 03: persistir proyectos y escenarios

Qué revisar y poder explicar: Seguir las interfaces de repositorio y la lectura/escritura de JSON. Revisar validación de nombres y rutas, y la separación entre servicio y almacenamiento.

Archivos de esta entrega:

- `backend/app/repositories/json_project_repository.py`
- `backend/app/repositories/project_repository.py`
- `backend/app/repositories/scenario_repository.py`
- `backend/app/services/project_service.py`

Requisitos previos: steven:02.

```bash
python tools/team_workflow.py restore steven 3 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 3
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 03` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 3
git diff --cached
git commit -m "feat(simulation): persistir proyectos y escenarios"
```

### Entrega 04: calcular estadísticas y riesgo

Qué revisar y poder explicar: Explicar media, varianza, cuantiles, probabilidad de cumplimiento, penalización y criticidad. Conservar precisión de cálculo y unidades antes del formato de presentación.

Archivos de esta entrega:

- `backend/app/core/statistics/criticality.py`
- `backend/app/core/statistics/descriptive.py`
- `backend/app/core/statistics/penalties.py`
- `backend/app/core/statistics/probability.py`

Requisitos previos: steven:03.

```bash
python tools/team_workflow.py restore steven 4 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 4
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 04` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 4
git diff --cached
git commit -m "feat(simulation): calcular estadísticas y riesgo"
```

### Entrega 05: ejecutar réplica y Monte Carlo

Qué revisar y poder explicar: Seguir una réplica: generar duraciones, resolver precedencias y calcular duración total. Después revisar el agregado de réplicas y la independencia del estado aleatorio.

Archivos de esta entrega:

- `backend/app/core/simulation/monte_carlo.py`
- `backend/app/core/simulation/replication.py`

Requisitos previos: pedro:08, steven:04, yandry:10.

```bash
python tools/team_workflow.py restore steven 5 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 5
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 05` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 5
git diff --cached
git commit -m "feat(simulation): ejecutar réplica y Monte Carlo"
```

### Entrega 06: componer fachada y validación

Qué revisar y poder explicar: Explicar cómo la fachada compone generador, distribuciones, PERT y estadísticas. La validación estadística debe usar implementaciones reales, sin muestras prefabricadas.

Archivos de esta entrega:

- `backend/app/services/simulation_facade.py`
- `backend/app/services/validation_service.py`

Requisitos previos: steven:05.

```bash
python tools/team_workflow.py restore steven 6 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 6
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 06` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 6
git diff --cached
git commit -m "feat(simulation): componer fachada y validación"
```

### Entrega 07: gestionar trabajos aislados

Qué revisar y poder explicar: Revisar trabajos, procesos aislados, progreso, cancelación y timeout. Comprobar cómo se obtienen las dependencias sin convertir el generador en un estado global compartido.

Archivos de esta entrega:

- `backend/app/controllers/dependencies.py`
- `backend/app/services/job_manager.py`

Requisitos previos: steven:06.

```bash
python tools/team_workflow.py restore steven 7 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 7
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 07` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 7
git diff --cached
git commit -m "feat(simulation): gestionar trabajos aislados"
```

### Entrega 08: generar el informe matemático

Qué revisar y poder explicar: Revisar que el PDF explique los métodos y presente los resultados del trabajo solicitado. Conservar los despejes originales y las entradas sin redondeo prematuro.

Archivos de esta entrega:

- `backend/app/services/report_service.py`

Requisitos previos: steven:07.

```bash
python tools/team_workflow.py restore steven 8 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 8
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 08` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 8
git diff --cached
git commit -m "feat(simulation): generar el informe matemático"
```

### Entrega 09: conectar rutas y herramientas de ejecución

Qué revisar y poder explicar: Conectar los controladores y la entrada FastAPI originales. Ejecutar la exportación en modo comprobación y el smoke HTTP con PDF y escenarios reales.

Archivos de esta entrega:

- `backend/app/controllers/pert_controller.py`
- `backend/app/controllers/project_controller.py`
- `backend/app/controllers/report_controller.py`
- `backend/app/controllers/scenario_controller.py`
- `backend/app/controllers/simulation_controller.py`
- `backend/app/controllers/validation_controller.py`
- `backend/app/main.py`
- `scripts/benchmark_backend.py`
- `scripts/e2e_backend.py`
- `scripts/export_contracts.py`
- `scripts/smoke_backend.py`

Requisitos previos: pedro:10, steven:08.

```bash
python tools/team_workflow.py restore steven 9 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 9
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 09` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 9
git diff --cached
git commit -m "feat(simulation): conectar rutas y herramientas de ejecución"
```

### Entrega 10: verificar el backend y documentar la integración

Qué revisar y poder explicar: Incorporar las pruebas y documentación originales, ejecutar la suite completa y los controles de seguridad. Registrar resultados propios; el informe histórico de referencia no sustituye esta ejecución.

Archivos de esta entrega:

- `.github/workflows/backend-ci.yml`
- `SECURITY.md`
- `backend/tests/conftest.py`
- `backend/tests/fixtures/fakes.py`
- `backend/tests/integration/test_api.py`
- `backend/tests/integration/test_jobs_and_scenarios.py`
- `backend/tests/security/test_limits.py`
- `backend/tests/unit/test_contracts.py`
- `backend/tests/unit/test_mathematics.py`
- `backend/tests/unit/test_reports.py`
- `docs/api-contract.md`
- `docs/architecture.md`
- `docs/backlog.md`
- `docs/cloudflare-sharing.md`
- `docs/database.md`
- `docs/deployment.md`
- `docs/design-patterns.md`
- `docs/examples/ConstructSim-informe-ejemplo.pdf`
- `docs/examples/ConstructSim-resultados-ejemplo.json`
- `docs/images/dashboard-mobile.png`
- `docs/images/dashboard.png`
- `docs/images/house-completed.png`
- `docs/images/house-excavation.png`
- `docs/images/personal-salida.png`
- `docs/images/volqueta-carga.png`
- `docs/images/volqueta-regreso.png`
- `docs/requirements.md`
- `docs/security.md`
- `docs/testing.md`
- `docs/threat-model.md`
- `docs/verification-report.md`

Requisitos previos: steven:09.

```bash
python tools/team_workflow.py restore steven 10 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step steven 10
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 10` en `docs/progreso/steven.md`. Después:

```bash
python tools/team_workflow.py stage steven 10
git diff --cached
git commit -m "feat(simulation): verificar el backend y documentar la integración"
```

## Validación y entrega

Cada restore conserva los bytes originales; no reemplazar métodos ni añadir mejoras.
Antes de registrar un commit, ejecutar los checks de la base y las pruebas del módulo
ya disponibles. Una compilación correcta no prueba por sí sola un algoritmo.
Indicar las pruebas que todavía requieren módulos no integrados, sin omitir las
existentes ni declarar esos casos como aprobados. Al completar dependencias, ejecutar
las suites originales y comparar resultados con la referencia.

Desde la raíz: Ruff check/format sobre backend y tools, pytest backend/tests -q
y verificación parcial del manifiesto. Pedro revisa caminos/empates; Yandry revisa
secuencia, cuantiles y envolvente; Steven ejecuta la suite completa, smoke HTTP,
Bandit, auditoría de dependencias y benchmark de 50.000 réplicas.

Publicar la rama personal y abrir PR hacia develop:

```bash
git push -u origin feature/steven-monte-carlo-api
```

Pedir revisión a otro integrante y usar merge commit. No hacer push de main/develop
ni integrar tu propio PR sin la revisión acordada. Los diez commits son avances
reales; el historial puede contener también merges para actualizar tu rama.
