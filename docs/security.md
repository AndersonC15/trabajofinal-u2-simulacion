# Seguridad y límites efectivos

Aplicación académica local sin cuentas, pagos ni datos privados. El LCG solo genera
muestras; IDs de trabajos/escenarios usan secrets. No publicar proyectos privados
sin añadir autorización. No se realizó auditoría profesional ni despliegue.

| Control | Implementación y límite |
| --- | --- |
| Entradas | Pydantic estricto y Zod: finitud, triples, DAG, IDs, semillas y réplicas. |
| Cuerpo | 131072 bytes reales, incluso sin Content-Length; 413. |
| Tipo | Mutaciones POST/PUT/PATCH application/json, 415 en otro caso. |
| CORS | GET/POST/DELETE, orígenes explícitos, sin credenciales. No autoriza acceso. |
| Tasa | Ventana fija 120/min por IP y aplicación, máximo 4096 clientes, 429/Retry-After; health exento. |
| CPU | Un proceso spawn, un trabajo en cola, resto 429; timeout 120 s y cancelación con terminate/kill y join. |
| Resultados | Hasta diez trabajos terminales, memoria local; PDF solo desde resultado completado. |
| Escenarios | Máximo 100, IDs del servidor, ruta fijada por operador, bloqueo local y reemplazo atómico. |
| Cabeceras API | nosniff, DENY, no-referrer, permissions-policy, no-store; CSP default-src none, docs con excepción local. |
| Errores | Respuestas genéricas, sin stack traces ni cuerpos inválidos; logging mínimo. |
| Producción | Exige orígenes HTTPS, docs/OpenAPI ocultos, HSTS; TLS corresponde al hosting. |
| Dependencias | Locks y hashes Python, npm lock, Bandit y auditorías sin actualizaciones forzadas. |

La cancelación marca estado y solicita interrupción; la liberación del cupo ocurre
después de limpiar el proceso. El timeout empieza cuando el proceso arranca,
no durante espera. Validación, replay y endpoint sincrónico comparten el cupo.
Los procesos usan spawn para evitar compartir estado aleatorio y funcionar con
un modelo de arranque portable. Las pruebas verifican timeout/cancelación/cupo y health.

La tasa y el cupo son por aplicación, no globales entre varias instancias. La
ventana fija admite ráfagas en bordes, la tabla de clientes desaloja el menos reciente
y no sustituye protección DDoS. No se confía manualmente en X-Forwarded-For.

.env ignorado, ejemplos sin secretos; VITE_* es público. Geometrías propias,
sin importación de modelos arbitrarios ni HTML sin escapar. Los JSON importados
se validan, no se ejecutan; el cliente no elige rutas de archivos del servidor.

Para publicar: revisar acceso, orígenes, TLS, CSP frontend, proxy confiable, cuerpos,
timeouts, almacenamiento durable y coordinación global de capacidad. El disco local
no ofrece aislamiento multiusuario. El informe de verificación registra auditorías
realmente ejecutadas; no implica ausencia de vulnerabilidades desconocidas.

Referencia: [OWASP REST Security Cheat Sheet](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/REST_Security_Cheat_Sheet.md).
