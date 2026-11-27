# Requisitos y estado

El único alcance funcional confirmado en esta integración es preparar el árbol
de arquitectura solicitado. La elección de FastAPI y React con Vite es una base
técnica para que los puntos de entrada Python y TSX puedan ejecutarse.

## Incluido

| Requisito | Estado |
| --- | --- |
| Estructura de backend por capas y núcleo de simulación | Creada; solo salud/configuración implementadas. |
| Estructura de frontend y módulos de visualización 3D | Creada; página inicial con estado de API. |
| Configuración local y archivos de dependencias | Incluidos. |
| Plantilla JSON de actividades | Incluida con lista vacía. |
| Documentación y pautas de contribución | Incluidas. |
| Workflows de backend y frontend | Configurados para pushes y PR a `main`/`develop`. |
| Plantillas de issues/PR y Dependabot | Configuradas. |

## Pendiente de definición antes de implementar el dominio

- Entidades, campos, unidades y restricciones de actividades y recursos.
- Método de simulación, generadores permitidos, distribuciones y manejo de semillas.
- Algoritmo de planificación y tratamiento de dependencias/ciclos.
- Métricas, criterios estadísticos y tolerancias para validar resultados.
- Límites de iteraciones, tamaño de escenarios y tiempo de ejecución.
- Motor de base de datos, ciclo de vida y conservación de escenarios/resultados.
- Necesidad de usuarios, roles, permisos y autenticación.
- Tecnología 3D, origen/licencia de assets y relación entre tiempo visual y simulado.
- Requisitos de despliegue y licencia del proyecto.

Estas decisiones no se presentan como funcionalidades existentes. El siguiente
desarrollo debe convertirlas en requisitos verificables y actualizar los contratos.
