# Bitácora de Pedro

## Entrega 01: Modelar actividades

**Archivo revisado:** `backend/app/models/activity.py`

**Descripción del trabajo:**
Se recuperó y revisó el modelo `Activity`, encargado de representar las actividades de un proyecto. Se identificaron sus atributos: identificador, nombre, tiempos optimista, más probable y pesimista, actividades predecesoras y clave visual.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se utiliza `dataclass` para representar los datos.
- Se mantiene `frozen=True` para evitar modificaciones de los atributos.
- Se mantiene `slots=True` para limitar los atributos declarados.

**Comprobaciones realizadas:**

- Comando: `python tools/team_workflow.py check-step pedro 1`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**
Esta entrega define únicamente la estructura de una actividad. No realiza cálculos PERT ni validaciones de dependencias; esas responsabilidades corresponden a entregas posteriores.

## Entrega 02: Modelar el contrato

**Archivo revisado:** `backend/app/models/contract.py`

**Descripción del trabajo:**
Se recuperó y revisó el modelo `Contract`, encargado de representar las condiciones del contrato de un proyecto. Se identificaron sus atributos: plazo máximo de ejecución (`deadline`) y penalización económica diaria (`daily_penalty`).

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se utiliza `dataclass` para representar los datos.
- Se mantiene `frozen=True` para evitar modificaciones de los atributos.
- Se mantiene `slots=True` para limitar los atributos declarados.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 2`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**
Esta entrega define únicamente la estructura de los datos del contrato. No calcula penalizaciones ni determina retrasos del proyecto.

## Entrega 03: Modelar el proyecto

**Archivo revisado:** `backend/app/models/project.py`

**Descripción del trabajo:**
Se recuperó y revisó el modelo `Project`, encargado de representar un proyecto completo. Se identificaron sus atributos: identificador, nombre, conjunto de actividades, contrato asociado e indicador de proyecto de demostración.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se reutiliza `Activity` para representar las actividades del proyecto.
- Se reutiliza `Contract` para asociar las condiciones contractuales.
- Se mantiene `dataclass`, `frozen=True` y `slots=True`.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 3`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**
Esta entrega define la estructura del proyecto y sus relaciones. No realiza la validación de actividades ni los cálculos de planificación.

## Entrega 04: Definir resultados de dominio

**Archivo revisado:** `backend/app/models/simulation_result.py`

**Descripción del trabajo:**

Se recuperó y revisó el archivo que contiene las estructuras de intercambio de resultados del proyecto. Se identificaron las clases que representan los resultados de actividades, planificación, configuración de simulaciones, repeticiones, histogramas, resultados generales de Monte Carlo y pruebas estadísticas.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se reutiliza `Activity` para representar las actividades de la simulación.
- Se utiliza `Literal` para limitar las distribuciones a `triangular` y `beta_pert`.
- Se mantienen las estructuras como `dataclass`, con `frozen=True` y `slots=True`.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 4`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Esta entrega define las estructuras para almacenar e intercambiar resultados. No ejecuta las simulaciones ni realiza por sí misma los cálculos estadísticos.

## Entrega 05: Validar el grafo de actividades

**Archivo revisado:** `backend/app/core/scheduling/activity_graph.py`

**Descripción del trabajo:**

Se recuperó y revisó la función `build_activity_graph`, encargada de construir la red de precedencias entre actividades. Se analizaron las validaciones que permiten comprobar que la estructura del grafo sea correcta.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se utiliza `Activity` para representar las actividades.
- Se comprueba que el proyecto tenga al menos una actividad.
- Se validan los identificadores únicos.
- Se evitan las autodependencias y las predecesoras repetidas.
- Se comprueba que todas las actividades predecesoras existan.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 5`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Esta entrega construye y valida la estructura básica del grafo. No realiza la ordenación topológica ni el cálculo de rutas críticas.

## Entrega 06: Ordenar topológicamente la red

**Archivo revisado:** `backend/app/core/scheduling/topological_sort.py`

**Descripción del trabajo:**

Se recuperó y revisó la función `topological_sort`, que utiliza el algoritmo de Kahn para establecer un orden de ejecución de las actividades respetando sus relaciones de precedencia.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se utiliza `heapq` para seleccionar de forma estable las actividades disponibles.
- Se calculan los grados de entrada de cada actividad.
- Se construyen las relaciones entre actividades sucesoras.
- Se detectan las predecesoras inexistentes y los ciclos de precedencias.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 6`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Esta entrega determina el orden topológico de las actividades y detecta ciclos. No calcula las duraciones, holguras ni rutas críticas del proyecto.

## Entrega 07: Calcular PERT y holguras

**Archivo revisado:** `backend/app/core/scheduling/pert.py`

**Descripción del trabajo:**

Se recuperó y revisó la implementación del motor PERT/CPM, encargado de calcular la planificación de las actividades del proyecto. Se analizaron los recorridos hacia adelante y hacia atrás para obtener los tiempos tempranos, tardíos, las holguras y las actividades críticas.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se utiliza una clase abstracta `SchedulingEngine` como contrato del motor de planificación.
- Se prepara la red de actividades mediante `PreparedNetwork`.
- Se utiliza el orden topológico para calcular los tiempos de las actividades.
- Se calculan los tiempos de inicio y finalización tempranos y tardíos.
- Se obtiene la holgura para identificar las actividades críticas.
- Se implementa `PertEngine` para analizar la planificación.
- Se incluyen las fórmulas de duración determinista triangular y Beta-PERT.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 7`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Esta entrega calcula la planificación y una ruta crítica representativa. No enumera todas las rutas críticas empatadas, ya que esa responsabilidad corresponde a la entrega 08.

## Entrega 08: Enumerar rutas críticas empatadas

**Archivo revisado:** `backend/app/core/scheduling/critical_path.py`

**Descripción del trabajo:**

Se recuperó y revisó la función `find_critical_paths`, encargada de encontrar todas las rutas críticas de un proyecto. Se analizó cómo identifica las actividades críticas, construye sus conexiones y utiliza recursividad para enumerar las diferentes rutas con la misma duración total.

**Decisiones:**
- Se conserva la implementación original de la referencia.
- Se reutiliza el grafo de precedencias y el orden topológico.
- Se identifican las actividades críticas mediante los resultados de PERT.
- Se utiliza una tolerancia numérica para comparar los tiempos.
- Se construyen las conexiones entre actividades críticas consecutivas.
- Se utiliza recursividad para enumerar las rutas posibles.
- Se establece un límite máximo de 1000 rutas por defecto para controlar la enumeración.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 8`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Esta entrega enumera las rutas críticas hasta el límite establecido. No realiza nuevamente los cálculos PERT ni las holguras, ya que esas responsabilidades corresponden a la entrega 07.

## Entrega 09: Incorporar actividades del ejemplo

**Archivo revisado:** `data/activities.example.json`

**Descripción del trabajo:**

Se recuperó y revisó el archivo de ejemplo que contiene las 17 actividades correspondientes a la construcción de una vivienda. Se analizaron sus duraciones optimistas, más probables y pesimistas, así como las relaciones de precedencia que determinan el orden de ejecución del proyecto.

**Decisiones:**
- Se conserva la estructura original de la referencia.
- Se utilizan identificadores desde A hasta Q para las actividades.
- Se definen las duraciones optimistas, más probables y pesimistas.
- Se establecen las relaciones de precedencia entre las actividades.
- Se incluyen actividades que pueden ejecutarse en paralelo.
- Se conserva `visual_key` para identificar visualmente cada actividad.
- Se mantiene la actividad Q con duración cero como hito de entrega.
- Se conserva `is_demo` para identificar el archivo como ejemplo.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 9`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Este archivo proporciona los datos de ejemplo para el proyecto. No realiza cálculos PERT ni simulaciones por sí mismo.

## Entrega 10: Incorporar el proyecto de 17 actividades

**Archivo revisado:** `data/project.example.json`

**Descripción del trabajo:**

Se recuperó y revisó el archivo que configura el proyecto académico de construcción de una vivienda. Se analizaron sus datos generales, el plazo contractual de 74 días, la penalización diaria de 500 y la incorporación de las 17 actividades definidas en la entrega 09.

**Decisiones:**
- Se conserva la estructura original de la referencia.
- Se mantiene el identificador `academic-demo`.
- Se define el nombre y la descripción del proyecto.
- Se conserva `is_demo` para identificarlo como ejemplo demostrativo.
- Se establece un plazo contractual de 74 días.
- Se establece una penalización diaria de 500.
- Se incorporan las 17 actividades con sus duraciones y precedencias.
- Se mantiene la actividad Q como hito de entrega con duración cero.

**Comprobaciones realizadas:**
- Comando: `python tools/team_workflow.py check-step pedro 10`
- Resultado: Entrega y dependencias coinciden con la referencia fijada.

**Límites:**

Este archivo define los datos y condiciones del proyecto. No ejecuta por sí mismo los cálculos PERT ni las simulaciones.