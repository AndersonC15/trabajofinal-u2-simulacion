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

Se revisó el código de los componentes y se ejecutaron las pruebas automatizadas existentes. No se documenta una validación visual completa de todos los gráficos con resultados provenientes de una simulación real contra el backend en ejecución.## Entrega 05: Integrar controles del recorrido

**Archivos incorporados y revisados:**
- `frontend/src/components/ui/PlaybackControls.tsx`
- `frontend/src/components/ui/ScenePanel.tsx`

**Actividades realizadas:**

Incorporamos y revisamos los controles de reproducción de la simulación y el panel de la escena de construcción. Analizamos las funciones para reproducir, pausar, reiniciar, avanzar cinco días, modificar la velocidad y desplazarse por la línea de tiempo. También revisamos la presentación del avance de la obra, las fases, el plazo pactado, el estado de la volqueta y del personal, los accesos rápidos a momentos relevantes y la carga diferida de la escena 3D.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 5`: correcto.
- `npm test`: 49 pruebas aprobadas en 5 archivos.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilación exitosa.

**Resultado:**

La quinta entrega superó las validaciones automatizadas ejecutadas. Los componentes de control del recorrido y del panel de escena quedaron incorporados y el frontend compiló correctamente para producción.

**Límites:**

Se revisó el código y se ejecutaron las pruebas automatizadas y validaciones de calidad. No se documenta una prueba visual manual completa de la escena 3D ni una validación de integración con una simulación real conectada al backend.

## Entrega 06: Incorporar tablero y resultados

**Archivos incorporados y revisados:**
- `frontend/src/components/layout/AppLayout.tsx`
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/pages/HomePage.tsx`
- `frontend/src/pages/PertPage.tsx`
- `frontend/src/pages/ResultsPage.tsx`
- `frontend/src/pages/SimulationPage.tsx`

**Actividades realizadas:**

Incorporamos y revisamos la estructura principal de navegacion del frontend, el tablero general y las paginas de actividades PERT, simulacion y resultados. Analizamos la carga del proyecto predeterminado, los controles para ejecutar y cancelar simulaciones, la representacion de metricas y estadisticas, el analisis de actividades y la comparacion de resultados de simulacion.

**Validaciones ejecutadas:**
- `python tools/team_workflow.py check-step anita 6`: correcto.
- `npm test`: 49 pruebas aprobadas en 5 archivos.
- `npm run lint`: sin errores.
- `npm run format:check`: formato correcto.
- `npm run typecheck`: sin errores.
- `npm run build`: compilacion exitosa.

**Resultado:**

La sexta entrega supero todas las validaciones ejecutadas. Los componentes del tablero, navegacion y paginas de resultados quedaron incorporados y el frontend compilo correctamente para produccion.

**Limites:**

Se reviso el codigo y se ejecutaron las pruebas automatizadas y validaciones de calidad. No se documenta una prueba completa de integracion de las simulaciones contra un backend en ejecucion.

## Entrega 07: Editar actividades y validar muestras

**Archivos incorporados:**
- `frontend/src/pages/ConfigurationPage.tsx`
- `frontend/src/pages/ValidationPage.tsx`

**Trabajo realizado:**
- Se incorporo la edicion de actividades y parametros del proyecto.
- Se agrego la validacion de la configuracion mediante el esquema correspondiente.
- Se implemento la posibilidad de restaurar el proyecto de ejemplo.
- Se incorporo la ejecucion de pruebas estadisticas para validar muestras aleatorias.
- Se presentaron resultados de las pruebas y sus indicadores.

**Validaciones ejecutadas:**
- `npm test`: 49 pruebas aprobadas.
- `npm run lint`: correcto.
- `npm run format:check`: correcto.
- `npm run typecheck`: correcto.
- `npm run build`: compilacion exitosa.

**Estado:** Entrega validada y lista para preparar el commit.

## Entrega 08: Gestionar escenarios

**Archivos incorporados:**
- `frontend/src/pages/ScenariosPage.tsx`

**Trabajo realizado:**
- Se implemento el guardado y listado de escenarios.
- Se incorporo la carga y eliminacion de escenarios guardados.
- Se agrego la importacion y exportacion de configuraciones JSON.
- Se valido la estructura de los archivos importados.
- Se implemento la comparacion de hasta tres escenarios mediante simulaciones.
- Se presentaron indicadores comparativos de duracion, cumplimiento, multas y percentil 90.

**Validaciones ejecutadas:**
- `npm test`: 49 pruebas aprobadas.
- `npm run lint`: correcto.
- `npm run format:check`: correcto.
- `npm run typecheck`: correcto.
- `npm run build`: compilacion exitosa.

**Estado:** Entrega validada y lista para preparar el commit.

## Entrega 09: Descargar PDF y resultados JSON

**Archivo incorporado:** `frontend/src/pages/ReportPage.tsx`

**Trabajo realizado:**
- Se incorporo la pagina de informe del proyecto.
- Se implemento la descarga del informe PDF desde el servidor.
- Se implemento la descarga de resultados y configuracion en formato JSON.
- Se muestran datos de la simulacion y el contenido del informe.
- Se agregaron mensajes de estado y manejo de errores durante la descarga.

**Validaciones ejecutadas:**
- `npm test`: 49 pruebas aprobadas.
- `npm run lint`: correcto.
- `npm run format:check`: correcto.
- `npm run typecheck`: correcto.
- `npm run build`: compilacion exitosa.

**Codificacion:** archivo verificado correctamente en UTF-8.

## Entrega 10: Componer navegación y verificar el frontend

**Archivos incorporados:**
- `.github/workflows/frontend-ci.yml`
- `frontend/src/App.tsx`
- `frontend/src/routes.tsx`
- `frontend/src/styles.css`
- `frontend/tests/navigation.test.tsx`
- `frontend/tests/construction.test.tsx`
- `frontend/e2e/application.spec.ts`
- Actualización de dependencias reflejada en `frontend/package-lock.json`.

**Trabajo realizado:**
- Composición de rutas y navegación de la aplicación.
- Integración de pruebas de navegación y construcción.
- Incorporación de pruebas E2E con Playwright.
- Configuración de integración continua para el frontend.
- Corrección de vulnerabilidades detectadas mediante `npm audit fix`.

**Validaciones ejecutadas:**
- `npm test`: 59 pruebas aprobadas.
- `npm run lint`: aprobado.
- `npm run format:check`: aprobado.
- `npm run typecheck`: aprobado.
- `npm run build`: compilación correcta; se reportaron advertencias de tamaño de algunos chunks y de una directiva de React Compiler.
- `npm run audit`: 0 vulnerabilidades.
- `npm run test:e2e`: 5 pruebas aprobadas.
- `npm run contracts:generate`: generación correcta.
- `git diff --exit-code -- src/types/generated-api.d.ts`: sin diferencias.
