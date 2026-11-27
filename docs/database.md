# Persistencia

## Estado actual

No se ha elegido ni conectado una base de datos. No hay ORM, modelos de tablas,
repositorios concretos, migraciones ni una variable `DATABASE_URL` en uso.
`backend/app/models/` y `backend/app/repositories/` están reservados para el trabajo
que se acuerde después de definir las entidades.

`data/activities.example.json` contiene únicamente:

```json
{"activities": []}
```

Es una plantilla vacía para futuros ejemplos. No crea registros, no constituye un
esquema de base de datos y no hay un endpoint de importación.

## Decisiones pendientes

Antes de desarrollar persistencia se deben acordar las entidades y relaciones,
tipos/unidades de sus campos, restricciones de integridad y necesidad de guardar
escenarios, semillas, configuraciones y resultados. Con esos requisitos se podrá
elegir el motor, diseñar migraciones y establecer límites de almacenamiento.

La implementación deberá mantener el acceso a datos en repositorios y evitar
introducir conexiones de base de datos en los algoritmos de `core`.
