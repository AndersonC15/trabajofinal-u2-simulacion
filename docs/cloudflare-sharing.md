# Compartir una revisión temporal con Cloudflare Tunnel

Se utiliza un solo Quick Tunnel hacia la compilación del frontend. Vite preview
hereda el proxy `/api/v1` hacia FastAPI 127.0.0.1:8000. Para compartir se compila
con VITE_API_BASE_URL=/api/v1; el navegador utiliza el mismo dominio público para
interfaz y API. No se expone un segundo túnel ni se cambia CORS a comodín.

Requisito: cloudflared instalado; se comprobó la versión local 2026.2.0 y la opción
--http-host-header. Los pasos siguientes están preparados para Bash/zsh en Linux.
No crean una cuenta, dominio, servicio persistente, commit o push.

## Tres terminales

Abrir cada terminal desde la raíz del repositorio. Si ya está funcionando el
backend en 8000, conservarlo y omitir el primer arranque. Detener un preview previo
si ocupa 4173. Los servidores deben permanecer abiertos mientras dure la revisión.

Terminal 1, backend:

```bash
source .venv/bin/activate
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Terminal 2, compilación preparada para compartir y servidor preview:

```bash
cd frontend
VITE_API_BASE_URL=/api/v1 npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Antes de abrir el túnel, visitar http://127.0.0.1:4173 y comprobar API disponible.
El proxy se utiliza tanto en dev como en preview. Esta compilación necesita el
preview con proxy; no es un build para subir a un hosting estático sin proxy.
Para volver al build habitual con URL de .env, ejecutar `npm run build` sin la
variable temporal.

Terminal 3, túnel temporal:

```bash
cloudflared tunnel --url http://127.0.0.1:4173 --http-host-header localhost:4173
```

cloudflared imprime una URL HTTPS en trycloudflare.com. Compartir esa URL completa
con los compañeros. `--http-host-header` fija Host hacia el servidor local; no se
deshabilita la validación de hosts de Vite ni se permite cualquier dominio.
El enlace real solo existe después de ejecutar ese comando; aquí no se inventa uno.

## Alcance de la revisión

Mantener computadora encendida, sin suspensión, con Internet y las tres terminales
abiertas. Para cerrar el acceso, Ctrl+C en la terminal del túnel. Cambia la URL al
crear otro Quick Tunnel. Es una herramienta de pruebas, sin garantía de disponibilidad.
No requiere que los compañeros instalen Python/Node ni estén en la misma red.

Quien tenga el enlace podrá entrar: la aplicación no tiene cuentas. Los escenarios
JSON guardados son compartidos en tu servidor. El cupo del backend permite un
cálculo activo y uno en cola; las peticiones adicionales reciben un mensaje de capacidad.
No enviar el enlace automáticamente ni publicar la URL en el repositorio.

Si aparece 502, comprobar que preview sigue en 4173. Si la interfaz indica que
no conecta con API, comprobar FastAPI en 8000 y recompilar con la variable relativa.
Si cloudflared detecta una configuración persistente propia en ~/.cloudflared,
consultar la documentación de Quick Tunnels antes de cambiar archivos de esa cuenta.

Fuentes: [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
y [proxy de Vite preview](https://vite.dev/config/preview-options#preview-proxy).
La ruta y PDF a través del proxy se verifican localmente; no equivale a comprobar
un túnel externo ni la conexión desde otra casa.

## Verificación realizada

Se ejecutaron Prettier, ESLint, TypeScript y build. Se comprobó por HTTP local
que por 4173 funcionan la página, una ruta SPA, health, el proyecto de 17
actividades, un trabajo real de 100 réplicas y su PDF. No se creó un túnel público
ni se verificó un enlace externo en esta preparación. El backend que ya estaba
funcionando en 8000 se conservó; se cerró solo el preview iniciado para la prueba.

Cualquier persona que tenga el enlace podrá utilizar la aplicación, incluidos los
escenarios compartidos del servidor local. Mantener encendida y conectada la
computadora. Ctrl+C en cloudflared cierra el acceso; el hostname cambia al crear
otro Quick Tunnel. Para una dirección permanente, usar un túnel con nombre y
configurar el dominio/acceso correspondiente.

Referencias: [Quick Tunnels de Cloudflare](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
y [proxy de Vite preview](https://vite.dev/config/preview-options#preview-proxy).
