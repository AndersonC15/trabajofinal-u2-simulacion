# Arquitectura y límites de la base

ConstructSim conserva MVC cliente-servidor: React presenta la vista; FastAPI recibe
HTTP; los servicios coordinan casos de uso; el dominio resuelve los cálculos.
La base ejecutable solo contiene inicio de React y salud HTTP. El simulador
terminado se reconstruye mediante las cincuenta entregas del manifiesto.

| Carpeta | Contenido al integrar | Responsable |
| --- | --- | --- |
| backend/app/models | Actividad, contrato, proyecto y resultados de dominio | Pedro |
| backend/app/core/scheduling | Grafo, orden topológico, PERT y rutas críticas | Pedro |
| data | Los mismos ejemplos de actividades y proyecto | Pedro |
| backend/app/core/random | Interfaz y LCG con estado por ejecución | Yandry |
| backend/app/core/distributions | Triangular por inversa y Beta-PERT por aceptación-rechazo | Yandry |
| backend/app/core/validation | Chi-cuadrado, Kolmogorov-Smirnov y rachas | Yandry |
| backend/app/core/simulation y statistics | Réplicas, Monte Carlo y agregados de riesgo | Steven |
| backend/app/controllers, schemas y services | HTTP, validación de contratos, fachada, jobs y PDF | Steven |
| backend/app/repositories y security | JSON local, límites y tratamiento de errores | Steven |
| frontend/src/pages, components, charts | Interfaz, formularios, métricas y navegación | Anita |
| frontend/src/services, schemas y store/workspaceStore.ts | Transporte HTTP y estado del proyecto | Anita |
| frontend/src/simulation3d | Escena, vivienda, maquinaria, rutas y operarios | Anderson |
| frontend/src/types | Tipos y contratos estáticos ya incluidos | Base compartida |
| frontend/src/store/playbackStore.ts y utils/activityProgress.ts | Reloj y progreso incorporados en la entrega 03 | Anita |
| contracts | OpenAPI, esquemas y ejemplos originales congelados | Base compartida |
| tools | Reparto, restauración y verificación de archivos | Base compartida |
| docs/progreso | Bitácora individual de cada entrega real | Cada propietario |

Esta tabla orienta; la lista exacta de archivos está en tools/team-manifest.json.
Por ejemplo, las pruebas backend corresponden a Steven y la prueba de logística
a Anderson. No se comparte la propiedad de un mismo archivo entre personas.

El recorrido final es formulario → cliente HTTP → controlador → servicio/fachada
→ núcleo matemático → respuesta validada → estado frontend → gráficos y escena.
Los repositorios guardan escenarios JSON; el servicio de informes genera PDF.
El núcleo no importa FastAPI, Pydantic, React, HTTP ni una base de datos.

Los contratos comunes evitan que cada rama invente sus propios tipos. Ninguna
persona los cambia en este trabajo: el objetivo es reproducir la referencia
congelada, no ampliar la aplicación. La escena ilustra una réplica; no es un
motor físico ni una fuente de resultados estadísticos.

Las ramas tienen dependencias aunque sus archivos sean distintos. Seguir
plan-integracion.md y esperar los PR necesarios. Las cinco ramas se crean desde
develop; los PR se integran con merge commit hacia develop. main se mantiene
con archivos generales.
