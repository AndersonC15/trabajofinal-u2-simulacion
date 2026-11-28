# Guía de Anderson

Responsabilidad: escena procedural original, vivienda, excavación, volqueta y operarios. Tu rama es `feature/anderson-3d`.
Esta guía tiene diez entregas con archivos exclusivos. Lee primero [la guía común](README.md)
y [el plan de integración](plan-integracion.md). El [prompt personal](prompts/anderson.md)
incluye instrucciones para un asistente y conserva los mismos límites.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/anderson-3d
```

Si la rama ya existe, cambiar a ella en vez de crearla otra vez. Registrar todos
los commits con tu identidad real. El proyecto se reintegra desde una referencia
existente: explicar en cada PR qué se reutilizó y qué se comprobó.

## Diez entregas

### Entrega 01: definir adaptación y fallback de escena

Qué revisar y poder explicar: Revisar la adaptación de la cronología y el fallback de la escena. El modelo visual representa una réplica del backend y no determina los resultados Monte Carlo.

Archivos de esta entrega:

- `frontend/src/simulation3d/adapters/VisualModelAdapter.ts`
- `frontend/src/simulation3d/scene/SceneErrorBoundary.tsx`

Requisitos previos: ninguna otra entrega.

```bash
python tools/team_workflow.py restore anderson 1 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 1
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 01` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 1
git diff --cached
git commit -m "feat(3d): definir adaptación y fallback de escena"
```

### Entrega 02: sincronizar progreso y excavación

Qué revisar y poder explicar: Explicar cómo se reconstruye el edificio al avanzar o retroceder en el tiempo. Revisar etapas, finalización y fase de excavación.

Archivos de esta entrega:

- `frontend/src/simulation3d/animations/constructionState.ts`

Requisitos previos: anderson:01, anita:03 integrada en develop.

```bash
python tools/team_workflow.py restore anderson 2 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 2
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 02` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 2
git diff --cached
git commit -m "feat(3d): sincronizar progreso y excavación"
```

### Entrega 03: calcular rutas y logística

Qué revisar y poder explicar: Seguir las rutas y estados de carga, salida, descarga y retorno. Revisar la continuidad del movimiento y las rutas peatonales separadas del acopio.

Archivos de esta entrega:

- `frontend/src/simulation3d/animations/siteLogistics.ts`

Requisitos previos: anderson:02.

```bash
python tools/team_workflow.py restore anderson 3 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 3
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 03` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 3
git diff --cached
git commit -m "feat(3d): calcular rutas y logística"
```

### Entrega 04: incorporar primitivas visuales

Qué revisar y poder explicar: Revisar materiales y primitivas geométricas compartidas. Mantener formas, colores y dimensiones de la versión original.

Archivos de esta entrega:

- `frontend/src/simulation3d/scene/primitives.tsx`

Requisitos previos: anderson:03.

```bash
python tools/team_workflow.py restore anderson 4 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 4
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 04` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 4
git diff --cached
git commit -m "feat(3d): incorporar primitivas visuales"
```

### Entrega 05: incorporar la vivienda original

Qué revisar y poder explicar: Revisar cimentación, estructura, paredes, cubierta y acabados de la casa. La vivienda debe verse terminada al completar su cronología original.

Archivos de esta entrega:

- `frontend/src/simulation3d/building/House.tsx`

Requisitos previos: anderson:04.

```bash
python tools/team_workflow.py restore anderson 5 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 5
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 05` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 5
git diff --cached
git commit -m "feat(3d): incorporar la vivienda original"
```

### Entrega 06: incorporar excavadora y terreno

Qué revisar y poder explicar: Seguir el movimiento de brazo/cuchara y la representación del terreno excavado. Conservar la sincronización visual de la carga, sin incorporar simulación física nueva.

Archivos de esta entrega:

- `frontend/src/simulation3d/machinery/Excavator.tsx`
- `frontend/src/simulation3d/scene/ExcavationTerrain.tsx`

Requisitos previos: anderson:05.

```bash
python tools/team_workflow.py restore anderson 6 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 6
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 06` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 6
git diff --cached
git commit -m "feat(3d): incorporar excavadora y terreno"
```

### Entrega 07: incorporar viajes de volqueta

Qué revisar y poder explicar: Revisar el recorrido completo de la volqueta y el acceso al terreno. Comprobar la salida cargada, descarga fuera de obra y vuelta vacía según la lógica existente.

Archivos de esta entrega:

- `frontend/src/simulation3d/machinery/Truck.tsx`
- `frontend/src/simulation3d/scene/SiteAccess.tsx`

Requisitos previos: anderson:06.

```bash
python tools/team_workflow.py restore anderson 7 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 7
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 07` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 7
git diff --cached
git commit -m "feat(3d): incorporar viajes de volqueta"
```

### Entrega 08: incorporar movimiento de operarios

Qué revisar y poder explicar: Revisar marcha, trabajo, andamio y salida de los operarios. Mantener los recorridos originales y la reconstrucción al retroceder.

Archivos de esta entrega:

- `frontend/src/simulation3d/workers/Worker.tsx`

Requisitos previos: anderson:07.

```bash
python tools/team_workflow.py restore anderson 8 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 8
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 08` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 8
git diff --cached
git commit -m "feat(3d): incorporar movimiento de operarios"
```

### Entrega 09: componer la escena original

Qué revisar y poder explicar: Componer iluminación, cámara, terreno, casa, maquinaria y trabajadores originales. No incorporar modelos Blender, GLB ni rediseñar la escena.

Archivos de esta entrega:

- `frontend/src/simulation3d/scene/ConstructionScene.tsx`
- `frontend/src/simulation3d/scene/InfrastructureScene.tsx`

Requisitos previos: anderson:08.

```bash
python tools/team_workflow.py restore anderson 9 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 9
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 09` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 9
git diff --cached
git commit -m "feat(3d): componer la escena original"
```

### Entrega 10: verificar logística y documentar recursos

Qué revisar y poder explicar: Ejecutar las pruebas de logística cuando esté disponible el esquema de Anita. Revisar pausa, seek y finalización; conservar los avisos de licencia y límites gráficos originales.

Archivos de esta entrega:

- `assets/licenses/README.md`
- `docs/3d-guidelines.md`
- `frontend/tests/siteLogistics.test.ts`

Requisitos previos: anderson:09, anita:01.

```bash
python tools/team_workflow.py restore anderson 10 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step anderson 10
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 10` en `docs/progreso/anderson.md`. Después:

```bash
python tools/team_workflow.py stage anderson 10
git diff --cached
git commit -m "feat(3d): verificar logística y documentar recursos"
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

La escena sigue siendo procedural de Three.js. No crear ni descargar BLEND/GLB,
no alterar geometría, rutas o animaciones para hacer una versión diferente y no
introducir físicas. La volqueta, excavadora y operarios deben quedar como en el original.
El reloj y activityProgress pertenecen a Anita 03; esperar su PR y no modificarlos.

Publicar la rama personal y abrir PR hacia develop:

```bash
git push -u origin feature/anderson-3d
```

Pedir revisión a otro integrante y usar merge commit. No hacer push de main/develop
ni integrar tu propio PR sin la revisión acordada. Los diez commits son avances
reales; el historial puede contener también merges para actualizar tu rama.
