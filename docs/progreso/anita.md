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