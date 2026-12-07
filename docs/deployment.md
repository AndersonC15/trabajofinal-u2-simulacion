# Despliegue previsto — no ejecutado

Frontend previsto en Vercel; backend previsto en Render. No se han creado servicios,
configurado cuentas ni publicado una aplicación mediante esta tarea.

## Backend

Mantener el checkout completo del repositorio porque el ejemplo vive en data/.
Build desde la raíz: `python -m pip install --require-hashes -r backend/requirements.txt`.
Arranque conceptual en el entorno Linux de Render:
`cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port "$PORT"`.
PORT lo proporciona el hosting; no es un comando para PowerShell local.
Elegir una versión Python 3.12/3.14 que Render confirme disponible al desplegar.

Definir CONSTRUCTSIM_ENVIRONMENT=production y orígenes HTTPS reales en
CONSTRUCTSIM_CORS_ORIGINS. Sin configurarlos, se rechaza el arranque en producción
para no aceptar por accidente el CORS local. Health de plataforma: /health.
TLS se termina en el hosting/proxy; HSTS por sí solo no crea HTTPS.
Revisar proxies confiables, tamaño/timeout de peticiones y política global de tasa.
Monte Carlo ya está activo con cupo local de un proceso y un trabajo en espera.
Si se usan varias instancias, coordinar la cola/límite entre ellas. Configurar una
ruta persistente para escenarios JSON; el disco efímero pierde escenarios al reiniciar.

## Frontend

Root Directory frontend, instalar con npm ci --ignore-scripts, build npm run build,
salida dist. Establecer VITE_API_BASE_URL=https://DOMINIO_REAL_API/api/v1 como
valor de build y VITE_ENABLE_MOCKS=false; el dominio mostrado es un marcador,
no una URL de despliegue existente. Configurar el fallback SPA de todas las rutas
a index.html y verificar navegación directa/recarga.

Configurar en el hosting una CSP con script-src 'self', base-uri 'self',
object-src 'none', frame-ancestors 'none', img-src 'self' data: blob:, font-src 'self',
connect-src 'self' más el dominio HTTPS real del backend y style-src 'self'
'unsafe-inline' para estilos de Canvas/gráficos. Evaluarla con reportes y las
rutas reales antes de aplicarla; el dev server de Vite/HMR requiere una política
distinta. No usar un comodín de orígenes ni copiar un dominio inventado.
Añadir nosniff, referrer-policy y política de permisos en el hosting frontend.

## Lista de aceptación antes de publicar

URLs reales, TLS, CSP probada, CORS, rutas SPA, límites del proxy/CPU, logs sin
secretos, pruebas con WebGL y plan de reversión. El equipo debe autorizar el
servicio concreto y su publicación. No se prometen usuarios concurrentes ni
costos/rendimiento sin mediciones o consultar las condiciones del hosting.

## Revisión temporal con el grupo

Para compartir el servidor de tu computadora mediante un único enlace temporal,
seguir [Cloudflare Tunnel](cloudflare-sharing.md). El frontend preview reenvía
/api/v1 a FastAPI; la compilación usa VITE_API_BASE_URL=/api/v1. Este modo está
preparado para revisión, no crea un hosting permanente ni una URL fija.
