# Contrato de API

## API implementada

URL local: `http://localhost:8000`. Prefijo de rutas de aplicación: `/api/v1`.
Documentación interactiva: `/docs` y `/redoc`. OpenAPI generado: `/openapi.json`.

### GET /api/v1/health

Comprueba que la aplicación HTTP responde. No verifica base de datos, motor de
simulación ni servicios externos, porque todavía no están integrados.

- Autenticación: no requerida.
- Parámetros y cuerpo de entrada: ninguno.
- Respuesta: `200 OK`, `application/json`.

```json
{
  "status": "ok",
  "service": "constructsim-api"
}
```

| Campo | Tipo | Valor |
| --- | --- | --- |
| `status` | string | `ok` |
| `service` | string | `constructsim-api` |

El frontend comprueba estos campos al recibir la respuesta. Los errores de red,
el tiempo de espera de cinco segundos y las respuestas incompatibles se muestran
como API no disponible. La página consulta al montar; no hay sondeo periódico.

## CORS local

Los orígenes permitidos por defecto son `http://localhost:5173` y
`http://127.0.0.1:5173`. Se pueden sustituir mediante
`CONSTRUCTSIM_CORS_ORIGINS`, con una lista JSON. Se permite el método `GET`, sin
credenciales. El middleware atiende solicitudes preflight `OPTIONS`.

## Contratos pendientes

No existen rutas de actividades, simulaciones, resultados, usuarios ni sesiones.
No hay un formato aprobado para errores de dominio, paginación, tareas asíncronas
o eventos de simulación. Definirlos junto con los requisitos correspondientes.

`data/activities.example.json` no se importa ni se valida por esta API.
