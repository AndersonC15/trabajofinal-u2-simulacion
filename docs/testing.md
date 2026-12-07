# Pruebas y verificación

Desde la raíz, con el entorno virtual activado:

```bash
python -m ruff check --config backend/pyproject.toml backend/app backend/tests scripts
python -m ruff format --check --config backend/pyproject.toml backend/app backend/tests scripts
python scripts/export_contracts.py --check
python -m bandit -r backend/app -q
python -m pip_audit --strict --require-hashes --disable-pip -r backend/requirements-dev.txt --progress-spinner off
python -m pytest backend/tests -q
python scripts/smoke_backend.py
```

Si pip-audit no puede escribir su caché en un entorno restringido, añadir
`--cache-dir` con un directorio temporal propio. No omitir la auditoría ni ignorar avisos.

En frontend:

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run contracts:generate
npm run build
npm run audit
npx playwright install chromium
npm run test:e2e
```

Playwright inicia FastAPI 8001 y Vite 4173, con escenarios en una carpeta temporal.
Usa Python de `.venv`; `CONSTRUCTSIM_PYTHON` permite seleccionar otro ejecutable
(CI usa python). Necesita dependencias backend instaladas. Ambos puertos deben estar
libres. Si hay una sesión compartida activa, usar puertos separados sin detenerla:

```bash
CONSTRUCTSIM_E2E_FRONTEND_PORT=4273 CONSTRUCTSIM_E2E_BACKEND_PORT=8101 npm run test:e2e
```

Solo se permiten puertos enteros entre 1024 y 65535 y distintos entre sí. El backend
de prueba conserva CORS limitado al origen de prueba en loopback. CI instala Chromium con `--with-deps`. No requiere cuenta ni servicio externo.

## Cobertura

Backend: secuencia LCG conocida y reproducible; inversa contra cuantiles de SciPy;
constantes sin consumo de RNG; momentos Triangular/Beta; envolvente analítica
contrastada; PERT con empates y holguras conocidas; ciclos; replay; caso constante
exacto; 50.000 réplicas para ambas distribuciones en un caso simétrico analítico;
pruebas estadísticas con muestras no uniformes/ordenadas; contratos y seguridad.

Integración: trabajos reales, PDF, JSON temporal, cupo y rechazo 429, cancelación,
timeout con terminación y health durante carga. Smoke inicia un Uvicorn real,
calcula 1000 réplicas y verifica OpenAPI/CORS, PDF y guardar/cargar/eliminar JSON.
No se confunde TestClient con una conexión HTTP real.

Frontend: contratos compartidos/Zod, ciclo, API/errores, navegación, playback,
hitos y límite de mocks de producción. También verifica entrega puntual, igualdad
exacta del plazo, retraso, retorno a excavación y reconstrucción al retroceder. Los dobles de transporte son exclusivos
de tests unitarios. E2E consume backend real para cálculo, gráfico PERT,
reproducción/pausa/seek en WebGL2, descarga PDF, escenarios/comparación y
validación estadística; también verifica móvil sin desbordamiento y ruta 404.

La prueba gráfica usa Chromium/SwiftShader (WebGL por software). No certifica FPS
en GPU física, compatibilidad Windows o móviles reales. Hay fallback de WebGL,
pero recuperación de contexto y rendimiento en hardware requieren revisión manual.

Las regresiones numéricas contrastan cuantiles y CDF triangular normalizados a
escalas de 1 a 1e-300, incluidos modos en los extremos. Verifican el rechazo de una
varianza no representable, las constantes fraccionarias y los límites no negativos
del histograma. El PDF se verifica con contenido real sin compresión para comprobar
ambos despejes y entradas de más de seis cifras. El E2E usa un plazo fraccionario y
compara el JSON descargado con la respuesta original del servidor, sin alterar números.

Conteos, comandos ejecutados, resultados numéricos de referencia y advertencias
reales están en [verification-report.md](verification-report.md). La configuración
CI se verifica localmente; su ejecución remota requiere el push aún no autorizado.

Para repetir la medición de 50.000 réplicas sobre las 17 actividades, ejecutar
`python scripts/benchmark_backend.py --deadline 74`. La opción `--output` conserva
configuraciones/resultados en un JSON local. Es un benchmark del núcleo; no mide
arranque de workers ni latencia HTTP. El informe contiene las mediciones observadas.

La suite de movimiento visual comprueba la continuidad de las rutas, el volumen
exterior de la volqueta junto al hueco, el retorno vacío, la transferencia de carga,
la espera de excavadora/terreno, el ascenso/descenso del andamio y la salida del
personal fuera del terreno sin cruzar el acopio. También cubre proyectos sin
excavación, hitos instantáneos y reconstrucción al retroceder. El E2E de logística
usa la primera réplica recibida del backend real para recorrer carga, viaje,
descarga, retorno, pausa visual y salida; no reemplaza el transporte HTTP por mocks.
