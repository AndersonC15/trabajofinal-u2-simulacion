# Reglas del repositorio del equipo

La solicitud vigente autoriza reconstruir la versión original en cincuenta entregas,
diez por integrante. Respetar tools/team-manifest.json. No cambiar archivos de otro
responsable, el manifiesto, los contratos comunes ni estas reglas en una rama personal.

main solo contiene archivos generales. Las ramas personales parten de develop;
sus PR tienen base develop. No usar reset destructivo, force push, cambios de fecha
o identidad de otra persona. No subir secretos, entornos, builds ni node_modules.
Los commits deben describir integración/revisión real de la referencia reutilizada.

Anderson mantiene la escena procedural de Three.js sin Blender ni ampliaciones.
No cambiar resultados científicos, interfaz, geometría o animaciones respecto a
la referencia congelada. Los archivos de aplicación deben coincidir con sus hashes.

Antes de editar, revisar rama, remotos y cambios. Cada persona solo prepara su
entrega con tools/team_workflow.py, revisa, valida y documenta lo ejecutado en su
bitácora. Esperar los PR de dependencias; no incorporar archivos ajenos para avanzar.
Pydantic es la fuente de HTTP; no editar a mano los artefactos generados.
core no importa FastAPI, Pydantic, React, HTTP o una base de datos. No usar Singleton
para RNG ni sustituir los algoritmos por muestreadores de librerías.

Ejecutar controles pertinentes y registrar resultados reales. No omitir pruebas
existentes para aparentar éxito ni declarar el producto completo antes de la
verificación integral. El prompt personal autoriza diez commits y la publicación
de esa rama personal, sin integrar PR ni publicar main/develop por cuenta propia.
