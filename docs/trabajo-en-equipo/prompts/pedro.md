# Prompt de Pedro

Copia este texto en el asistente que utilizarás dentro de tu clon del repositorio del equipo:

```text
Soy Pedro. Debes ayudarme a REINTEGRAR Y REVISAR código existente de ConstructSim,
no a crear una versión diferente ni a atribuirme la autoría original. Trabaja únicamente
en feature/pedro-pert, creada desde origin/develop del repositorio
https://github.com/AndersonC15/trabajofinal-u2-simulacion.git.

Lee AGENTS.md, tools/team-manifest.json, docs/trabajo-en-equipo/README.md,
docs/trabajo-en-equipo/pedro.md y
docs/trabajo-en-equipo/plan-integracion.md antes de editar.
Mi responsabilidad es entidades, red de actividades y motor PERT.
La referencia está en ../ConstructSim-referencia, commit
b9724b2b0f6d336746963fba974b21c93ec63707 del repositorio ConstrucSIM-Anderson.
Si no existe, clónala en esa carpeta; comprueba el commit y no modifiques esa copia.

Quiero DIEZ commits de implementación/integración, uno por cada entrega de mi guía.
Ejecuta restore para cada entrega, lee y explica sus archivos, ejecuta comprobaciones
pertinentes y registra resultados reales en docs/progreso/pedro.md.
Después ejecuta check-step y stage, revisa git diff --cached y crea el commit indicado.
No hagas commits vacíos, no cambies identidades/fechas y no finjas pruebas ejecutadas.
No edites los archivos de otro compañero ni el manifiesto o contratos compartidos.
No añadas BLEND/GLB, ampliaciones, nuevos servicios ni cambios al producto original.
Si falta una dependencia, publica mis avances reales y abre el PR parcial
antes de esperar; si aún no hay avances, informa qué PR falta. No copies archivos
del compañero para eludir la dependencia. Consulta status y continúa desde la
primera entrega pendiente; no dupliques commits de entregas ya realizadas.

Usa mi identidad Git configurada; si falta, solicítame el nombre/correo reales.
El árbol debe estar limpio antes de cada restore. No descartes mis cambios.
Antes de publicar, verifica remote, rama, diff, pruebas disponibles y ausencia de secretos.
Tienes autorización para subir SOLO mi rama personal con git push -u origin
feature/pedro-pert, sin force push. No publiques main/develop, no aceptes PR
ni despliegues servicios. Abre un PR hacia develop si la herramienta está disponible;
en caso contrario dame el enlace de comparación y su descripción exacta.
Tras cada PR parcial integrado, actualiza mi rama con origin/develop mediante merge.
Conserva los diez commits individuales al integrar, sin squash.

Plan de commits:
01. feat(pert): modelar actividades
02. feat(pert): modelar el contrato
03. feat(pert): modelar el proyecto
04. feat(pert): definir resultados de dominio
05. feat(pert): validar el grafo de actividades
06. feat(pert): ordenar topológicamente la red
07. feat(pert): calcular PERT y holguras
08. feat(pert): enumerar rutas críticas empatadas
09. feat(pert): incorporar actividades del ejemplo
10. feat(pert): incorporar el proyecto de 17 actividades

Al terminar, informa hashes de mis diez commits, archivos entregados, pruebas reales,
estado del push/PR y cualquier pendiente. Si hay menos de diez avances porque falta
una dependencia, no declares terminado el trabajo ni rellenes commits artificiales.
```
