# Requisitos y alcance implementado

Proyecto académico de la Universidad Nacional de Loja: objetivo 06, PERT
estocástico y probabilidad de incumplimiento contractual.

| Requisito | Implementación |
| --- | --- |
| Red de 15–20 actividades | Ejemplo de 17, editable; referencias y ciclos validados. |
| Triangular por inversa | Implementación propia por tramos, extremos y constantes. |
| Deducción en el informe | PDF con CDF, umbral, despeje de ambos tramos, extremos y ejemplo. |
| Beta-PERT por método permitido | Rechazo con propuesta uniforme y envolvente analítica. |
| PERT en cada réplica | Topología, tiempos, holguras y todos los críticos. |
| 50.000 réplicas | Admite 2–50.000, proceso aislado, progreso y cancelación. |
| Probabilidades y estadísticos | Media, varianza N−1, desviación, histograma y criticidad. |
| Comparación determinista/estocástica | Medias por distribución, ruta y criticidad calculadas. |

Mejoras del equipo: LCG propio reproducible; Chi-cuadrado, KS y rachas;
multas; comparación entre distribuciones; escena 3D Low Poly sincronizada;
formularios, escenarios locales JSON y PDF. No se atribuyen al docente requisitos
adicionales distintos del documento proporcionado.

El usuario aprobó vivienda de dos plantas y geometría propia con excavadora,
grúa, camión, trabajadores y entorno, persistencia JSON, informe PDF y ejecución
solo local. Esto autoriza completar los algoritmos que la inicialización dejaba
pendientes. La captura orienta el diseño y no impone cifras científicas.

El contrato admite 1–20 actividades para casos unitarios pequeños; la entrega
académica debe conservar 15–20. No incluye físicas de obra, IA, pagos, cuentas,
DB, Docker obligatorio, assets descargados ni publicación automática.

Datos de ejemplo sintéticos, duraciones independientes y recursos suficientes.
El escenario inicial usa 74 días para explorar incumplimientos. Los porcentajes
visuales no ocultan eventos pequeños como cero o certeza; el informe ofrece PDF
y evidencia JSON con los valores del cálculo. Las escalas cuya varianza no puede
representarse con precisión generan un error explícito.
Licencia del código, validación con datos reales y hosting quedan a decisión del
usuario/equipo. Ver backlog y reporte de verificación para los límites comprobados.
