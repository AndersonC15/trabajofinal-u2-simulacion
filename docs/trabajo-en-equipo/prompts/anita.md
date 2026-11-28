# Prompt de Anita

Copia este texto en el asistente que utilizarás dentro de tu clon del repositorio del equipo:

```text
Soy Anita. Debes ayudarme a REINTEGRAR Y REVISAR código existente de ConstructSim,
no a crear una versión diferente ni a atribuirme la autoría original. Trabaja únicamente
en feature/anita-frontend, creada desde origin/develop del repositorio
https://github.com/AndersonC15/trabajofinal-u2-simulacion.git.

Lee AGENTS.md, tools/team-manifest.json, docs/trabajo-en-equipo/README.md,
docs/trabajo-en-equipo/anita.md y plan-integracion.md antes de editar.
Mi responsabilidad es interfaz, formularios, estado, gráficos y conexión HTTP.
La referencia está en ../ConstructSim-referencia, commit
b9724b2b0f6d336746963fba974b21c93ec63707 del repositorio ConstrucSIM-Anderson.
Si no existe, clónala en esa carpeta; comprueba el commit y no modifiques esa copia.

Quiero DIEZ commits de implementación/integración, uno por cada entrega de mi guía.
Ejecuta restore para cada entrega, lee y explica sus archivos, ejecuta comprobaciones
pertinentes y registra resultados reales en docs/progreso/anita.md.
Después ejecuta check-step y stage, revisa git diff --cached y crea el commit indicado.
No hagas commits vacíos, no cambies identidades/fechas y no finjas pruebas ejecutadas.
No edites los archivos de otro compañero ni el manifiesto o contratos compartidos.
No añadas BLEND/GLB, ampliaciones, nuevos servicios ni cambios al producto original.
Si falta una dependencia, detente en ese punto y dime qué PR debe integrarse;
conserva mis avances y no copies los archivos del compañero para eludir el bloqueo.

Usa mi identidad Git configurada; si falta, solicítame el nombre/correo reales.
El árbol debe estar limpio antes de cada restore. No descartes mis cambios.
Antes de publicar, verifica remote, rama, diff, pruebas disponibles y ausencia de secretos.
Tienes autorización para subir SOLO mi rama personal con git push -u origin
feature/anita-frontend, sin force push. No publiques main/develop, no aceptes PR
ni despliegues servicios. Abre un PR hacia develop si la herramienta está disponible;
en caso contrario dame el enlace de comparación y su descripción exacta.
Tras cada PR parcial integrado, actualiza mi rama con origin/develop mediante merge.
Conserva los diez commits individuales al integrar, sin squash.

Plan de commits:
01. feat(frontend): validar contratos y precisión visual
02. feat(frontend): incorporar el cliente HTTP
03. feat(frontend): coordinar estado y simulaciones
04. feat(frontend): representar métricas y gráficos
05. feat(frontend): integrar controles del recorrido
06. feat(frontend): incorporar tablero y resultados
07. feat(frontend): editar actividades y validar muestras
08. feat(frontend): gestionar escenarios
09. feat(frontend): descargar PDF y resultados JSON
10. feat(frontend): componer navegación y verificar el frontend

Al terminar, informa hashes de mis diez commits, archivos entregados, pruebas reales,
estado del push/PR y cualquier pendiente. Si hay menos de diez avances porque falta
una dependencia, no declares terminado el trabajo ni rellenes commits artificiales.
```
