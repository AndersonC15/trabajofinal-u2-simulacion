# Guía común de las cincuenta entregas

Trabajamos en trabajofinal-u2-simulacion. ConstrucSIM-Anderson es la referencia
terminada, fijada al commit b9724b2b0f6d336746963fba974b21c93ec63707. Esta tarea es
revisión e integración por módulos de código existente. No representa una autoría
nueva desde cero. Cada integrante conserva su identidad y registra validaciones reales.

## Preparación personal

Usar una carpeta distinta de la copia funcional del usuario:

```bash
git clone https://github.com/AndersonC15/trabajofinal-u2-simulacion.git ConstructSim-equipo
git clone https://github.com/AndersonC15/ConstrucSIM-Anderson.git ConstructSim-referencia
cd ConstructSim-equipo
git switch develop
git pull --ff-only origin develop
git status
git config --get user.name
git config --get user.email
```

Cada persona configura su nombre y correo reales si no están definidos. El repositorio
de referencia es solo de consulta; no se cambian sus archivos ni sus remotos.
Crear la rama de la tabla, desde develop, y consultar la guía/prompt personal.

Consulta también [la arquitectura de la base](arquitectura-base.md) y
[el informe de verificación](verificacion-base.md).

## Reparto

| Integrante | Rama | Guía | Prompt |
| --- | --- | --- | --- |
| Anita | `feature/anita-frontend` | [Anita](anita.md) | [Prompt](prompts/anita.md) |
| Yandry | `feature/yandry-aleatoriedad` | [Yandry](yandry.md) | [Prompt](prompts/yandry.md) |
| Pedro | `feature/pedro-pert` | [Pedro](pedro.md) | [Prompt](prompts/pedro.md) |
| Steven | `feature/steven-monte-carlo-api` | [Steven](steven.md) | [Prompt](prompts/steven.md) |
| Anderson | `feature/anderson-3d` | [Anderson](anderson.md) | [Prompt](prompts/anderson.md) |

## Qué comparte la base

Estructura de carpetas, entornos con hashes/lock, endpoint de salud, inicio React,
contratos estáticos y tipos generados. El reloj de reproducción y la utilidad de
progreso NO están implementados en la base: Anita los incorpora en su entrega 03.
Anderson espera ese PR antes de su entrega 02 y después consume esas utilidades sin
modificarlas. Los algoritmos, pantallas y escena llegan mediante las cincuenta entregas.

## Ciclo de una entrega

1. Consultar el manifiesto y el orden de PR. Tener el directorio de trabajo limpio.
2. Ejecutar restore para traer solo los archivos de la entrega desde la referencia.
3. Leer y entender cada archivo; revisar su contrato, límites y dependencias.
4. Ejecutar las comprobaciones disponibles y las pruebas que corresponden al módulo.
5. Escribir en la bitácora personal qué se revisó, comandos, resultados y pendientes reales.
6. Ejecutar check-step y stage; revisar git diff --cached y registrar el commit indicado.
7. Repetir hasta el punto de PR. Publicar la rama personal, pedir revisión y esperar dependencias.

restore no hace commits, no cambia identidades y no publica nada. Rechaza ramas
equivocadas, cambios pendientes, una referencia distinta y dependencias no integradas.
stage rechaza archivos ajenos o cambios de código que no coincidan con la referencia.
Cada commit necesita cambios de implementación, no solo una bitácora o un archivo vacío.

La tabla de cada guía contiene exactamente diez entregas. Hacer una por una y leer
su código; no ejecutar diez commits vacíos o cambiar fechas para inflar el historial.
Los merges pueden añadir commits adicionales: diez se refiere a las entregas de cada persona.

## PR y actualización

```bash
git push -u origin NOMBRE_REAL_DE_TU_RAMA
```

Abrir un pull request con base develop y la rama personal como compare. Explicar
qué se reintegró, la referencia utilizada, las pruebas y sus límites. Usar Create a
merge commit para conservar los commits; no squash. No borrar la rama personal
si todavía quedan entregas. No exigir historial lineal si se conservan merge commits.
La configuración de protección requiere acceso del administrador; esta base no
afirma que se hayan activado reglas en GitHub.

Tras integrar un PR, con el árbol limpio:

```bash
git fetch origin
git merge origin/develop
```

Hacerlo desde la rama personal. Resolver los conflictos con el responsable, sin
force push. La propiedad exclusiva reduce los cruces, pero no garantiza que cualquier
cambio futuro esté libre de conflictos o que no existan dependencias semánticas.

## Comprobación final

```bash
python tools/team_workflow.py verify-complete
python scripts/export_contracts.py --check
python -m pytest backend/tests -q
python scripts/smoke_backend.py
```

Además, ejecutar Ruff, Bandit, pip-audit y los checks frontend (lint, formato,
TypeScript, Vitest, build, npm audit y Playwright). El workflow final original se
activa con las últimas entregas de Steven y Anita. Antes, el CI comprueba la base
y los módulos realmente presentes, sin marcar pruebas ausentes como aprobadas.

La referencia tiene 99 pruebas backend y 59 frontend. La base inicial solo tiene
las 6 pruebas backend de salud; las pruebas frontend llegan desde Anita 01. Los cinco E2E consumen un backend real.
Esos resultados se vuelven a comprobar al reconstruir, no se heredan de palabra.

No se añaden modelos Blender. Pausa, seek, edificio completo, excavación, viajes
de volqueta y salida de operarios deben conservar el comportamiento original.
La geometría ilustra una réplica; no constituye física de obra ni modifica Monte Carlo.

La base frontend se verifica con lint, formato y build (incluye TypeScript). No
contiene pruebas funcionales frontend todavía; CI lo informa expresamente y ejecuta
todas las pruebas disponibles desde que se incorpora la primera entrega de Anita.
