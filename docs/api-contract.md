# Contrato HTTP

Fuente de verdad: APIRouter y `backend/app/schemas` Pydantic estricto. Regenerar
con `python scripts/export_contracts.py` y, en frontend, `npm run contracts:generate`.
No editar OpenAPI/JSON Schema/tipos TS manualmente. Actualizar Zod y pruebas.

Todas las rutas siguientes, salvo health, llevan prefijo `/api/v1`.

| Método y ruta | Respuesta real |
| --- | --- |
| GET /health | Salud del proceso; alias /api/v1/health. |
| GET /projects/default | Proyecto sintético de 17 actividades, is_demo=true. |
| POST /pert/analyze | Plan determinista según medias de la distribución. |
| POST /simulations/single | Primera réplica; replications=1. |
| POST /simulations/replay | Réplica por índice 0≤índice<replications, mismo flujo. |
| POST /simulations/monte-carlo | Resumen sincrónico, 2–50.000 réplicas, proceso aislado. |
| POST /simulations/jobs | 202: ID, estado queued/running, conteos reales. |
| GET /simulations/jobs/{id} | Estado, progreso y RunResponse al completar. |
| DELETE /simulations/jobs/{id} | Cancela el trabajo y termina su proceso. |
| POST /validation/lcg | Estadísticos y Chi-cuadrado/KS/rachas sobre uniformes. |
| POST /validation/distributions | Ajuste por PIT y rachas sobre duraciones. |
| GET /scenarios | Escenarios JSON locales. |
| POST /scenarios | 201: guarda nombre, descripción y configuración. |
| GET /scenarios/{id} | Escenario guardado. |
| DELETE /scenarios/{id} | 204: elimina archivo JSON correspondiente. |
| GET /reports/{job_id}.pdf | PDF de trabajo completado y retenido. |

## Entradas

Días simulados y USD. IDs ASCII alfanuméricos/guion/guion bajo de 1–32,
primer carácter alfanumérico. Nombres de 1–120 tras trim. Visual_key de 1–64,
letra minúscula inicial y después minúsculas/números/guion bajo; nunca es ruta.

1–20 actividades, IDs únicos, predecesoras existentes, únicas, sin autorreferencias
ni ciclos. La entrega académica utiliza 15–20; el ejemplo tiene 17.
0≤a≤m≤b≤1.000.000, admite constantes y cero. Semilla entera 0..2^32−1,
plazo (0,1.000.000], tarifa [0,1.000.000]. Se rechazan NaN, infinito, bool,
cadenas numéricas y campos extra. Distribución triangular o beta_pert.

Monte Carlo exige 2–50.000. Single exige 1. Validación admite 20–50.000 valores
y significancia (0,1). Importar/exportar escenario en frontend usa el envoltorio
`{version:1,name,configuration}`; persistir por API usa ScenarioInput, con
description opcional y sin version. Ver ejemplos y esquemas generados para campos.

## Salidas

ScheduleResponse: total_duration, activities con duration/start/end/slack/critical,
critical_activity_ids y representative_critical_path. Incluye todos los críticos,
una ruta representativa y tolerancia max(1e−9,T·1e−12).
ReplicationResponse es plano: cronograma más índice, semilla de ejecución,
distribución, plazo, cumplimiento, retraso, multa e is_demo=false.

MonteCarloResponse: N, semilla, distribución, media, varianza N−1, desviación,
mínimo/máximo, probabilidades complementarias, multa esperada, histograma,
criticidad y críticos/ruta deterministas. Probabilidades e índices en [0,1].
RunResponse añade summary, deterministic, replication, cdf, percentiles,
confidence_interval Wilson, elapsed_seconds, algorithm_version y rng_final_state.
La precisión se conserva en JSON; la interfaz solo formatea al presentar.

La página Informe permite descargar una copia local de evidencia, sin endpoint
adicional: `{format:"constructsim-results", version:1, configuration, result}`.
`configuration` cumple SimulationRequest y `result` cumple RunResponse. No es el
archivo de importación de escenarios; conserva los resultados numéricos recibidos,
sin redondeo adicional. El PDF presenta entradas completas y métricas formateadas.

Jobs: queued/running/completed/failed/cancelled. Result es null hasta completar;
completed/total son conteos del proceso, no un temporizador. Un cálculo activo,
uno en espera y hasta diez terminales retenidos. IDs opacos aleatorios, sin usuarios:
no representan autorización para proyectos privados.

## Errores

Formato `{"error":{"code":"...","message":"..."}}`, sin entradas ni trazas.
400 cabecera inválida; 404 ID ausente; 409 informe aún no disponible;
413 >128 KiB; 415 no JSON; 422 parámetros inválidos; 429 tasa o cupo CPU;
500 error interno; 503 ejemplo no disponible. No hay rutas académicas pendientes
que respondan 501. Swagger/OpenAPI disponibles en desarrollo y ocultos en production.

Una escala cuya varianza no nula sería subnormal o cero por pérdida numérica genera
un error de dominio explícito. Las operaciones síncronas devuelven 422; en trabajos
asíncronos el estado es `failed` con mensaje, sin un resumen estadístico engañoso.

Las fixtures *.demo.json identificadas is_demo=true siguen siendo ejemplos manuales
de contratos. La aplicación operativa no las utiliza para sustituir cálculos.
