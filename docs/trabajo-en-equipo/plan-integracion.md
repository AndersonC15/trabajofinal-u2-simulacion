# Orden de integración y dependencias

Cada persona crea su rama desde el mismo develop preparado. Puede trabajar en
paralelo donde no haya dependencia, y presentar varios PR conservando la rama.
No esperar a cinco PR gigantes al final. El manifiesto comprueba los requisitos
antes de incorporar cada entrega y la CI comprueba propiedad y fidelidad.

| Paso de integración | Entregas | Qué desbloquea |
| --- | --- | --- |
| 1 | Anita 01; Pedro 01–06; Yandry 01–05; Anderson 01–03 | Esquemas frontend, dominio, grafo e interfaces. Son entregas independientes donde no se indica requisito. |
| 2 | PR de Anita 01 y Pedro 01–06 hacia develop | Anderson puede ejecutar sus pruebas; Yandry y Steven reciben el dominio. |
| 3 | Pedro 07–10; Yandry 06–10; Anderson 04–10; Steven 01–04 | PERT, muestreo, escena original y estadísticas. Integrar sus PR conforme completan cada bloque. |
| 4 | PR de Pedro y Yandry completos | Steven puede ejecutar Monte Carlo con algoritmos reales. |
| 5 | Steven 05–10 y su PR completo | API, jobs, PDF, pruebas backend y CI completo. |
| 6 | Anita 02–09, actualizando con los PR requeridos | Cliente, interfaz y controles sobre escena y API existentes. |
| 7 | PR de Anderson completo y PR de Steven completo; Anita 10 | Composición de la aplicación y E2E final. |
| 8 | PR final de Anita; revisión conjunta de develop | Verificación exacta de archivos, suite completa y aplicación original reconstruida. |

Una fila permite desarrollar código; el requisito solo se considera disponible
cuando el PR necesario está integrado en develop y la rama personal se actualiza.
No copiar archivos ajenos para sortear una dependencia. No integrar develop en main
durante esta etapa: main permanece con archivos generales.

Los contratos y configuraciones comunes están congelados en la base. Solo Anita
compone App/rutas/controles y solo Steven compone la entrada de FastAPI. Anderson
solo modifica simulation3d, su prueba de logística y documentación de recursos.
Los archivos tienen un único propietario, comprobado mediante el manifiesto.

La integración exacta se comprueba con SHA-256. Se excluyen los documentos de
gobierno anteriores y el adjunto WhatsApp, detallados en reference_exclusions;
no son cambios de algoritmo, interfaz o escena. La aplicación y sus pruebas originales
deben coincidir con la referencia. Las guías, bitácoras, manifiesto y controles del
equipo son documentación/herramientas adicionales, no ampliaciones del producto.
