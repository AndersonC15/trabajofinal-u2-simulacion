# Estado y trabajo posterior

## Implementado en local

| Responsable | Entrega integrada |
| --- | --- |
| Yandri | LCG, inversa Triangular, rechazo Beta-PERT, Chi-cuadrado/KS/rachas. |
| Pedro | Red editable, DAG, PERT/CPM, holguras, críticos y rutas con empates. |
| Steven | Réplicas, replay, 50.000 MC, estadísticas, multas, jobs, API y PDF. |
| Anderson | Vivienda Low Poly de dos plantas, maquinaria, trabajadores y entorno sincronizados. |
| Ana | Tablero, formularios, PERT/Gantt, gráficos, escenarios JSON, validación e informe. |
| Todos | Contratos generados, locks, controles, pruebas y documentación. |

La solicitud de completar el proyecto autorizó esta integración transversal. Las
funciones ya no devuelven 501 por estar pendientes. Ver verificación antes de
atribuir evidencia a una plataforma no ensayada.

## Pendientes fuera de la implementación local

| ID | Responsable | Trabajo / aceptación |
| --- | --- | --- |
| C01 | Equipo | Revisar datos sintéticos y justificar/calibrar tiempos con fuentes de obra si se exige uso real. |
| C02 | Equipo | Elegir y rellenar LICENSE; no se inventó una licencia por el usuario. |
| A01 | Anderson | Medir FPS/memoria en GPU física integrada y móviles reales; revisar contexto WebGL perdido. |
| C03 | Equipo | Ejecutar instalación y suite en Windows si se usará esa plataforma. |
| S01 | Steven | Si se publica multiusuario: acceso, almacenamiento durable y cupos compartidos/proxy. |
| C04 | Equipo | Autorizar GitHub/hosting concreto, revisar CI remoto, protección de ramas y despliegue. |
| A02 | Anderson | Opcional: reemplazar geometrías por assets/Blender con licencia registrada. |

Ninguna tarea pendiente impide usar el flujo académico local. No se crearon
ramas personales ni servicios externos; no hay push o despliegue autorizado.

## Mejoras posteriores completadas

- [x] Vivienda con cuatro fachadas acabadas y aberturas de puertas/ventanas.
- [x] Excavación articulada, cucharón cargado, descarga y terreno con profundidad.
- [x] Marca ConstructSim y controles de excavación, plazo pactado y entrega.
- [x] Estado de entrega puntual/retrasada separado del acabado de la vivienda.

- [x] Volqueta con carga sincronizada, ida, descarga, retorno vacío y retiro final.
- [x] Operarios con marcha, recorridos, ascenso/descenso de andamio y salida visible.
- [x] Acceso peatonal separado del acopio y controles de reproducción lenta.
- [x] Pruebas de continuidad, recorrido exterior al hueco, carga y reversibilidad.

## Correcciones posteriores a la auditoría del objetivo 06

- [x] Deducción completa de la inversa triangular por tramos dentro del PDF.
- [x] Inversa y CDF estables para productos diminutos; regresiones por escala y extremos.
- [x] Varianza exacta cero para constantes; error explícito si la escala no es representable.
- [x] Histogramas sin límites negativos para constantes fraccionarias.
- [x] Porcentajes con tres decimales y cotas; plazo e inputs del PDF sin pérdida visual de decimales.
- [x] Descarga JSON de entradas y resultados con la precisión original del cálculo.
- [x] Ejemplo inicial de 74 días, manteniendo la procedencia sintética y los límites del modelo.

Estos cambios integran distribuciones (Yandri), estadísticas/informe (Steven),
datos de ejemplo (Pedro) e interfaz (Ana) para corregir los hallazgos de QA.
No modifican la escena 3D ni introducen servicios o almacenamiento adicionales.
