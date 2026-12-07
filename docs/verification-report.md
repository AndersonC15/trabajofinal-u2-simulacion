# Informe de verificación local

Fecha: 28 de noviembre de 2026 · America/Guayaquil.

## Entrega y estado Git

Implementación completa del flujo académico autorizado: motor propio, API,
interfaz, 3D procedural, JSON local y PDF. Los cambios transversales fueron
necesarios para conectar las áreas de los cinco responsables mediante contratos.
Se conservan sus responsabilidades de revisión y mantenimiento.

Rama existente `develop`. HEAD y referencia local origin/develop permanecen en
`df3de1c55e08eb92cac2ab38abeae3fc7e1953d2`. No se realizó commit nuevo, push,
cambio de rama, publicación ni configuración de un servicio externo. El árbol
contiene archivos modificados y nuevos sin registrar. Eliminar config.py y añadir
config/ corresponde a la migración de configuración; el paquete mantiene su import.
No se afirma que la referencia remota se haya consultado mediante fetch.

## Herramientas y dependencias comprobadas

Linux; Python 3.14.4 en .venv y Python 3.12.13 en entorno temporal independiente.
Node 24.18.0, npm 11.16.0. Chromium 159.0.8154.6, Playwright 1.65.1 y WebGL2
mediante SwiftShader. No se ensayó Windows ni GPU física.

Versiones relevantes de los locks instalados:

| Backend | Versión | Frontend | Versión |
| --- | --- | --- | --- |
| FastAPI | 0.165.0 | React / React DOM | 19.3.1 |
| Pydantic | 2.14.4 | TypeScript | 5.9.3 |
| Uvicorn | 0.54.0 | Vite | 8.4.0 |
| NumPy | 2.5.5 | Three.js | 0.187.0 |
| SciPy | 1.18.1 | React Three Fiber | 9.8.2 |
| NetworkX | 3.7 | Drei | 10.7.9 |
| ReportLab | 5.1.2 | Zustand | 5.1.0 |
| pytest | 9.2.0 | Vitest | 5.1.2 |
| Ruff | 0.17.6 | Recharts | 3.11.1 |

TypeScript se ajustó a 5.9.3 por compatibilidad de peers de typescript-eslint y
openapi-typescript. React 19/Fiber 9/Drei 10 respetan sus rangos. Se usa HTTPX2
compatible con la versión de Starlette. No se usaron force, legacy-peer-deps ni
actualizaciones de auditoría automáticas. Los requirements fijan transitivas y hashes;
se instaló el lock de 63 paquetes en Python 3.12. `pip check` pasó en ambos entornos.

## Comprobaciones ejecutadas

| Comprobación | Resultado observado |
| --- | --- |
| Ruff check | Sin errores. |
| Ruff format --check | 84 archivos con formato válido. |
| pytest Python 3.14.4 | 82 passed; ejecución final registrada 10,91 s. |
| pytest Python 3.12.13 | 82 passed; ejecución registrada 11,94 s. |
| Bandit backend/app | Sin hallazgos tras sustituir el import de escape XML por html.escape. |
| pip-audit del lock dev, strict/hashes/disable-pip | No known vulnerabilities found. |
| Exportación Pydantic/OpenAPI --check | 7 contratos coinciden en Python 3.12 y 3.14. |
| openapi-typescript | Regeneración ejecutada desde OpenAPI. |
| ESLint y Prettier | Sin errores; formato verificado. |
| TypeScript --noEmit | Sin errores. |
| Vitest | 35 pruebas en 4 archivos, todas aprobadas. |
| Vite build | Compilación de producción completada. |
| npm audit --audit-level=low | found 0 vulnerabilities. |
| Playwright con backend real | 4 passed, 31,8 s en la última suite completa. |
| Smoke Uvicorn real en Python 3.12 y 3.14 | Health, CORS, OpenAPI, 1000 réplicas, PDF y CRUD JSON correctos. |
| YAML y Git | Workflows/Dependabot parseados, permisos contents:read y git diff --check sin errores. |

Las auditorías consultaron los avisos disponibles al ejecutarse; no certifican
seguridad absoluta. CI quedó configurado, pero no se ejecutó en GitHub porque
no hubo push. No se midió cobertura porcentual ni se hizo una auditoría profesional.

La matriz de Python detectó que las frases HTTP 413/422 del runtime cambiaban
entre 3.12 y 3.14. Se fijaron descripciones en los controladores y se regeneró
el contrato para que ambas versiones produzcan el mismo OpenAPI. Se repitieron
sus comprobaciones y smoke después de la corrección. Las respuestas no cambiaron
sus códigos ni sus contratos de datos.

## Evidencia matemática con la red de 17 actividades

Comando reproducible, desde la raíz con Python del entorno activado:

```bash
python scripts/benchmark_backend.py --deadline 74 --output /tmp/constructsim-benchmark.json
```

En Windows elegir una ruta de salida local apropiada. Este script mide el núcleo,
no la latencia HTTP o arranque de procesos. Entradas: ejemplo A–Q en el orden del
JSON, 50.000 réplicas por distribución, semilla 12345, plazo 74 días, multa 500 USD/día,
versión constructsim-v1/lcg32-v1. En esa verificación el ejemplo inicial usaba
120 días; la revisión posterior documentada abajo lo cambia a 74.

| Distribución | Media días | Desviación días | Cumplimiento | Multa media USD | P90 días | Tiempo núcleo |
| --- | --- | --- | --- | --- | --- | --- |
| triangular | 72.94514028 | 4.34340666 | 60.188% | 635.19162879 | 78.62567089 | 3.931 s |
| beta_pert | 69.71619549 | 3.86512619 | 86.116% | 137.24974880 | 74.76014774 | 4.878 s |

Son mediciones de una ejecución local; el tiempo cambia con carga/equipo. Las
métricas numéricas se reprodujeron con la misma configuración. El estado final
LCG fue 4236528953 para Triangular y 2788514891 para Beta-PERT. Misma semilla entre
métodos no implica muestras emparejadas, pues el rechazo consume más uniformes.

Los tests también contrastan 50.000 réplicas de cada método en una actividad
simétrica con media 2 y probabilidad teórica 0,5, con tolerancias prefijadas. Hay
casos constantes exactos de multa/varianza y red con dos rutas críticas empatadas.
No se usaron muestreadores NumPy/SciPy para sustituir los métodos exigidos.

## Evidencia de interfaz y PDF

Se sirvió `frontend/dist` con Vite preview y FastAPI en loopback. Se ejecutaron
50.000 réplicas reales desde el formulario, con plazo 74. Se revisaron escritorio
1536×980 y móvil 390×844, navegación directa a cinco rutas, descarga del PDF y
reproducción. La revisión no registró errores JavaScript ni desbordamiento móvil.

- [Captura del tablero calculado](images/dashboard.png).
- [Captura móvil](images/dashboard-mobile.png).
- [PDF descargado desde la aplicación](examples/ConstructSim-informe-ejemplo.pdf).

La captura de escritorio muestra la primera réplica a los 35 días; la captura
móvil actualizada muestra su entrega completa. Esa réplica dura 66,5337 días,
mientras la duración media de Monte Carlo es distinta.
La imagen de referencia orientó composición y colores, sin copiar sus métricas.
Las geometrías de vivienda de dos plantas, excavadora, grúa, camión, trabajadores
y entorno se construyen en código propio.

El PDF normal tiene 3 páginas A4. Se generó además un caso extremo de 20 actividades,
IDs de 32 caracteres, nombres largos y precedencias densas: produjo 7 páginas.
Se extrajo texto con pdftotext y se comprobaron posiciones dentro de la página;
se revisó visualmente la tabla del caso normal. Los textos se escapan antes de
pasarlos a Paragraph; no se interpreta HTML suministrado por el usuario.

## Incidencias corregidas y límites abiertos

La primera navegación a dependencias lazy podía provocar reoptimización y recarga
de Vite, borrando el resultado en memoria. Se preoptimizan todas las entradas y
bibliotecas relevantes; el flujo completo hasta PDF pasó después de la corrección.
Se eliminaron avisos de sombras obsoletas eligiendo PCFShadowMap explícitamente.

Persisten avisos de dependencias: Three.Clock deprecated (Fiber) y una directiva
"use no memo" de react-compiler-runtime al compilar. El chunk de Three.js mide
aproximadamente 742 kB minificado / 187 kB gzip; se carga separado, pero excede
el aviso de 500 kB de Vite. No se ocultaron avisos ni se modificaron dependencias
para aparentar que desaparecieron.

WebGL se verificó por software, sin medir FPS en hardware real o recuperación de
contexto perdido. Duraciones independientes, recursos suficientes, sin física ni
calibración de obra. JSON y cupos son locales a una instancia; sin autorización
multiusuario o cola distribuida. Los trabajos se pierden al reiniciar el servidor.
LICENSE preexistente sigue vacío: la decisión de licencia corresponde al equipo.
Los pasos de hosting, ramas individuales y publicación permanecen sin ejecutar.

## Preparación posterior para compartir con el grupo

Se añadió proxy /api/v1 hacia 127.0.0.1:8000 en Vite (heredado por preview) y una
guía de Cloudflare. Prettier, ESLint, TypeScript y build pasaron. La compilación
para compartir usa URL relativa /api/v1. Un smoke HTTP por 4173 verificó página,
ruta SPA, health, proyecto, 100 réplicas y PDF. Se conservó el backend ya activo.
No se inició un túnel público; la creación del enlace se deja a los comandos de
la guía. No se añadió un comodín a allowedHosts ni se modificó .env o CORS.

## Mejora de escena y experiencia de uso

Se completaron las cuatro fachadas con aberturas compartidas entre ladrillo,
enlucido y pintura; se añadieron hastiales, cubierta, canaletas, marcos, puerta y
acceso. La excavadora usa articulaciones, giro, cucharón cargado y descarga de
partículas; el terreno baja y se rellena según excavación/cimentación. Al terminar
la réplica se retira el equipo provisional. Las poses se reconstruyen al retroceder.

La identidad visible de la aplicación y del PDF es ConstructSim. Se retiró el
indicador técnico de API del encabezado y se añadieron guía inicial y accesos a
excavación, plazo pactado y obra terminada. La entrega tardía completa la vivienda
y conserva su indicador de retraso; no altera los resultados matemáticos.

Comprobaciones repetidas para esta mejora:

| Comprobación | Resultado observado |
| --- | --- |
| Ruff check / format | Sin errores; 84 archivos con formato válido. |
| Bandit y contratos --check | Sin hallazgos; 7 contratos coinciden. |
| pytest Python 3.14 | 82 aprobadas, 8,54 s. |
| ESLint / Prettier / TypeScript | Sin errores. |
| Vitest | 42 aprobadas en 5 archivos. |
| Playwright, FastAPI real y WebGL2 | 4 aprobadas, 27,8 s; puertos aislados 4273/8101. |
| npm audit / pip-audit del lock | Sin vulnerabilidades conocidas en los avisos consultados. |
| Build para compartir | Completado con VITE_API_BASE_URL=/api/v1. |

Se corrigió el extremo del deslizador: el paso fijo no permitía representar la
última fracción de día. Se usa paso continuo y se ajusta únicamente la diferencia
de serialización del control HTML en el extremo, dentro de precisión de máquina.
El cronograma y las estadísticas conservan su precisión. El indicador no muestra
100 % por redondeo antes de que termine el cronograma; este límite tiene prueba
de interfaz explícita. Las pruebas cubren tanto
el acceso directo a entrega como arrastrar hasta el final y volver a excavación.

Las comprobaciones visuales usan Chromium con SwiftShader. No certifican FPS en
GPU física, cantidades de movimiento de tierra ni viabilidad estructural. Persisten
los avisos ya documentados de Three.Clock, chunk de Three.js y directiva use no memo.

Se revisó además el build servido por el preview existente en 4173, consumiendo
la API por el proxy relativo `/api/v1`. Desde el formulario se calcularon 50.000
réplicas, semilla 12345, Triangular y plazo 74: media 72,94514028 días y cumplimiento
60,188%, iguales a la referencia anterior. La réplica visual dura 66,53371187623638
días. Se verificaron excavación, día 35, entrega, navegación a informe y móvil
390×844, sin errores JavaScript ni desbordamiento horizontal. La marca móvil
permanece en una línea. No se detuvieron los procesos compartidos del usuario.

- [Excavación y movimiento de tierra](images/house-excavation.png).
- [Vivienda terminada](images/house-completed.png).
- [Vista móvil actualizada](images/dashboard-mobile.png).

El PDF descargado desde este análisis sustituye el ejemplo anterior. Mantiene
3 páginas A4; `pdfinfo` identifica autor ConstructSim y `pdftotext` confirma los
pies ConstructSim sin el nombre de la universidad. No hubo cambios de contrato,
commits nuevos ni push. La compilación local ya contiene esta mejora visual.

## Viajes de volqueta y marcha de operarios

Se sustituyeron el camión estático y los operarios sin desplazamiento por módulos
separados de maquinaria, personal, acceso y logística visual. La volqueta llega,
recibe tres cucharadas, sale cargada, bascula la caja para descargar fuera del
predio y regresa vacía por otra carga. Tras el segundo viaje se retira por la calle.
La excavadora y la profundidad del terreno esperan durante el acarreo. Los viajes
son ilustrativos y no representan una estimación de capacidad o productividad.

Los operarios llegan y caminan por rutas, alternan piernas y brazos según distancia,
trabajan y salen escalonadamente por un acceso lateral. El trabajador del andamio
sube cuando dispone de piso y baja antes de retirarlo; después evita las jardineras.
Se añadió una franja peatonal que no atraviesa el acopio de descarga y superficies
de acceso para apoyar el recorrido de ruedas y personas. La posición no se acumula:
pausa, seek y reinicio reconstruyen el mismo estado desde el tiempo absoluto.

Comprobaciones de esta mejora:

| Comprobación | Resultado observado |
| --- | --- |
| ESLint, Prettier y TypeScript | Aprobados. |
| Vitest | 56 pruebas en 6 archivos, aprobadas; última ejecución 2,65 s. |
| Playwright completo con API real | 5 aprobadas, 53,3 s. |
| Repetición de móvil y logística tras ajustar accesos | 2 aprobadas, 26,8 s. |
| npm audit | 0 vulnerabilidades conocidas. |
| Contratos exportados --check | 7 contratos coinciden. |
| Build para compartir con API relativa | Completado; se conservan los avisos previamente documentados. |

Las pruebas de logística verifican carga/descarga, retorno vacío, continuidad de
posición y ruedas, ausencia de intersección del volumen exterior del vehículo con
el hueco, descenso del andamio, continuidad del personal y salida fuera del predio.
Incluyen pausa gráfica (captura de Canvas idéntica), retorno a excavación y casos
sin actividad visual o con hitos instantáneos. Un ajuste de ruta corrigió el giro
junto al hueco; se creó una salida lateral para evitar cruzar el cerramiento.
No se desactivaron validaciones ni se modificaron los resultados del backend.

No se repitieron pytest, Ruff, Bandit ni pip-audit en esta mejora: no se alteraron
archivos ni dependencias Python. Sus resultados anteriores no se presentan como
nuevas ejecuciones. La gráfica se comprobó con WebGL2/SwiftShader, sin certificar
FPS de GPU física ni dinámica real de vehículos, personas o suelos. No se hicieron
commits ni push y se conservaron los servidores del usuario.

Se revisó también la compilación de producción servida por el preview existente
en 4173, usando `/api/v1` y 1.000 réplicas reales. Se guardaron carga, retorno y
salida del personal y se llegó de nuevo a entrega completa, sin errores JavaScript.
El build actualizado queda en `frontend/dist` con URL de API relativa.

- [Volqueta durante la carga](images/volqueta-carga.png).
- [Volqueta de regreso](images/volqueta-regreso.png).
- [Personal saliendo por el acceso](images/personal-salida.png).

## Correcciones de QA del objetivo 06 — 2026-11-28

Se corrigieron los hallazgos de la revisión de requisitos, precisión y reporte.
La evidencia anterior se conserva como historial; los resultados siguientes
corresponden a la revisión `constructsim-v2/lcg32-v1` en Linux local.

- PDF con cuatro páginas: incluye densidad/CDF, integración, umbral y despeje de
  ambos tramos de la inversa triangular, casos degenerados y ejemplo numérico.
  Se extrajo su texto con pdftotext y se inspeccionaron visualmente las páginas
  de deducción y métodos. El documento ahora explica la envolvente Beta y su aceptación.
- Inversa y CDF sin productos intermedios que se anulen en escalas diminutas.
  La varianza no nula que sería subnormal o se perdería como cero se rechaza con
  mensaje de dominio; una muestra constante conserva media exacta y varianza cero.
- Histograma corregido para constantes fraccionarias, con límites no negativos.
- Probabilidades con tres decimales o cotas, sin convertir eventos pequeños en
  cero/certeza por formato. Plazos e inputs del PDF conservan sus decimales.
- Exportación JSON de entradas/resultados; el E2E verifica igualdad con la respuesta
  real del servidor. No es el archivo de importación de escenarios.
- Ejemplo inicial de 74 días y 17 actividades sintéticas. El plazo anterior de
  120 días superaba la cota pesimista de 109 y no permitía observar incumplimientos.

| Comprobación ejecutada | Resultado |
| --- | --- |
| pytest backend/tests -q | 99 aprobadas, 12,29 s. |
| Vitest | 59 aprobadas en 7 archivos. |
| Playwright completo con backend real | 5 aprobadas, 55,7 s. |
| E2E adicional tras añadir tablero móvil calculado | 1 aprobada, 25,2 s; plazo 74,125 sin desbordamiento. |
| Ruff y formato Python | Sin errores; 85 archivos con formato válido. |
| Bandit | Sin hallazgos. |
| ESLint, Prettier y TypeScript | Aprobados. |
| OpenAPI/esquemas exportados --check | 7 coinciden; no cambia el contrato HTTP. |
| Smoke HTTP real | Health, CORS, 1.000 réplicas, PDF y escenarios JSON aprobados. |
| pip-audit con hashes / npm audit | Sin vulnerabilidades conocidas. |
| Build con VITE_API_BASE_URL=/api/v1 | Completado. |

Se repitieron 50.000 réplicas por distribución, con semilla 12345, plazo 74 y
multa 500 USD/día. Los resúmenes completos y estados finales del LCG coinciden
con la referencia anterior: Triangular, media 72,94514028 días y cumplimiento
60,188%; Beta-PERT, media 69,71619549 días y cumplimiento 86,116%. Los tiempos
de núcleo observados fueron 4,555 s y 6,784 s respectivamente; no son una garantía
de rendimiento. Se actualizaron el [PDF de ejemplo](examples/ConstructSim-informe-ejemplo.pdf)
y su [evidencia JSON](examples/ConstructSim-resultados-ejemplo.json) con la ejecución real.

Persisten los avisos de tamaño del chunk Three.js, directiva de react-compiler-runtime
y deprecación THREE.Clock; no impidieron build ni E2E. WebGL se comprobó con
Chromium/SwiftShader, sin certificar GPU física ni móviles reales. No hubo cambios
de dependencias, commits, push ni despliegue; se conservaron los servidores del usuario.
