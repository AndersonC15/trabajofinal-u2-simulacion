# Guía de Yandry

Responsabilidad: LCG, distribuciones y contrastes estadísticos. Tu rama es `feature/yandry-aleatoriedad`.
Esta guía tiene diez entregas con archivos exclusivos. Lee primero [la guía común](README.md)
y [el plan de integración](plan-integracion.md). El [prompt personal](prompts/yandry.md)
incluye instrucciones para un asistente y conserva los mismos límites.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feature/yandry-aleatoriedad
```

Si la rama ya existe, cambiar a ella en vez de crearla otra vez. Registrar todos
los commits con tu identidad real. El proyecto se reintegra desde una referencia
existente: explicar en cada PR qué se reutilizó y qué se comprobó.

## Diez entregas

### Entrega 01: definir la interfaz aleatoria

Qué revisar y poder explicar: Explicar la interfaz que consume una ejecución y cómo se inyecta el generador. Ningún generador se comparte como Singleton entre ejecuciones.

Archivos de esta entrega:

- `backend/app/core/random/random_generator.py`

Requisitos previos: ninguna otra entrega.

```bash
python tools/team_workflow.py restore yandry 1 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 1
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 01` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 1
git diff --cached
git commit -m "feat(random): definir la interfaz aleatoria"
```

### Entrega 02: incorporar el LCG reproducible

Qué revisar y poder explicar: Revisar recurrencia, parámetros, semilla y reproducción de la secuencia LCG. No presentar este generador académico como fuente criptográfica.

Archivos de esta entrega:

- `backend/app/core/random/lcg.py`

Requisitos previos: yandry:01.

```bash
python tools/team_workflow.py restore yandry 2 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 2
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 02` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 2
git diff --cached
git commit -m "feat(random): incorporar el LCG reproducible"
```

### Entrega 03: incorporar inversa y CDF triangular

Qué revisar y poder explicar: Explicar los dos tramos de la inversa triangular y su relación con la CDF. Revisar modos en los extremos y estabilidad en escalas pequeñas.

Archivos de esta entrega:

- `backend/app/core/distributions/inverse_transform.py`

Requisitos previos: yandry:02.

```bash
python tools/team_workflow.py restore yandry 3 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 3
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 03` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 3
git diff --cached
git commit -m "feat(random): incorporar inversa y CDF triangular"
```

### Entrega 04: componer la estrategia triangular

Qué revisar y poder explicar: Revisar la interfaz de estrategia y el uso de la inversa triangular. Identificar el tratamiento de una duración constante sin consumir valores aleatorios.

Archivos de esta entrega:

- `backend/app/core/distributions/distribution_strategy.py`
- `backend/app/core/distributions/triangular_strategy.py`

Requisitos previos: yandry:03.

```bash
python tools/team_workflow.py restore yandry 4 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 4
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 04` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 4
git diff --cached
git commit -m "feat(random): componer la estrategia triangular"
```

### Entrega 05: derivar la envolvente Beta-PERT

Qué revisar y poder explicar: Explicar densidad Beta y cómo se obtiene la envolvente uniforme escalada. Revisar que la constante de envolvente cubra la densidad y no sustituir el método exigido.

Archivos de esta entrega:

- `backend/app/core/distributions/acceptance_rejection.py`

Requisitos previos: yandry:04.

```bash
python tools/team_workflow.py restore yandry 5 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 5
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 05` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 5
git diff --cached
git commit -m "feat(random): derivar la envolvente Beta-PERT"
```

### Entrega 06: incorporar aceptación-rechazo Beta

Qué revisar y poder explicar: Seguir propuesta uniforme, criterio de aceptación y transformación al intervalo de duración. Revisar el conteo de propuestas y el caso constante.

Archivos de esta entrega:

- `backend/app/core/distributions/beta_pert_strategy.py`

Requisitos previos: pedro:04, yandry:05.

```bash
python tools/team_workflow.py restore yandry 6 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 6
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 06` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 6
git diff --cached
git commit -m "feat(random): incorporar aceptación-rechazo Beta"
```

### Entrega 07: incorporar Chi-cuadrado

Qué revisar y poder explicar: Explicar hipótesis, frecuencias observadas/esperadas y decisión de Chi-cuadrado. Distinguir rechazo de hipótesis de una garantía universal de aleatoriedad.

Archivos de esta entrega:

- `backend/app/core/validation/chi_square.py`
- `backend/app/core/validation/common.py`

Requisitos previos: pedro:04, yandry:06.

```bash
python tools/team_workflow.py restore yandry 7 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 7
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 07` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 7
git diff --cached
git commit -m "feat(random): incorporar Chi-cuadrado"
```

### Entrega 08: incorporar Kolmogorov-Smirnov

Qué revisar y poder explicar: Explicar la distancia de Kolmogorov-Smirnov y la decisión correspondiente. Revisar tamaño de muestra y supuestos declarados por la implementación.

Archivos de esta entrega:

- `backend/app/core/validation/kolmogorov_smirnov.py`

Requisitos previos: yandry:07.

```bash
python tools/team_workflow.py restore yandry 8 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 8
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 08` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 8
git diff --cached
git commit -m "feat(random): incorporar Kolmogorov-Smirnov"
```

### Entrega 09: incorporar la prueba de rachas

Qué revisar y poder explicar: Explicar cómo el orden de la muestra afecta las rachas y por qué una muestra ordenada puede fallar. Revisar el tratamiento de valores y casos inválidos.

Archivos de esta entrega:

- `backend/app/core/validation/runs_test.py`

Requisitos previos: yandry:08.

```bash
python tools/team_workflow.py restore yandry 9 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 9
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 09` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 9
git diff --cached
git commit -m "feat(random): incorporar la prueba de rachas"
```

### Entrega 10: componer distribuciones y deducciones

Qué revisar y poder explicar: Verificar la selección de estrategias y leer las deducciones matemáticas originales. Al integrarse las pruebas de Steven, ejecutar los casos analíticos y regresiones numéricas.

Archivos de esta entrega:

- `backend/app/core/distributions/distribution_factory.py`
- `docs/mathematical-model.md`

Requisitos previos: pedro:04, yandry:09.

```bash
python tools/team_workflow.py restore yandry 10 --reference ../ConstructSim-referencia
python tools/team_workflow.py check-step yandry 10
```

Revisar el código y ejecutar las comprobaciones pertinentes. Documentar resultados
reales bajo `## Entrega 10` en `docs/progreso/yandry.md`. Después:

```bash
python tools/team_workflow.py stage yandry 10
git diff --cached
git commit -m "feat(random): componer distribuciones y deducciones"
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
git push -u origin feature/yandry-aleatoriedad
```

Pedir revisión a otro integrante y usar merge commit. No hacer push de main/develop
ni integrar tu propio PR sin la revisión acordada. Los diez commits son avances
reales; el historial puede contener también merges para actualizar tu rama.
