# ConstructSim — base del equipo

Esta rama develop contiene una base ejecutable y contratos compartidos para
reintegrar el proyecto original entre cinco integrantes. Todavía no contiene los
algoritmos ni el tablero terminado. La copia funcional original se conserva aparte.

Empieza por [la guía común](docs/trabajo-en-equipo/README.md), después consulta
[el orden de integración](docs/trabajo-en-equipo/plan-integracion.md) y tu guía personal.
Cada integrante tiene diez entregas: cincuenta commits de revisión e integración
reales, realizados con su identidad, más los commits normales de merge de los PR.
No se fabrica autoría ni se presenta código reutilizado como trabajo nuevo desde cero.

## Arranque de la base

Python 3.12 o 3.14 y Node 24. Desde la raíz:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r backend/requirements-dev.txt
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

En otra terminal, desde la raíz:

```bash
cd frontend
npm ci --ignore-scripts
npm run dev
```

La base muestra una pantalla informativa y expone GET /api/v1/health.
No calcula resultados ficticios. Los contratos estáticos representan el objetivo
final; la exportación OpenAPI se comprueba cuando Steven incorpora la API completa.

## Estado y referencia

```bash
python tools/team_workflow.py status
python tools/team_workflow.py verify-partial
```

La referencia congelada está en ConstrucSIM-Anderson, commit
`b9724b2b0f6d336746963fba974b21c93ec63707`. La integración final comprueba hashes
SHA-256 de los archivos del producto. Configuración y contratos son comunes e inmutables; el reloj visual
lo incorpora Anita en su entrega 03; los archivos de cada entrega tienen un único responsable.

Anderson conserva exactamente Three.js y su escena original. No hay ampliación
de Blender, GLB, físicas, datos reales ni nuevos servicios. La licencia sigue pendiente.
main conserva únicamente README y archivos generales; todos los PR de aplicación
van a develop. La base compartida contiene tipos y contratos de intercambio: no contiene el simulador completo.
