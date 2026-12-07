# Arquitectura de ConstructSim

## MVC distribuido y capas

Aplicación cliente-servidor implementada. React presenta formularios, resultados,
PERT/Gantt y escena. FastAPI valida HTTP. Los servicios coordinan dominio, workers,
repositorios y PDF; las dataclasses y `core/` realizan los cálculos.

```mermaid
flowchart LR
  UI[React + Zustand + Three.js] -->|JSON| HTTP[Controladores FastAPI / Pydantic]
  HTTP --> Services[Servicios / SimulationFacade]
  Services --> Jobs[JobManager: cola local y proceso spawn]
  Jobs --> Core[LCG / distribuciones / PERT / Monte Carlo / estadísticas]
  Services --> JSON[Repositorios JSON locales]
  Services --> PDF[ReportLab / PDF calculado]
  Core --> Models[Dataclasses independientes]
```

El núcleo no importa FastAPI, Pydantic, HTTP ni almacenamiento. Las dependencias
se componen en `controllers/dependencies.py` y el lifespan de `main.py`. El
planificador recibe duraciones; las estrategias reciben su generador. No hay
Singleton aleatorio ni estado de simulación compartido entre ejecuciones.

## Ejecución real

1. `GET /projects/default` carga 17 actividades sintéticas.
2. Zod valida entradas del formulario y Pydantic revalida el contrato HTTP,
   incluyendo ciclos, límites y finitud.
3. `POST /simulations/jobs` admite una ejecución y devuelve 202 con ID del servidor.
4. JobManager permite un proceso de cálculo y un trabajo en espera. Cada proceso
   usa spawn, su LCG, Strategy y PertEngine. El event loop atiende health/polling.
5. El proceso comunica conteos reales cada 500 réplicas y envía el resultado.
   El servidor termina el proceso al cancelar o superar 120 segundos.
6. React recibe resumen, plan determinista y cronograma de la primera réplica;
   muestra métricas y carga solo ese cronograma en el reloj visual.
7. Replay consume el mismo flujo hasta el índice solicitado. PDF utiliza el
   resultado retenido en el servidor; escenarios JSON conservan configuraciones.

## Contratos y almacenamiento

Pydantic/APIRouter son fuente de verdad. `scripts/export_contracts.py` genera
OpenAPI y esquemas JSON; `npm run contracts:generate` genera los tipos TS.
Zod valida en ejecución. Las fixtures compartidas identificadas como demo permiten
verificar formatos, sin convertirse en respuestas científicas de producción.

El repositorio del proyecto usa una ruta fija. El de escenarios genera IDs,
valida JSON y escribe mediante reemplazo atómico. No hay base de datos ni cuentas.
Los trabajos se retienen en memoria (máximo diez terminales); no sobreviven reinicios.

## Frontend y 3D

Las páginas se cargan bajo demanda. Vite preoptimiza sus dependencias para evitar
recargas de desarrollo al abrir por primera vez una página lazy. El tablero conserva la escena central y carga
Recharts cuando existen resultados. Three.js se separa del bundle inicial.
Zustand distingue configuración, trabajo, resultado y reproducción. Cambiar una
configuración invalida el resultado anterior. `useFrame` lee el reloj; la escena
memorizada evita reconstruir el árbol React con cada avance.

La vivienda y maquinaria son geometrías propias. La escena muestra avance por
`visual_key` y tiempos absolutos del cronograma, permite actividades paralelas,
pausa, seek y reinicio. La representación es ilustrativa, no una simulación física.

## Decisiones y alcance

Se integraron las áreas de los cinco responsables por la solicitud posterior de
completar el proyecto. Se mantuvieron capas y contratos; se añadieron jobs,
escenarios y PDF porque son necesarios para el flujo aprobado. No se añadieron
cuentas, DB, servicios externos, despliegues ni ramas.

Los locks Python tienen hashes y marcadores de plataforma; npm conserva su lock.
TypeScript 5.9.3 respeta peers de las herramientas; React 19 y Fiber 9 son compatibles.
NumPy agrega estadísticas y SciPy aporta funciones auxiliares; los algoritmos
académicos y el muestreo siguen siendo propios.

El cupo CPU es por aplicación. Varias instancias necesitan una cola/límite compartido.
Las operaciones de almacenamiento y PDF son pequeñas y acotadas para uso local.
No se promete capacidad de producción sin pruebas en el hosting elegido.

## Recorrido visual de construcción

La mejora visual integra las áreas de Anderson (escena) y Ana (interfaz), con un
cambio de identidad en el informe de Steven. No modifica contratos HTTP, semilla,
muestreo, probabilidades ni planificación del núcleo.

- `frontend/src/simulation3d/building/House.tsx`: estructura, fachadas con aberturas
  compartidas entre ladrillo/enlucido/pintura, cubierta, ventanas, puerta y acceso.
- `frontend/src/simulation3d/machinery/Excavator.tsx`: carro giratorio, articulaciones,
  cucharón, carga de tierra y partículas de descarga.
- `frontend/src/simulation3d/scene/ExcavationTerrain.tsx`: terreno dividido alrededor
  de la excavación, profundidad variable, relleno de cimentación y acopio de tierra.
- `frontend/src/simulation3d/animations/constructionState.ts`: progreso por actividad
  y poses deterministas; no acumula movimiento entre frames.
- `frontend/src/simulation3d/scene/primitives.tsx`: geometrías compartidas y recorte
  por progreso. `ConstructionScene.tsx` compone edificio, entorno y maquinaria.
- `frontend/src/components/ui/ScenePanel.tsx`: navegación a excavación, plazo y
  entrega, con estado de cumplimiento de la construcción mostrada.

Llegar a la duración total completa la vivienda y retira el equipo provisional,
incluso si el plazo se excedió. El plazo clasifica la entrega como puntual o
retrasada; no cambia el cronograma ni la probabilidad del conjunto. Sin resultados
se muestra el acabado final como vista previa y los controles están deshabilitados.

El movimiento de recursos visuales se separa de la composición de escena:
`animations/siteLogistics.ts` calcula rutas y fases; `machinery/Truck.tsx` y
`workers/Worker.tsx` aplican las poses. `scene/SiteAccess.tsx` aporta calle, acceso
peatonal y descarga externa. La excavadora y el terreno comparten el estado de
acarreo para detener la carga durante los viajes. El reloj sigue siendo único y
solo visual: no se modifican duraciones, precedencias, multas ni muestreo del backend.
