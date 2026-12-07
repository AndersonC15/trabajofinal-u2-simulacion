# Bitácora de Steven

Código reutilizado de `ConstrucSIM-Anderson` en `b9724b2b0f6d336746963fba974b21c93ec63707`.

## Entrega 01

Reintegré los siete esquemas HTTP. `activity_schema.py` valida duraciones, identificadores y precedencias con el grafo de Pedro. `project_schema.py` y `scenario_schema.py` aplican las validaciones de proyecto y configuración que se persiste. `simulation_request.py` fija los límites de semilla y réplicas y valida el índice de reproducción. `simulation_response.py` comprueba intervalos, holgura, cumplimiento y coherencia del histograma. `job_schema.py` y `error_schema.py` definen los estados de trabajo y los errores públicos.

- `python tools/team_workflow.py restore steven 1 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 1` confirmaron los archivos originales y la dependencia de Pedro 06.
- `python -m ruff check --no-cache --config backend/pyproject.toml backend/app backend/tests tools` pasó y `python -m ruff format --check --no-cache --config backend/pyproject.toml backend/app backend/tests tools` confirmó 39 archivos con el formato esperado.
- `python -m pytest backend/tests -vv -o faulthandler_timeout=10 -p no:cacheprovider` pasó las 6 pruebas de salud y CORS con Python 3.14.2 fuera del sandbox de Windows. La primera ejecución dentro del sandbox quedó detenida.
- Una comprobación local con `python -` aceptó cinco ejemplos, incluido el proyecto de 17 actividades, y rechazó nueve entradas inválidas. Entre los rechazos se probaron duraciones negativas o desordenadas, autorreferencias, ciclos, semilla como texto, número de réplicas e índice fuera de rango, campos extra e intervalos incoherentes.
- `python -m unittest discover -s tools/tests -v` pasó 9 de 10 casos. Windows devolvió `WinError 1314` al crear el enlace simbólico, también fuera del sandbox.

La verificación OpenAPI completa queda pendiente hasta integrar las rutas originales.

## Entrega 02

Reintegré `middleware.py`, `rate_limit.py` y `resource_limits.py`. El middleware exige JSON cuando corresponde y comprueba tanto el tamaño declarado como los bytes recibidos. Añade cabeceras de seguridad y devuelve un 500 genérico si la respuesta aún no ha empezado. El limitador usa una ventana fija por cliente, con memoria acotada por proceso. Las constantes fijan los máximos de actividades, réplicas y semilla. El cupo de CPU se incorporará con el gestor de trabajos.

- `python tools/team_workflow.py restore steven 2 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 2` confirmaron la coincidencia con la referencia.
- Ruff `check` pasó y `format --check` confirmó 42 archivos con el formato esperado. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` y `TestClient`, monté el middleware sobre una aplicación ASGI local. Comprobé que conserva el cuerpo JSON válido, aplica las cabeceras de seguridad y responde con 400, 413, 415, 429 y 500 en los casos correspondientes. Verifiqué también `Retry-After`, la exclusión de salud, el límite de clientes rastreados y que el mensaje interno de la excepción no llega a la respuesta.

La conexión del middleware con la API original queda pendiente hasta la entrega 09.

## Entrega 03

Reintegré `project_repository.py`, `json_project_repository.py`, `scenario_repository.py` y `project_service.py`. El servicio delega la carga en el repositorio de solo lectura, que valida el proyecto JSON y lo convierte al dominio. Los escenarios guardan configuración validada bajo un ID hexadecimal generado por el servidor. Se escriben primero a un temporal y luego se reemplaza el archivo de destino. El bloqueo es local a la instancia y el límite es de 100 escenarios.

- `python tools/team_workflow.py restore steven 3 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 3` confirmaron la coincidencia con la referencia.
- Ruff `check` pasó y `format --check` confirmó 46 archivos con el formato esperado. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` y directorios temporales, cargué el proyecto original de 17 actividades y verifiqué el plazo y la multa. Comprobé que un JSON inválido o ausente produce `ProjectDataError`. Guardé, reabrí, listé y borré un escenario. Verifiqué que se rechazan IDs inválidos, que no quedan temporales tras guardar y que no se admite un escenario 101.

Las rutas HTTP de proyectos y escenarios quedan pendientes hasta la entrega 09.

## Entrega 04

Reintegré `descriptive.py`, `probability.py`, `penalties.py` y `criticality.py`. El resumen calcula la media en días, la varianza muestral en días cuadrados y la desviación en días. El cumplimiento incluye duraciones iguales al plazo y el intervalo de Wilson es bilateral al 95 %. La multa media usa el atraso sin redondear y el índice de criticidad cuenta todas las actividades críticas de cada cronograma, incluidos los empates.

- `python tools/team_workflow.py restore steven 4 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 4` confirmaron la coincidencia con la referencia.
- Ruff `check` pasó y `format --check` confirmó 50 archivos con el formato esperado. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` verifiqué que las duraciones de 1, 2, 5 y 8 días tienen media 4 y varianza muestral 10. Con plazo de 5 días y 10 USD por día de atraso, obtuve 0,75 de cumplimiento y una multa media de 7,50 USD. También comprobé el intervalo de Wilson, muestras constantes e inválidas, criticidad con empates y rechazo de cronogramas de redes distintas.

Los cuantiles del agregado y la ejecución de réplicas quedan pendientes hasta la entrega 05.

## Entrega 05

Reintegré `replication.py` y `monte_carlo.py`. La réplica consume una muestra por actividad en orden y aplica el planificador a las duraciones obtenidas. El replay reproduce el flujo desde la semilla hasta el índice solicitado. Monte Carlo acumula duraciones, riesgo, criticidad, histograma, CDF y percentiles P05/P50/P90/P95. El progreso se informa cada 500 réplicas y al terminar.

- `python tools/team_workflow.py restore steven 5 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 5` confirmaron la coincidencia con la referencia y las dependencias de Pedro 08 y Yandry 10.
- Ruff `check` y `format --check` pasaron con 64 archivos formateados. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` ejecuté 501 réplicas para cada distribución en el proyecto de 17 actividades. Verifiqué reproducibilidad, cambio de semilla, replay en los índices 0 y 20, progreso 0/500/501, histograma, percentiles, igualdad entre CDF en el plazo y probabilidad de cumplimiento, y rechazo de índices y conteos inválidos.

## Entrega 06

Reintegré `simulation_facade.py` y `validation_service.py`. La fachada inyecta el planificador y crea una estrategia con un LCG nuevo por ejecución. El servicio estadístico usa muestras reales, transforma Triangular y Beta-PERT por su CDF para las pruebas de ajuste y aplica la prueba de rachas a la serie de duraciones. Para una distribución constante marca las tres pruebas como no aplicables.

- `python tools/team_workflow.py restore steven 6 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 6` confirmaron los dos archivos.
- Ruff `check` y `format --check` pasaron con 66 archivos formateados. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` confirmé que PERT, réplica y Monte Carlo comparten resultados coherentes y que una ejecución intercalada con otra semilla no cambia el resultado reproducible. Validé las ramas uniforme, Triangular, Beta-PERT y constante. Contrasté media y varianza uniforme con el LCG y la biblioteca estándar, y comprobé los estados de las pruebas y los límites de las muestras.

## Entrega 07

Reintegré `controllers/dependencies.py` y `services/job_manager.py`. Las dependencias componen PERT, la fachada y el acceso al proyecto de ejemplo. El gestor admite un trabajo activo y uno en espera. El proceso hijo creado con `spawn` informa progreso y resultado por un canal. El gestor cancela o termina el proceso por timeout y conserva una cantidad acotada de trabajos finalizados.

- `python tools/team_workflow.py restore steven 7 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 7` confirmaron los dos archivos.
- Ruff `check` y `format --check` pasaron con 68 archivos formateados. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con un script temporal ejecutado en Windows con Python 3.14, comprobé 60 réplicas en un proceso real, progreso final, capacidad de la cola, cancelación en espera y en ejecución, y cierre del proceso después de cancelar o exceder el timeout. También comprobé el acceso al proyecto de 17 actividades y la construcción de fachadas independientes.

## Entrega 08

Reintegré `report_service.py`. El PDF usa la configuración y el resultado de la misma ejecución. Incluye métricas de riesgo, histograma, CDF, criticidad y el desarrollo de ambos tramos de la inversa triangular. Conserva los decimales de entrada y representa probabilidades pequeñas sin convertirlas en cero ni en certeza.

- `python tools/team_workflow.py restore steven 8 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 8` confirmaron la coincidencia con la referencia.
- Ruff `check` y `format --check` pasaron con 69 archivos formateados. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- Con `python -` generé un PDF desde 1000 réplicas reales. Verifiqué los dos despejes de la inversa, el plazo y las tres duraciones con sus decimales originales, y el formato de probabilidades extremas. Rendericé con `pdftoppm` e inspeccioné las cuatro páginas A4, incluidos los gráficos y la tabla de 17 actividades.

## Entrega 09

Reintegré los seis controladores originales de PERT, proyectos, informes, escenarios, simulaciones y validación. `app/main.py` conecta las rutas bajo `/api/v1`, inicializa trabajos y escenarios en el ciclo de vida de FastAPI y aplica CORS, límites y errores públicos. Incorporé los cuatro scripts de exportación de contratos, smoke HTTP, servidor efímero E2E y benchmark.

- `python tools/team_workflow.py restore steven 9 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 9` confirmaron los 11 archivos originales y la dependencia de Pedro 10.
- Ruff `check` y `format --check` pasaron con 79 archivos formateados. `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 6 pruebas de salud y CORS.
- `python scripts/export_contracts.py --check` verificó los 7 contratos congelados.
- `python scripts/smoke_backend.py` arrancó Uvicorn en loopback y verificó salud, OpenAPI, CORS, el proyecto de 17 actividades, un trabajo de 1000 réplicas, la descarga PDF y el guardado, lectura y borrado de un escenario JSON temporal.

## Entrega 10

Reintegré el workflow de CI, las pruebas originales de integración, seguridad, matemática, contratos e informes, y la documentación con ejemplos e imágenes. Los ejemplos históricos se conservaron como referencia. Las verificaciones de esta entrega se ejecutaron de nuevo en el clon del equipo.

- `python tools/team_workflow.py restore steven 10 --reference ../ConstructSim-referencia` y `python tools/team_workflow.py check-step steven 10` confirmaron los 31 archivos originales. `python tools/team_workflow.py verify-partial` confirmó 44 de las 50 entregas del equipo, incluidas las diez de Steven.
- `python -m pytest backend/tests -q -p no:cacheprovider` pasó las 99 pruebas en 12,42 s con Python 3.14.2 en Windows, fuera del sandbox para permitir los procesos de prueba. Los casos incluyen jobs reales, PDF, escenarios JSON y regresiones numéricas.
- Ruff `check` y `format --check` pasaron con 87 archivos formateados. `python scripts/export_contracts.py --check` verificó 7 contratos y `python scripts/smoke_backend.py` repitió el flujo HTTP real de simulación, PDF y escenarios.
- `python -m bandit -r backend/app -q` terminó con código 0. `python -m pip_audit --strict --require-hashes --disable-pip -r backend/requirements-dev.txt --progress-spinner off` terminó con código 0 y sin vulnerabilidades conocidas, usando una caché de trabajo.
- `python scripts/benchmark_backend.py --deadline 74` ejecutó 50.000 réplicas por distribución. Triangular obtuvo 72,94514028 días de media y 60,188 % de cumplimiento en 4,934 s de núcleo. Beta-PERT obtuvo 69,71619549 días y 86,116 % en 10,605 s. Son mediciones locales del núcleo en el caso académico.
- `python -m unittest discover -s tools/tests -v` pasó 9 de 10 casos localmente. Windows volvió a impedir la creación del enlace simbólico con `WinError 1314`.
