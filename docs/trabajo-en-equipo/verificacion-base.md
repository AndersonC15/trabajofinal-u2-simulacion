# Verificación de la preparación del equipo

## Ajuste vigente: base mínima

La base se redujo después del primer ensayo: se trasladaron playbackStore.ts y
activityProgress.ts a Anita 03. Quedan 90 archivos comunes de referencia y 148
asignados a las cincuenta entregas. Se retiró la prueba adicional base.test.ts,
que cubría la utilidad trasladada; las 59 pruebas originales siguen asignadas.
La base ya no contiene lógica de reproducción o de progreso. Se mantienen
marcadores vacíos para pages, services, hooks y data. Anderson 02 espera Anita 03.

Los resultados que siguen describen el primer ensayo antes de ese ajuste. Las
comprobaciones posteriores del ajuste se registran al final de este documento.


Fecha: 28 de noviembre de 2026. Repositorio de trabajo:
AndersonC15/trabajofinal-u2-simulacion. Referencia terminada:
AndersonC15/ConstrucSIM-Anderson, commit
b9724b2b0f6d336746963fba974b21c93ec63707.

## Alcance comprobado

La preparación se hizo en una copia independiente. La carpeta funcional original
no se vació ni se cambió de rama. Se compararon sus 200 archivos de
aplicación, configuración, contratos, datos y scripts con la referencia: sin diferencias. main tiene seis archivos generales: README,
CONTRIBUTING, LICENSE, .gitignore, .editorconfig y .gitattributes. No tiene backend,
frontend, datos o workflows de aplicación en su árbol actual. Los commits antiguos
siguen en el historial; no se borró ni se reescribió la historia previa del equipo.

La base develop contiene 92 archivos comunes de la referencia y cinco versiones
mínimas explícitas para inicio HTTP, inicio React, estilos y CI. El manifiesto
asigna 146 archivos a cincuenta entregas: diez por persona. Ningún archivo de
implementación pertenece a dos integrantes. Cada persona tiene una bitácora propia.
Las ramas personales y sus diez commits corresponden a los integrantes; no se
fabricaron cincuenta contribuciones bajo sus identidades.

## Resultado de la base

- verify-partial: correcto, 0/50 entregas completas. Es el estado inicial esperado.
- Ruff check y format: correctos, 24 archivos formateados.
- pytest de salud: 6 pruebas aprobadas.
- unittest de las herramientas: 10 pruebas aprobadas; incluyen rechazo de rutas
  fuera del repositorio, propiedad duplicada, referencias alteradas, dependencias
  ausentes, rama incorrecta, archivos ajenos y falta de bitácora.
- ESLint, Prettier, TypeScript y build: correctos.
- Vitest: 1 prueba de la utilidad compartida aprobada.

## Ensayo de reconstrucción completa

En otra copia temporal se incorporaron los cinco lotes en ramas de ensayo y se
integraron con merge. No hubo conflictos de archivos. Esos commits tienen el
propósito explícito de ensayo técnico; no se publican ni se presentan como trabajo
personal de los integrantes. La inspección de dependencias de imports locales
frente al manifiesto no encontró dependencias omitidas entre entregas.

- verify-complete: 50/50, SHA-256 de los 238 archivos originales contemplados.
- Contratos: 7 artefactos verificados mediante export_contracts.py --check.
- Backend: 99 pruebas aprobadas; incluye matemáticas, integración y seguridad.
- Frontend: 60 pruebas aprobadas (59 originales más 1 de la base compartida).
- Playwright: 5 pruebas aprobadas con backend real en 8101 y frontend en 4273.
  Cubren simulación, PERT, escena, PDF, JSON/escenarios, validación, móvil y logística.
- Smoke HTTP real: salud, OpenAPI, CORS, 1000 réplicas, PDF y guardar/cargar/eliminar
  escenario JSON comprobados.
- Ruff, formato Python, Bandit, ESLint, Prettier, TypeScript y build: correctos.
- pip-audit con requisitos y hashes: no encontró vulnerabilidades conocidas.
- npm audit con umbral low: 0 vulnerabilidades reportadas.

La fidelidad cubre aplicación, algoritmos, escena, datos, contratos y pruebas.
Se excluyen siete documentos administrativos/adjunto del repositorio de referencia,
identificados en reference_exclusions. Se reemplazan por las reglas y guías del
nuevo reparto. No hay ampliación Blender ni cambios de comportamiento del producto.

## Límites y advertencias reales

El build conserva las advertencias originales de chunks superiores a 500 kB y
la directiva use no memo de una dependencia. El navegador avisa que THREE.Clock
está obsoleto. No se modificaron versiones o escena para ocultarlas.

Un primer smoke sin permiso para sockets falló por la restricción del entorno;
se repitió con ejecución local permitida y pasó. Un intento de E2E sin indicar la
carpeta del Chromium ya instalado falló al lanzar el navegador, antes de ejecutar
los casos; con PLAYWRIGHT_BROWSERS_PATH=/tmp/constructsim-playwright pasó la suite.
En otras máquinas se instala Chromium siguiendo docs/testing.md, cuando esté integrado.

Playwright usa Chromium con WebGL por software. No certifica rendimiento en GPU
física, todos los móviles, Windows, ausencia de cualquier defecto futuro ni uso
profesional de los resultados. La licencia del proyecto sigue pendiente.
Las auditorías reflejan los avisos disponibles al ejecutar, no una garantía futura.

Estos resultados son locales. No afirman que los workflows hayan pasado en GitHub
ni que existan protecciones de rama configuradas. Las reglas de propiedad reducen
cruces; las dependencias entre módulos requieren seguir el orden de PR documentado.
La copia inicial develop aún no es el simulador completo: las cincuenta entregas
permiten recuperarlo y deben volver a validarse después de su integración real.

## Comprobaciones posteriores de la base mínima

- verify-partial: 0/50, estado inicial correcto; sin algoritmos, escena ni reloj funcional.
- Los 238 hashes de referencia siguen iguales; el reparto ahora es 90 archivos
  comunes y 148 asignados, sin propietarios duplicados ni ciclos entre entregas.
- Se revisaron las importaciones locales directas de los módulos asignados:
  sus dependencias están contempladas en el manifiesto.
- Ruff check/format, las 6 pruebas backend de salud, las 10 pruebas de herramientas,
  ESLint, Prettier, TypeScript y build de la base: correctos.
- La base frontend contiene 0 pruebas funcionales; el workflow lo informa y
  ejecuta npm test en cuanto existen archivos de prueba desde Anita 01.
- Con la referencia reconstruida y el manifiesto actualizado: verify-complete
  informa 50/50 y Vitest aprueba las 59 pruebas originales. La prueba adicional
  del primer ensayo ya no forma parte de la base ni del resultado final.
- Las suites backend completas y E2E del primer ensayo no se repitieron por este
  ajuste de propiedad/documentación: ningún archivo original de aplicación cambió.
