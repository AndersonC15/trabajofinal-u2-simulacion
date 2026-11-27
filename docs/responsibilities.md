# Responsabilidades

Esta tabla asigna responsabilidades a áreas técnicas. No asigna personas ni
presupone que exista un equipo con estos roles.

| Área | Responsabilidad de desarrollo | Evidencia esperada al añadir funcionalidad |
| --- | --- | --- |
| API/backend | Controladores, esquemas, servicios, configuración y futuros repositorios. | Contrato HTTP documentado y pruebas pertinentes. |
| Núcleo de simulación | Generadores, distribuciones, validación, planificación, motor y estadísticas. | Supuestos explícitos y resultados contrastados con casos conocidos. |
| Frontend | Páginas, componentes, cliente HTTP, estado y gráficos. | Build válido y revisión del comportamiento con datos reales. |
| Visualización 3D | Escena, maquinaria, obra, trabajadores y animación. | Correspondencia con el estado del motor y revisión visual. |
| Datos | Ejemplos y futuros mecanismos de persistencia. | Esquemas, restricciones y migraciones cuando se aprueben. |
| Integración | Workflows, dependencias y coherencia de documentación. | Comprobaciones reproducibles en CI. |

Cada cambio debe mantener clara la diferencia entre directorios preparados y
funcionalidad implementada. Los responsables concretos y revisores se definirán
en el proyecto cuando corresponda.
