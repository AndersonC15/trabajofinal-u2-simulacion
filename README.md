# ConstructSim

Simulador académico de PERT estocástico y riesgo contractual de construcción.
Universidad Nacional de Loja · Simulación · Unidad 2 · quinto ciclo.

## Estado del proyecto

Aplicación local implementada: LCG propio, Triangular por inversa, Beta-PERT por
aceptación-rechazo, PERT/CPM por réplica, hasta 50.000 réplicas, estadísticas,
riesgo, comparación, escena 3D, escenarios JSON e informe PDF. El tablero sigue
la referencia visual proporcionada, con geometría Low Poly propia e interactiva.

El ejemplo contiene 17 actividades sintéticas A–Q, plazo de 74 días y multa de
500 USD/día. No son datos de una constructora. Las cifras se calculan; no se fijaron
los porcentajes de la captura. El plazo inicial permite explorar incumplimientos;
con las mismas actividades, 120 días supera la cota pesimista de 109 días y produce
riesgo cero dentro del modelo. Es un escenario didáctico, no un contrato real calibrado.

Para empezar: abre el tablero, revisa las actividades y ejecuta la simulación con
las 50.000 réplicas iniciales. Consulta Resultados para comparar criticidad y plan;
en Informe descarga el PDF con la deducción triangular y el JSON con entradas y
resultados sin redondeo adicional. El formato visual usa tres decimales para las
probabilidades y conserva los decimales del plazo.

Todos los cambios de esta implementación permanecen en el directorio de trabajo.
No se creó un commit, rama, servicio externo ni despliegue, ni se hizo push.
La rama existente es `develop`; esto no significa que se haya publicado el trabajo.

## Inicio rápido

Python 3.12 o 3.14 y Node 24.15+ de la rama 24. Locks completos y hashes incluidos.
Entorno verificado y resultados de pruebas: [informe](docs/verification-report.md).
No se necesita Blender, Docker, cuenta externa ni base de datos.

Desde la raíz, Bash/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes -r backend/requirements-dev.txt
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

PowerShell/Windows (comandos preparados, no probados en Windows):

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --require-hashes -r backend/requirements-dev.txt
Set-Location backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

En otra terminal, desde la raíz:

```bash
cd frontend
npm ci --ignore-scripts
npm run dev
```

Abrir http://localhost:5173. API http://localhost:8000/health y documentación
http://localhost:8000/docs. Vite usa puerto fijo 5173 para coincidir con CORS.
Si ya están instaladas las dependencias, basta ejecutar los dos servidores.

## Uso

1. En **Actividades (PERT)** edita tiempos, precedencias, semilla, distribución,
   réplicas, plazo y multa; pulsa **Aplicar cambios**. El ejemplo trae 50.000 réplicas.
2. Pulsa **Ejecutar simulación**. El progreso refleja réplicas terminadas; se puede cancelar.
3. En **Tablero** reproduce, pausa, avanza o desplaza la réplica. La cámara permite
   girar y acercar la obra; su reloj no altera el cálculo.
4. Consulta la red PERT/Gantt, distribución de duraciones, cumplimiento, P90,
   intervalo Wilson al 95%, criticidad de cada actividad y multa esperada.
5. **Simulación Monte Carlo** recupera cualquier réplica por índice o compara las
   dos distribuciones. **Validación estadística** ejecuta Chi-cuadrado, KS y rachas.
6. **Escenarios** guarda/carga/elimina JSON locales, importa/exporta y compara
   hasta tres configuraciones. **Informe** descarga el PDF con la deducción matemática
   y el JSON con las entradas y resultados de la ejecución actual.

Los escenarios conservan entradas, no resultados. Al recargar el navegador se
carga el ejemplo; los JSON guardados siguen en el servidor local. Los resultados
están en memoria hasta reiniciar el backend o superar diez ejecuciones retenidas.

## Compartir temporalmente con el grupo

La [guía de Cloudflare Tunnel](docs/cloudflare-sharing.md) permite compartir
interfaz y API con un solo enlace HTTPS temporal desde esta computadora. Incluye
los tres comandos de arranque; el túnel público lo inicia el usuario.

## Arquitectura

MVC distribuido: React es la vista; FastAPI recibe HTTP; servicios coordinan
modelos y núcleo matemático independiente. `core/` no conoce FastAPI, Pydantic,
React ni persistencia. Cada ejecución dispone de generador y proceso propios.

```text
backend/app/
  models/ controllers/ services/ schemas/ repositories/ security/ config/ exceptions/
  core/random/ distributions/ validation/ scheduling/ simulation/ statistics/
backend/tests/                 # unitarias, integración, seguridad y fixtures
frontend/src/
  components/ pages/ charts/ services/ store/ hooks/ types/ schemas/ utils/
  simulation3d/                # vivienda, maquinaria, trabajadores y entorno
contracts/                    # OpenAPI, JSON Schema y ejemplos compartidos
data/                         # ejemplo y escenarios locales ignorados por Git
assets/                       # fuentes Blender opcionales y registro de licencias
docs/ scripts/ .github/        # documentación, automatización y CI
```

Backend: FastAPI, Pydantic, NumPy/SciPy auxiliares y ReportLab. Frontend: React,
TypeScript, Vite/Tailwind, Three.js/Fiber/Drei, Zustand, Recharts, React Flow y Zod.
Los muestreadores y algoritmos exigidos son propios; NumPy/SciPy no los sustituyen.

## Configuración

Sin `.env` funcionan los valores locales. Para personalizar, copia `.env.example`
a `.env` en la raíz; backend y Vite lo leen allí. No guardar secretos en `VITE_*`.

| Variable | Valor por defecto / efecto |
| --- | --- |
| CONSTRUCTSIM_ENVIRONMENT | development; admite test y production. |
| CONSTRUCTSIM_CORS_ORIGINS | JSON con localhost y 127.0.0.1, puerto 5173. |
| CONSTRUCTSIM_MAX_REQUEST_BYTES | 131072 bytes reales por petición. |
| CONSTRUCTSIM_REQUESTS_PER_MINUTE | 120 por IP y proceso. |
| CONSTRUCTSIM_MAX_TRACKED_CLIENTS | 4096 clientes temporales. |
| CONSTRUCTSIM_RATE_LIMIT_ENABLED | true; pruebas aisladas pueden desactivarlo. |
| CONSTRUCTSIM_SCENARIOS_DIR | data/scenarios, ruta controlada por el operador. |
| VITE_API_BASE_URL | http://localhost:8000/api/v1, valor público de build. |

Producción exige orígenes HTTPS y deshabilita Swagger/OpenAPI. No hay despliegue
configurado por esta tarea. Los mocks heredados son fixtures de desarrollo; las
pantallas operativas consumen la API real.

## Verificación y contratos

Comandos completos y cobertura en [docs/testing.md](docs/testing.md). Para regenerar
contratos tras cambiar Pydantic:

```bash
python scripts/export_contracts.py
cd frontend
npm run contracts:generate
```

CI está preparado; no se ejecutó remotamente porque no se publicó el trabajo.
No editar a mano OpenAPI, JSON Schema ni tipos generados.

## Equipo y documentación

| Responsable | Módulos |
| --- | --- |
| Yandri | LCG, distribuciones y validación estadística. |
| Pedro | Modelos, red y PERT/CPM. |
| Steven | Monte Carlo, estadísticas, API, persistencia y seguridad. |
| Anderson | Escena 3D y assets. |
| Ana | Formularios, navegación, gráficos y estado frontend. |

Esta entrega integra transversalmente los módulos por solicitud expresa del usuario.
Las responsabilidades se conservan para revisión y mantenimiento.

[Arquitectura](docs/architecture.md) · [Modelo matemático](docs/mathematical-model.md) ·
[API](docs/api-contract.md) · [Seguridad](docs/security.md) ·
[Persistencia](docs/database.md) · [Guía 3D](docs/3d-guidelines.md) ·
[Responsabilidades](docs/responsibilities.md) · [Backlog](docs/backlog.md) ·
[Contribuir](CONTRIBUTING.md) · [Verificación](docs/verification-report.md).

## Compartir con el grupo

Para revisión temporal por Internet, ver [Cloudflare Tunnel](docs/cloudflare-sharing.md).
La guía usa un enlace para interfaz y API y mantiene el proyecto en tu computadora.

## Vista y ejemplo de informe

[Tablero calculado](docs/images/dashboard.png) · [Vista móvil](docs/images/dashboard-mobile.png) ·
[PDF de ejemplo real](docs/examples/ConstructSim-informe-ejemplo.pdf). Estas capturas
usan 50.000 réplicas y plazo 74 días; los datos iniciales siguen siendo sintéticos.

## Límites

Duraciones independientes y recursos suficientes, sin física de ingeniería ni
calibración con obra real. WebGL requiere navegador compatible; el rendimiento
en GPU física y Windows no está certificado. Una instancia admite un cálculo y
uno en cola, con 120 segundos de timeout; no coordina cupos entre varias instancias.
Sin cuentas ni aislamiento entre usuarios: uso local académico. Publicar requiere
revisar hosting, TLS, acceso y almacenamiento persistente. `LICENSE` preexistente
sigue vacío: el equipo debe elegir la licencia antes de distribuir el código.

### Recorrido de la obra en 3D

El tablero presenta una vista previa del acabado final. Tras ejecutar la simulación,
usa **Reproducir**, **Ver excavación**, **Ver plazo pactado** o **Ver obra terminada**.
Puedes retroceder con el control de tiempo o seleccionar una fase. La excavación
muestra cucharón, carga/descarga y descenso del terreno; la vivienda incorpora
fachadas acabadas, cubierta, ventanas y acceso. La entrega retira el equipo de obra.

Una vivienda que termina tarde también se completa visualmente y muestra su retraso.
La escena representa una réplica; la probabilidad usa todos los escenarios calculados.
El porcentaje del recorrido mide tiempo transcurrido, no avance físico certificado.

Ver [excavación](docs/images/house-excavation.png),
[vivienda terminada](docs/images/house-completed.png) y
[organización del código 3D](docs/3d-guidelines.md).

La volqueta ahora recibe la tierra de la excavadora, sale a descargar y vuelve
vacía para otra carga. **Ver excavación** reproduce ese ciclo lentamente.
**Ver salida del personal** permite observar cómo los operarios caminan hacia el
acceso; el trabajador del andamio también sube y baja por su recorrido. La pausa y
el retroceso conservan la coherencia de cargas, posiciones y pasos. Los viajes
son representación visual, sin cambiar los resultados del análisis de plazos.
