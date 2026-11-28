# Guía de Pedro

Responsabilidad: entidades, red de actividades y motor PERT. Tu rama es `feature/pedro-pert`.
Esta guía tiene diez entregas con archivos exclusivos. Lee primero [la guía común](README.md)
y [el plan de integración](plan-integracion.md). El [prompt personal](prompts/pedro.md)
incluye instrucciones para un asistente y conserva los mismos límites.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/pedro-pert
```

Si la rama ya existe, cambiar a ella en vez de crearla otra vez. Registrar todos
los commits con tu identidad real. El proyecto se reintegra desde una referencia
existente: explicar en cada PR qué se reutilizó y qué se comprobó.

## Diez entregas

### Entrega 01: modelar actividades

Qué revisar y poder explicar: Revisar identificador, precedencias, estimaciones y tipo de distribución de una actividad. Conservar las unidades y el dominio original.

Archivos de esta entrega:

- `backend/app/models/activity.py`

Requisitos previos: ninguna otra entrega.

```bash
python tools/team_workflow.py restore pedro 1 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 1
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 01` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 1
git diff --cached
git commit -m "feat(pert): modelar actividades"
```

### Entrega 02: modelar el contrato

Qué revisar y poder explicar: Explicar plazo contractual y multa diaria en USD. Distinguir un atraso positivo de una entrega en la fecha exacta.

Archivos de esta entrega:

- `backend/app/models/contract.py`

Requisitos previos: pedro:01.

```bash
python tools/team_workflow.py restore pedro 2 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 2
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 02` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 2
git diff --cached
git commit -m "feat(pert): modelar el contrato"
```

### Entrega 03: modelar el proyecto

Qué revisar y poder explicar: Revisar cómo un proyecto agrupa contrato y actividades. Evitar dependencias HTTP o de persistencia en estas entidades.

Archivos de esta entrega:

- `backend/app/models/project.py`

Requisitos previos: pedro:01, pedro:02.

```bash
python tools/team_workflow.py restore pedro 3 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 3
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 03` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 3
git diff --cached
git commit -m "feat(pert): modelar el proyecto"
```

### Entrega 04: definir resultados de dominio

Qué revisar y poder explicar: Distinguir los resultados de una réplica, los agregados Monte Carlo y el plan PERT. Revisar qué información necesita la escena para una cronología real.

Archivos de esta entrega:

- `backend/app/models/simulation_result.py`

Requisitos previos: pedro:03.

```bash
python tools/team_workflow.py restore pedro 4 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 4
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 04` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 4
git diff --cached
git commit -m "feat(pert): definir resultados de dominio"
```

### Entrega 05: validar el grafo de actividades

Qué revisar y poder explicar: Revisar identificadores duplicados, precedencias inexistentes y estructura del grafo. Explicar por qué una red inválida debe rechazarse antes de simular.

Archivos de esta entrega:

- `backend/app/core/scheduling/activity_graph.py`

Requisitos previos: pedro:04.

```bash
python tools/team_workflow.py restore pedro 5 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 5
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 05` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 5
git diff --cached
git commit -m "feat(pert): validar el grafo de actividades"
```

### Entrega 06: ordenar topológicamente la red

Qué revisar y poder explicar: Explicar el orden topológico y cómo detecta ciclos. Este orden permite resolver precedencias antes de calcular fechas.

Archivos de esta entrega:

- `backend/app/core/scheduling/topological_sort.py`

Requisitos previos: pedro:05.

```bash
python tools/team_workflow.py restore pedro 6 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 6
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 06` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 6
git diff --cached
git commit -m "feat(pert): ordenar topológicamente la red"
```

### Entrega 07: calcular PERT y holguras

Qué revisar y poder explicar: Seguir los recorridos hacia delante y hacia atrás, las holguras y la duración PERT. Explicar el tratamiento original de empates e hitos.

Archivos de esta entrega:

- `backend/app/core/scheduling/pert.py`

Requisitos previos: pedro:04, pedro:05, pedro:06.

```bash
python tools/team_workflow.py restore pedro 7 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 7
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 07` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 7
git diff --cached
git commit -m "feat(pert): calcular PERT y holguras"
```

### Entrega 08: enumerar rutas críticas empatadas

Qué revisar y poder explicar: Revisar la enumeración de rutas críticas y los empates. Distinguir la ruta del plan de la criticidad observada entre réplicas.

Archivos de esta entrega:

- `backend/app/core/scheduling/critical_path.py`

Requisitos previos: pedro:07.

```bash
python tools/team_workflow.py restore pedro 8 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 8
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 08` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 8
git diff --cached
git commit -m "feat(pert): enumerar rutas críticas empatadas"
```

### Entrega 09: incorporar actividades del ejemplo

Qué revisar y poder explicar: Revisar la lista de actividades de ejemplo y sus precedencias sin cambiar los datos. Comprobar coherencia con las entidades y el grafo.

Archivos de esta entrega:

- `data/activities.example.json`

Requisitos previos: pedro:08.

```bash
python tools/team_workflow.py restore pedro 9 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 9
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 09` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 9
git diff --cached
git commit -m "feat(pert): incorporar actividades del ejemplo"
```

### Entrega 10: incorporar el proyecto de 17 actividades

Qué revisar y poder explicar: Revisar el proyecto completo de 17 actividades, contrato y configuración de ejemplo. Mantener los mismos valores para que las comparaciones con la referencia sean válidas.

Archivos de esta entrega:

- `data/project.example.json`

Requisitos previos: pedro:09.

```bash
python tools/team_workflow.py restore pedro 10 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step pedro 10
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 10` en `docs/progreso/pedro.md`. Después:

```bash
python tools/team_workflow.py stage pedro 10
git diff --cached
git commit -m "feat(pert): incorporar el proyecto de 17 actividades"
```

## Validación y entrega

Cada restore conserva los bytes originales; no reemplazar métodos ni añadir mejoras.
Antes de registrar un commit, ejecutar los checks de la base y las pruebas del módulo
ya disponibles. Una compilación correcta no prueba por sí sola un algoritmo.
Indicar las pruebas que todavía requieren módulos no integrados, sin omitir las
existentes ni declarar esos casos como aprobados. Al completar dependencias, ejecutar
las suites originales y comparar resultados con la referencia.

Desde la raíz: Ruff check/format sobre backend y tools, pytest backend/tests -q
y verificación parcial del manifiesto. Pedro revisa caminos/empates; Yandry revisa
secuencia, cuantiles y envolvente; Steven ejecuta la suite completa, smoke HTTP,
Bandit, auditoría de dependencias y benchmark de 50.000 réplicas.

Publicar la rama personal y abrir PR hacia develop:

```bash
git push -u origin feature/pedro-pert
```

Pedir revisión a otro integrante y usar merge commit. No hacer push de main/develop
ni integrar tu propio PR sin la revisión acordada. Los diez commits son avances
reales; el historial puede contener también merges para actualizar tu rama.
