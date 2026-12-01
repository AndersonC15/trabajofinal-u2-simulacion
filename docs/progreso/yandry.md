# Bitácora de Yandry

En cada entrega registrar archivos revisados, decisiones, comandos/resultados y límites reales.

## Entrega 01

- Archivo revisado: `backend/app/core/random/random_generator.py`.
- Revisión: `RandomGenerator` define `random()` para consumir un uniforme en `[0, 1)` y `get_state()` para recuperar el estado. Es una interfaz abstracta; cada ejecución debe recibir su propia instancia y configuración, sin un generador Singleton compartido.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 1` confirmó archivo y dependencias contra la referencia; `python -m py_compile backend/app/core/random/random_generator.py` terminó sin errores.
- Límite: esta entrega solo define el contrato; todavía no genera valores ni demuestra propiedades estadísticas.

## Entrega 02

- Archivo revisado: `backend/app/core/random/lcg.py`.
- Revisión: `LCG` valida una semilla entera de 32 bits, actualiza el estado con `(1664525 * estado + 1013904223) % 2**32` y entrega el cociente entre el estado nuevo y `2**32`. Dos instancias con la misma semilla reproducen la secuencia y mantienen estados independientes.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 2` confirmó la referencia y la dependencia 01. Un script Python ejecutado por entrada estándar comprobó la primera recurrencia, `get_state()`, seis valores reproducibles y el rechazo de la semilla `-1`; todas las aserciones pasaron.
- Límite: es un generador seudoaleatorio académico, no una fuente criptográfica ni una prueba de aleatoriedad por sí mismo.

## Entrega 03

- Archivo revisado: `backend/app/core/distributions/inverse_transform.py`.
- Revisión: la inversa triangular usa la raíz del tramo ascendente hasta `(m-a)/(b-a)` y la del descendente después. La CDF aplica los tramos correspondientes; se validan parámetros finitos y ordenados. `_root_product` evita desbordamiento o pérdida del producto intermedio en escalas extremas.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 3` pasó. Un script Python comprobó `CDF(inversa(u)) ≈ u` para siete valores de `u` en cuatro configuraciones, incluidos modos en ambos extremos y escala `1e-200`; también comprobó el caso constante. Todas las aserciones pasaron.
- Límite: son funciones de transformación y CDF; todavía no componen una estrategia que consuma el generador.

## Entrega 04

- Archivos revisados: `backend/app/core/distributions/distribution_strategy.py` y `triangular_strategy.py`.
- Revisión: `DistributionStrategy` recibe un `RandomGenerator` inyectado y define `sample()`. `TriangularStrategy` valida las duraciones; si son constantes devuelve el valor sin consumir el generador, y en otro caso aplica la inversa triangular al siguiente uniforme.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 4` pasó. Un script Python confirmó que `sample(3,3,3)` deja intacto el estado LCG y que una muestra variable coincide con `inverse_triangular()` usando el primer uniforme; ambas aserciones pasaron.
- Límite: esta estrategia solo cubre la distribución triangular, no Beta-PERT.

## Entrega 05

- Archivo revisado: `backend/app/core/distributions/acceptance_rejection.py`.
- Revisión: `beta_parameters()` deriva `alpha` y `beta` a partir de los tres tiempos. Calcula la densidad Beta en logaritmos y usa su máximo en `(alpha-1)/(alpha+beta-2)` como envolvente de una propuesta uniforme, con margen `1e-12`. `sample_beta_pert()` propone pares uniformes y acepta según la razón de densidades; tiene límite de 10000 propuestas.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 5` pasó. Un script Python comprobó que la envolvente cubre 1001 puntos de una malla en tres configuraciones, incluidos modos extremos, y que una duración constante no se trata como densidad continua; todas las aserciones pasaron.
- Límite: la malla es una comprobación numérica, no una demostración exhaustiva; la estrategia de consumo se incorpora en la entrega 06.

## Entrega 06

- Archivo revisado: `backend/app/core/distributions/beta_pert_strategy.py`.
- Revisión: `BetaPertStrategy` implementa el contrato de estrategia y delega a `sample_beta_pert()` con el generador inyectado. Cada propuesta consume dos uniformes: uno para la duración candidata y otro para aceptación. La duración constante retorna sin consumir valores.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 6` pasó con `pedro:04` integrado. Un script Python obtuvo diez muestras reproducibles y dentro de `[1,5]` con la misma semilla; contó 22 propuestas para diez aceptaciones y cero consumos para el caso constante.
- Límite: este ensayo comprueba reproducción, rango y consumo; las pruebas estadísticas de la secuencia se incorporan en las entregas siguientes.

## Entrega 07

- Archivos revisados: `backend/app/core/validation/chi_square.py` y `common.py`.
- Revisión: `validate_sample()` exige muestra finita y significancia entre 0 y 1. Chi-cuadrado exige al menos diez valores en `[0,1]`, cuenta intervalos equiprobables, calcula la suma de Pearson y obtiene el valor p de la cola Chi-cuadrado con `bins-1` grados de libertad; `rejected` compara el valor p con la significancia.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 7` pasó. Un script Python confirmó estadístico 0 y valor p 1 para diez valores equilibrados, estadístico 60 y rechazo para veinte ceros, y rechazo de una muestra de nueve valores.
- Límite: rechazar o no la hipótesis en una muestra no certifica aleatoriedad universal; el uso de intervalos supone frecuencias esperadas apropiadas para la interpretación del contraste.

## Entrega 08

- Archivo revisado: `backend/app/core/validation/kolmogorov_smirnov.py`.
- Revisión: la prueba ordena la muestra y calcula la mayor distancia bilateral entre la CDF empírica y la uniforme teórica mediante `D+` y `D-`. Usa `kstwo.sf` para el valor p y decide con la significancia indicada; exige al menos dos valores finitos en `[0,1]` mediante la validación común.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 8` pasó. Un script Python comprobó distancia `0.25` para `[0.75,0.25]`, distancia `1` y rechazo para veinte ceros, y rechazo de un valor fuera de rango.
- Límite: el valor p supone una CDF continua conocida y parámetros no estimados con la misma muestra; el contraste no garantiza aleatoriedad universal.

## Entrega 09

- Archivo revisado: `backend/app/core/validation/runs_test.py`.
- Revisión: la prueba separa los valores sobre y bajo la mediana, omite empates y cuenta los cambios de signo en el orden original. Para hasta 50 observaciones sin empate usa un valor p condicional exacto; para más usa aproximación normal corregida. Si falta uno de los grupos o la varianza es nula devuelve `not_applicable`.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 9` pasó. Un primer ensayo comparó 2 y 20 rachas y falló una aserción sobre estadísticos distintos: ambos extremos están a igual distancia absoluta de la media. Corregí el caso de comparación a 2 frente a 12 rachas; el script pasó y además confirmó `not_applicable` para valores constantes y rechazo de `NaN`.
- Límite: el contraste evalúa el orden respecto a la mediana y no sustituye pruebas de uniformidad o independencia más amplias.

## Entrega 10

- Archivos revisados: `backend/app/core/distributions/distribution_factory.py` y `docs/mathematical-model.md`.
- Revisión: `DistributionFactory` selecciona las estrategias `triangular` y `beta_pert`, inyecta la instancia recibida del generador y rechaza nombres desconocidos. Leí las deducciones de LCG, inversa triangular, envolvente Beta-PERT, PERT y las hipótesis de los tres contrastes, así como los límites de Monte Carlo descritos en el documento original.
- Comprobaciones: `python tools/team_workflow.py check-step yandry 10` pasó. Un script Python comprobó la selección de ambas estrategias, la identidad del generador inyectado y el rechazo de una distribución desconocida.
- Límite: las pruebas analíticas y regresiones numéricas de Steven aún no están integradas en esta rama; no se declaran aprobadas. La fidelidad y las pruebas disponibles se comprueban al cierre.
