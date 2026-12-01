# Bitácora de Anita

## Entrega 01: Validar contratos y precisión visual

**Archivos incorporados y revisados:**
- `frontend/src/mocks/index.ts`
- `frontend/src/schemas/project.ts`
- `frontend/src/schemas/results.ts`
- `frontend/src/utils/format.ts`
- `frontend/tests/contracts.test.ts`
- `frontend/tests/format.test.ts`

**Actividades realizadas:**
Se incorporaron y revisaron los archivos correspondientes a la primera entrega. Se verificaron los contratos de datos, los esquemas y las funciones de formato para comprobar su funcionamiento.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 1`: correcto.
- `npm test`: 21 pruebas aprobadas.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilación exitosa.

**Resultado:**
La primera entrega superó todas las validaciones ejecutadas.

**Límites:**
Se validó únicamente el alcance correspondiente a la entrega 01. No se afirma haber verificado funcionalidades de entregas posteriores.

## Entrega 02: Incorporar el cliente HTTP

**Archivos incorporados y revisados:**
- `frontend/src/components/BackendStatus.tsx`
- `frontend/src/hooks/useBackendHealth.ts`
- `frontend/src/services/api.ts`
- `frontend/tests/api.test.ts`

**Actividades realizadas:**

Incorporamos y revisamos el cliente HTTP para establecer la comunicación entre el frontend y el backend. Analizamos las solicitudes, el procesamiento de respuestas JSON, la validación de datos mediante Zod y el manejo de errores HTTP. También revisamos el Hook `useBackendHealth` y el componente `BackendStatus`, encargados de comprobar y mostrar el estado de conexión con la API.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 2`: correcto.
- `npm test`: 27 pruebas aprobadas.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilación exitosa.

**Resultado:**

La segunda entrega superó todas las validaciones ejecutadas y se comprobó el funcionamiento de las pruebas del cliente HTTP.

**Límites:**

Se revisó el código y se ejecutaron pruebas automatizadas. No se documenta una prueba de integración real contra un backend en ejecución.

## Entrega 03: Coordinar estado y simulaciones

**Archivos incorporados y revisados:**
- `frontend/src/store/playbackStore.ts`
- `frontend/src/utils/activityProgress.ts`
- `frontend/src/services/simulationActions.ts`
- `frontend/src/store/workspaceStore.ts`
- `frontend/tests/playback.test.ts`

**Actividades realizadas:**

Incorporamos y revisamos los archivos encargados de administrar el estado de las simulaciones y su reproducción visual. Implementamos la gestión del tiempo, la reproducción, pausa, reinicio y velocidad de ejecución. También revisamos el cálculo del progreso de las actividades, la ejecución y cancelación de simulaciones, y la administración de la configuración y los resultados mediante Zustand.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 3`: correcto.
- `npm test`: 36 pruebas aprobadas.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilación exitosa.

**Resultado:**

La tercera entrega superó todas las validaciones ejecutadas. Las pruebas automatizadas comprobaron el comportamiento de la reproducción, el control del tiempo, el progreso de las actividades y las restricciones del modo demostración.

**Límites:**

Se verificó el funcionamiento mediante pruebas automatizadas y compilación del frontend. No se documenta una prueba de integración completa de las simulaciones contra un backend en ejecución.

## Entrega 04: Representar métricas y gráficos

**Archivos incorporados y revisados:**
- `frontend/src/charts/DurationHistogram.tsx`
- `frontend/src/charts/PertDiagram.tsx`
- `frontend/src/components/ui/CalculatedRiskCharts.tsx`
- `frontend/src/components/ui/EmptyState.tsx`
- `frontend/src/components/ui/MetricCards.tsx`
- `frontend/src/components/ui/PendingFeature.tsx`
- `frontend/src/components/ui/PhaseStrip.tsx`
- `frontend/src/components/ui/RiskCharts.tsx`

**Actividades realizadas:**

Incorporamos y revisamos los componentes encargados de representar las métricas y los gráficos del proyecto. Analizamos la visualización del histograma de duración y el diagrama PERT, así como las gráficas estadísticas relacionadas con la probabilidad de cumplimiento y el riesgo de retraso. También revisamos las tarjetas de métricas, la navegación por las fases de construcción, los estados vacíos y los avisos de funcionalidades pendientes.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 4`: correcto.
- `npm test`: 36 pruebas aprobadas.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilación exitosa.

**Resultado:**

La cuarta entrega superó todas las validaciones ejecutadas. Se comprobó que el frontend mantiene sus pruebas automatizadas, cumple las reglas de calidad y formato, y genera correctamente la compilación de producción.

**Límites:**

Se revisó el código de los componentes y se ejecutaron las pruebas automatizadas existentes. No se documenta una validación visual completa de todos los gráficos con resultados provenientes de una simulación real contra el backend en ejecución.