# Seguridad

## Controles presentes

- Configuración local en `.env`, excluida de Git; `.env.example` solo contiene valores públicos.
- CORS con lista explícita de orígenes y sin credenciales. Solo se habilita `GET`.
- Contrato de respuesta de salud validado por Pydantic y comprobado por el cliente.
- Flujos de CI con permiso `contents: read` y dependencias de aplicación con versiones directas fijas.
- Dependabot configurado para proponer actualizaciones de pip, npm y GitHub Actions.

## Límites actuales

No hay autenticación, autorización, gestión de sesiones, limitación de peticiones,
persistencia ni carga de archivos. CORS solo controla el acceso de navegadores a
respuestas; no restringe clientes HTTP ni sustituye permisos. El endpoint de salud
es público y no expone datos sensibles.

La configuración y los servidores de desarrollo son locales. Todavía no se ha
preparado un despliegue para producción ni se ha realizado una auditoría de seguridad.

## Criterios para futuros módulos

- Ningún secreto debe llevar el prefijo `VITE_`: esos valores se publican en el build.
- Validar entradas, unidades y límites de cómputo antes de ejecutar simulaciones.
- Definir controles de acceso antes de almacenar información de usuarios.
- Usar consultas parametrizadas o un ORM al introducir una base de datos.
- Definir TLS, orígenes de despliegue y manejo de secretos al preparar producción.
- Registrar fallos sin incluir credenciales ni información sensible.

Revisar y adaptar estos criterios cuando existan los módulos correspondientes;
no representan controles ya implementados.
