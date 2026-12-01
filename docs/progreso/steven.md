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
