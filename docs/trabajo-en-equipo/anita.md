# Guía de Anita

Responsabilidad: interfaz, formularios, estado, gráficos y conexión HTTP. Tu rama es `feature/anita-frontend`.
Esta guía tiene diez entregas con archivos exclusivos. Lee primero [la guía común](README.md)
y [el plan de integración](plan-integracion.md). El [prompt personal](prompts/anita.md)
incluye instrucciones para un asistente y conserva los mismos límites.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/anita-frontend
```

Si la rama ya existe, cambiar a ella en vez de crearla otra vez. Registrar todos
los commits con tu identidad real. El proyecto se reintegra desde una referencia
existente: explicar en cada PR qué se reutilizó y qué se comprobó.

## Diez entregas

### Entrega 01: validar contratos y precisión visual

Qué revisar y poder explicar: Entender cómo Zod valida las respuestas y cómo el formato presenta números sin modificar el valor de cálculo. Revisar que los mocks estén limitados al entorno permitido.

Archivos de esta entrega:

- `frontend/src/mocks/index.ts`
- `frontend/src/schemas/project.ts`
- `frontend/src/schemas/results.ts`
- `frontend/src/utils/format.ts`
- `frontend/tests/contracts.test.ts`
- `frontend/tests/format.test.ts`

Requisitos previos: ninguna otra entrega.

```bash
python tools/team_workflow.py restore anita 1 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 1
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 01` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 1
git diff --cached
git commit -m "feat(frontend): validar contratos y precisión visual"
```

### Entrega 02: incorporar el cliente HTTP

Qué revisar y poder explicar: Explicar la URL de la API, los errores de transporte y la consulta de salud. Conservar la interfaz original y no exponer detalles técnicos nuevos al usuario.

Archivos de esta entrega:

- `frontend/src/components/BackendStatus.tsx`
- `frontend/src/hooks/useBackendHealth.ts`
- `frontend/src/services/api.ts`
- `frontend/tests/api.test.ts`

Requisitos previos: anita:01.

```bash
python tools/team_workflow.py restore anita 2 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 2
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 02` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 2
git diff --cached
git commit -m "feat(frontend): incorporar el cliente HTTP"
```

### Entrega 03: coordinar estado y simulaciones

Qué revisar y poder explicar: Seguir el flujo desde la configuración hasta el trabajo remoto y el estado de resultados. Incorporar el reloj visual y el cálculo de progreso originales, que después consume Anderson sin modificarlos.

Archivos de esta entrega:

- `frontend/src/store/playbackStore.ts`
- `frontend/src/utils/activityProgress.ts`
- `frontend/src/services/simulationActions.ts`
- `frontend/src/store/workspaceStore.ts`
- `frontend/tests/playback.test.ts`

Requisitos previos: anita:02.

```bash
python tools/team_workflow.py restore anita 3 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 3
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 03` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 3
git diff --cached
git commit -m "feat(frontend): coordinar estado y simulaciones"
```

Publicar un PR con las entregas 01–03 y esperar su revisión. Este bloque
desbloquea la entrega 02 de Anderson. No esperar a completar las diez entregas
para abrir este primer PR.

### Entrega 04: representar métricas y gráficos

Qué revisar y poder explicar: Identificar qué dato alimenta cada tarjeta, histograma y curva. Verificar días, USD y probabilidades, y que un gráfico sin resultados muestre el estado previsto.

Archivos de esta entrega:

- `frontend/src/charts/DurationHistogram.tsx`
- `frontend/src/charts/PertDiagram.tsx`
- `frontend/src/components/ui/CalculatedRiskCharts.tsx`
- `frontend/src/components/ui/EmptyState.tsx`
- `frontend/src/components/ui/MetricCards.tsx`
- `frontend/src/components/ui/PendingFeature.tsx`
- `frontend/src/components/ui/PhaseStrip.tsx`
- `frontend/src/components/ui/RiskCharts.tsx`

Requisitos previos: anita:03.

```bash
python tools/team_workflow.py restore anita 4 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 4
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 04` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 4
git diff --cached
git commit -m "feat(frontend): representar métricas y gráficos"
```

### Entrega 05: integrar controles del recorrido

Qué revisar y poder explicar: Explicar reproducción, pausa, velocidad y desplazamiento temporal. Comprobar que los controles consumen la escena de Anderson mediante el contrato compartido.

Archivos de esta entrega:

- `frontend/src/components/ui/PlaybackControls.tsx`
- `frontend/src/components/ui/ScenePanel.tsx`

Requisitos previos: anderson:01, anderson:03, anderson:09, anita:04.

```bash
python tools/team_workflow.py restore anita 5 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 5
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 05` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 5
git diff --cached
git commit -m "feat(frontend): integrar controles del recorrido"
```

### Entrega 06: incorporar tablero y resultados

Qué revisar y poder explicar: Revisar la navegación entre tablero, red PERT, simulación y resultados. Las páginas consumen datos calculados; no deben inventar indicadores.

Archivos de esta entrega:

- `frontend/src/components/layout/AppLayout.tsx`
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/pages/HomePage.tsx`
- `frontend/src/pages/PertPage.tsx`
- `frontend/src/pages/ResultsPage.tsx`
- `frontend/src/pages/SimulationPage.tsx`

Requisitos previos: anita:05.

```bash
python tools/team_workflow.py restore anita 6 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 6
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 06` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 6
git diff --cached
git commit -m "feat(frontend): incorporar tablero y resultados"
```

### Entrega 07: editar actividades y validar muestras

Qué revisar y poder explicar: Revisar precedencias, estimaciones de duración y mensajes de validación. Distinguir la validación de formularios del contraste estadístico ejecutado en el backend.

Archivos de esta entrega:

- `frontend/src/pages/ConfigurationPage.tsx`
- `frontend/src/pages/ValidationPage.tsx`

Requisitos previos: anita:06.

```bash
python tools/team_workflow.py restore anita 7 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 7
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 07` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 7
git diff --cached
git commit -m "feat(frontend): editar actividades y validar muestras"
```

### Entrega 08: gestionar escenarios

Qué revisar y poder explicar: Seguir guardar, recuperar y comparar escenarios usando la API. No introducir una base de datos ni cambiar la persistencia JSON original.

Archivos de esta entrega:

- `frontend/src/pages/ScenariosPage.tsx`

Requisitos previos: anita:07.

```bash
python tools/team_workflow.py restore anita 8 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 8
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 08` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 8
git diff --cached
git commit -m "feat(frontend): gestionar escenarios"
```

### Entrega 09: descargar PDF y resultados JSON

Qué revisar y poder explicar: Comprobar la descarga de PDF y JSON a partir del trabajo real. El JSON debe conservar los números de la respuesta, incluido un plazo fraccionario.

Archivos de esta entrega:

- `frontend/src/pages/ReportPage.tsx`

Requisitos previos: anita:08.

```bash
python tools/team_workflow.py restore anita 9 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 9
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 09` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 9
git diff --cached
git commit -m "feat(frontend): descargar PDF y resultados JSON"
```

### Entrega 10: componer navegación y verificar el frontend

Qué revisar y poder explicar: Componer App, rutas y estilos originales cuando estén integradas escena y API. Ejecutar toda la suite y recorrer en navegador configuración, simulación, escenarios e informe.

Archivos de esta entrega:

- `.github/workflows/frontend-ci.yml`
- `frontend/e2e/application.spec.ts`
- `frontend/src/App.tsx`
- `frontend/src/routes.tsx`
- `frontend/src/styles.css`
- `frontend/tests/construction.test.tsx`
- `frontend/tests/navigation.test.tsx`

Requisitos previos: anderson:10, anita:09, steven:10.

```bash
python tools/team_workflow.py restore anita 10 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anita 10
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 10` en `docs/progreso/anita.md`. Después:

```bash
python tools/team_workflow.py stage anita 10
git diff --cached
git commit -m "feat(frontend): componer navegación y verificar el frontend"
```

## Validación y entrega

Cada restore conserva los bytes originales; no reemplazar métodos ni añadir mejoras.
Antes de registrar un commit, ejecutar los checks de la base y las pruebas del módulo
ya disponibles. Una compilación correcta no prueba por sí sola un algoritmo.
Indicar las pruebas que todavía requieren módulos no integrados, sin omitir las
existentes ni declarar esos casos como aprobados. Al completar dependencias, ejecutar
las suites originales y comparar resultados con la referencia.

Desde frontend: npm run lint, npm run format:check, npm run typecheck, npm test
y npm run build. Anderson debe comprobar pausa/retroceso y continuidad de las rutas;
Anita debe comprobar contratos, riesgo pequeño, plazo decimal y descargas reales.
El E2E completo corresponde a la integración final con API real.

Publicar la rama personal y abrir PR hacia develop:

```bash
git push -u origin feature/anita-frontend
```

Pedir revisión a otro integrante y usar merge commit. No hacer push de main/develop
ni integrar tu propio PR sin la revisión acordada. Los diez commits son avances
reales; el historial puede contener también merges para actualizar tu rama.
