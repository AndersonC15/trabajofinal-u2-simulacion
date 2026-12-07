# Persistencia JSON local

No se utiliza base de datos ni ORM. `JsonProjectRepository` lee y valida el
proyecto sintético desde `data/project.example.json`, con una ruta fija.
`data/activities.example.json` y el ejemplo de contratos mantienen la misma red.

`ScenarioRepository` guarda configuraciones en `data/scenarios/` (ignorado por Git),
o en `CONSTRUCTSIM_SCENARIOS_DIR`, variable exclusiva del operador. Cada archivo
contiene nombre, descripción, configuración, ID aleatorio del servidor y fecha UTC.
El cliente no elige rutas ni nombres de archivo. Solo se admiten IDs hexadecimales
de 24 caracteres. Las escrituras usan un temporal en el mismo directorio y replace
atómico y un bloqueo local coordina lecturas/escrituras; se permiten hasta 100 escenarios por instancia local.

La API permite listar, guardar, recuperar y eliminar. El frontend permite importar
un JSON de exportación de versión 1 (máximo 128 KiB), revalida su configuración y
solo lo guarda en el servidor al pulsar Guardar. Las comparaciones recalculan cada
configuración, en lugar de confiar en métricas importadas.

Los resultados de trabajos están en memoria, hasta diez terminales, y se pierden
al reiniciar. El PDF depende de ese resultado: si ya no existe, se debe recalcular
el escenario. El navegador tampoco persiste automáticamente su estado actual.

Es almacenamiento local para una instancia: no ofrece transacciones entre varias
instancias, control de usuarios ni bloqueo distribuido. Mantener respaldos propios
antes de cambiar la carpeta o borrar escenarios. No editar archivos mientras la
aplicación escribe. Un hosting con disco efímero necesita almacenamiento persistente.
