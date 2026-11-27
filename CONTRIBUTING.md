# Contribuir a ConstructSim

## Ramas y cambios

- `main`: rama de referencia para entregas revisadas.
- `develop`: integración del desarrollo.
- Crear ramas de trabajo desde `develop`, por ejemplo `feat/activity-validation`
  o `fix/health-status`, y abrir el pull request hacia `develop`.

Este flujo es una convención del repositorio; no configura reglas de protección
en GitHub ni asigna personas a la revisión.

## Preparación

Seguir la instalación de [README.md](README.md). Usar el entorno virtual y las
versiones declaradas de las dependencias. Mantener `package-lock.json` actualizado
mediante npm; CI instala con `npm ci --ignore-scripts`.

## Límites entre módulos

Leer [docs/architecture.md](docs/architecture.md) antes de introducir lógica.
Los controladores manejan HTTP, los servicios coordinan casos de uso y `core`
concentra los cálculos. El frontend consulta contratos publicados por la API.
Los directorios reservados no implican que su funcionalidad ya exista.

Antes de añadir algoritmos de simulación, documentar entradas, unidades,
supuestos, restricciones y resultados esperados. Antes de añadir persistencia o
autenticación, acordar el contrato y actualizar la documentación correspondiente.

## Comprobaciones antes de un pull request

En `backend/`, con el entorno virtual activado:

```bash
python -m ruff check app tests
python -m ruff format --check app tests
python -m pytest
```

En `frontend/`:

```bash
npm run build
```

Añadir pruebas cuando el cambio introduzca comportamiento que deba verificarse.
Describir en el pull request el problema, el comportamiento resultante y las
comprobaciones ejecutadas. Actualizar los contratos si cambian entradas o salidas.
Mantener `.env`, secretos, entornos virtuales y artefactos generados fuera de Git.
