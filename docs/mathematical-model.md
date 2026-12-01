# Modelo matemático implementado

Los algoritmos siguientes están implementados y contrastados con casos analíticos.
La escena es una representación de un cronograma, no un modelo físico de obra.

## Supuestos del escenario

17 actividades A..Q, duraciones independientes inicialmente, precedencias fin-inicio,
recursos suficientes para actividades paralelas y sin restricciones adicionales de
trabajadores/maquinaria. No se modelan físicas, resistencia de materiales, clima u
otras interrupciones fuera de la incertidumbre de las duraciones. Datos sintéticos:
plazo inicial 74 días y multa 500 USD/día; la red se puede editar y debe calibrarse
antes de usarla con una obra real. El plazo es didáctico para observar incumplimientos.
Con estas actividades, la cota pesimista de la red es 109 días; un plazo de 120
produce riesgo cero dentro del modelo.

## LCG y uniformes — Yandri

X_(k+1) = (a X_k + c) mod M; U_k = X_(k+1) / M en [0,1).
Versión lcg32-v1: M=2^32, a=1664525, c=1013904223 y X_0=semilla.
Se emite el estado actualizado; semillas válidas 0..2^32−1.

Los parámetros cumplen las condiciones de período completo: c es impar y por
tanto coprimo con 2^32; a−1=1664524 es divisible por 2 y por 4. El único factor
primo de M es 2. El período teórico es M por el teorema 1 de
[Hull y Dobell, Random Number Generators (1962), pp. 233–235](https://dspace.library.uvic.ca/server/api/core/bitstreams/b7ffb4ac-e2dd-40fb-bb69-74ae37a79fd8/content).
Esto no prueba independencia ni calidad multidimensional. No se recorrieron
2^32 estados en pruebas; se verificó una secuencia conocida y reproducibilidad.

El generador conserva estado durante TODA una ejecución, sin reiniciarse por
actividad. Uniforme en [L,R]: L+(R-L)U cuando L<R. No utilizar LCG para credenciales.

## Triangular por transformada inversa — Yandri

Para a<m<b, F(x)=0 si x<a; (x-a)^2/((b-a)(m-a)) para a<=x<=m;
1-(b-x)^2/((b-a)(b-m)) para m<x<=b; 1 si x>b.

Definiendo p=(m-a)/(b-a), la inversa implementada es:

- Si U<=p: x=a+sqrt(U(b-a)(m-a)).
- Si U>p: x=b-sqrt((1-U)(b-a)(b-m)).

Deducción: igualando U=(x−a)^2/((b−a)(m−a)) se obtiene
(x−a)^2=U(b−a)(m−a); como x≥a se toma la raíz positiva.
Para el tramo derecho, 1−U=(b−x)^2/((b−a)(b−m)); como x≤b
se toma x=b−sqrt((1−U)(b−a)(b−m)). En U=p ambas expresiones
dan m, por lo que la inversa es continua y crece de a a b.
Si a=m, solo se requiere el tramo derecho (U=0 devuelve a); si m=b, el
izquierdo cubre todo el intervalo. Si a=m=b se devuelve la constante sin consumir
uniformes. Una constante cero representa un hito instantáneo.

Para evitar subdesbordamiento o desbordamiento del producto bajo la raíz, la
implementación separa las raíces de sus factores si el producto no es un número
normal representable. La CDF usada en el PIT multiplica cocientes normalizados,
en lugar de dividir cuadrados y productos que podrían convertirse en cero.
La deducción anterior, sus extremos y un ejemplo están incluidos en el PDF descargable.

Media Triangular: (a+m+b)/3. Ver la [referencia de Triangular de SciPy](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.triang.html)
para contraste de densidad/CDF, sin usar su muestreador como reemplazo del método exigido.

## Beta-PERT y aceptación-rechazo — Yandri

Convención clásica lambda=4; para b>a:
alpha=1+4(m-a)/(b-a), beta=1+4(b-m)/(b-a).
Si Y~Beta(alpha,beta), X=a+(b-a)Y. Su media es (a+4m+b)/6,
diferente de la media Triangular. Densidad normalizada:
f(y)=y^(alpha-1)(1-y)^(beta-1)/B(alpha,beta), 0<=y<=1.

Para propuesta q(y)=1 en [0,1], elegir K que satisfaga f(y)<=K para TODO y.
Generar Y y V uniformes y aceptar si V<=f(Y)/K. La envolvente Kq debe dominar
completamente la densidad, no solo unos puntos muestreados. Con alpha,beta>1
el máximo está en (alpha-1)/(alpha+beta-2); cuando un parámetro es 1, comprobar
el extremo correspondiente. PERT clásico da alpha,beta>=1. Parámetros fuera de
ese dominio requerirían otro tratamiento y pueden tener densidad no acotada en extremos.

La derivada de log f es (alpha−1)/y−(beta−1)/(1−y); se anula en la
moda indicada y su derivada es negativa en el interior. Por ello el máximo
analítico domina todo el intervalo. Para alpha=1 o beta=1 la densidad es monótona
y el máximo está en el extremo. El código usa lgamma y logaritmos, añade 1e−12 al
logaritmo del máximo para protección numérica y limita a 10.000 intentos por muestra;
si se excede, produce error explícito. No usa un máximo estimado en una cuadrícula.
a=m=b devuelve la constante sin evaluar Beta ni dividir por b−a y sin consumir RNG.
Se permite SciPy para funciones auxiliares y contraste de PDF/CDF, nunca
scipy.stats.beta.rvs para sustituir aceptación-rechazo. La
[densidad Beta está documentada por SciPy](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.beta.html).

## PERT/CPM y programación dinámica — Pedro

Validar IDs y referencias no sustituye detectar ciclos. Pydantic y el motor rechazan
cualquier ciclo antes del cálculo. La biblioteca de grafos se puede usar como
referencia de validación; [NetworkX advierte que los algoritmos DAG requieren aciclicidad](https://networkx.org/documentation/stable/reference/algorithms/dag.html).

En orden topológico, ES_i=max(EF_j para j predecesora), o 0 si no existen;
EF_i=ES_i+d_i. T=max(EF_i). En orden inverso, LF_i=min(LS_j para j sucesora),
o T en nodos terminales; LS_i=LF_i-d_i. Holgura=LS_i-ES_i.
Una actividad es crítica cuando |holgura|≤max(1e−9,T·1e−12), tolerancia
para propagación de error de punto flotante; se normaliza a cero. Se incluyen TODOS los empates. Una ruta representativa no
sustituye al conjunto de actividades críticas.

Plan determinista: utilizar medias coherentes con la distribución seleccionada,
(a+m+b)/3 para Triangular y (a+4m+b)/6 para Beta-PERT clásico. No fijar la ruta
crítica determinista para todas las réplicas; debe recalcularse en cada escenario.

## Monte Carlo y riesgo — Steven

```mermaid
flowchart TD
  Config[Validar escenario, semilla y límites] --> RNG[Generador independiente]
  RNG --> Sample[Generar duraciones con Strategy]
  Sample --> PERT[Validar DAG y calcular cronograma]
  PERT --> Record[Guardar duración y TODAS las actividades críticas]
  Record --> More{Faltan réplicas?}
  More -->|Sí| Sample
  More -->|No| Stats[Probabilidades, estadísticos, histograma y multas]
```

Protocolo docente: N=50000 en la ejecución final. La infraestructura permite
pruebas menores; el endpoint Monte Carlo exige N>=2 para varianza muestral.

Media: sum(T_r)/N. Varianza muestral: sum((T_r-media)^2)/(N-1).
Desviación: raíz de la varianza. Cumplimiento incluye el plazo exacto:
P(T<=D) se estima con el conteo de T_r<=D dividido por N; incumplimiento T>D.
Criticidad de i: número de réplicas donde i pertenece al conjunto crítico / N.
Retraso: max(0,T_r-D). Multa: daily_penalty*retraso; esperanza estimada por promedio.
Las multas son una medida académica, sin operaciones financieras reales.

No hay redondeo antes de agregar. Histograma: min(30,floor(sqrt(N))) intervalos
[lower,upper), último cerrado; NumPy amplía el rango de constantes y se evita
rango negativo para duración cero. Sus conteos suman N. Percentiles p05,p50,p90,p95
por interpolación lineal. CDF empírica con búsqueda a la derecha en 101 cuantiles
y el plazo contractual; representa P(T≤x), no una normal ajustada.

La protección de límites del histograma también cubre constantes fraccionarias
como 0,1 días. Una muestra constante conserva su valor como media y su varianza
exacta cero, evitando residuos de la suma de punto flotante. Si una muestra no
constante produce varianza nula o subnormal (menor que 2,2250738585072014e-308),
el cálculo se rechaza con un error de escala; no se presenta una constante falsa.
Los resultados usan float64 y no prometen aritmética exacta para todos los reales.

La interfaz y el PDF muestran porcentajes con tres decimales; para probabilidades
no extremas que redondearían a 0 o 100 usan cotas `<0,001 %` y `>99,999 %`.
El plazo se presenta con sus decimales y el PDF conserva la representación de las
entradas sin limitarla a seis cifras significativas. Los demás estadísticos se
formatean solo para lectura. La descarga de resultados JSON conserva los números
del cálculo sin ese redondeo visual. Un 0 % o 100 % observado no garantiza la obra real.

Intervalo Wilson de muestreo al 95%, z=1.959963984540054: centro
(p+z²/(2N))/(1+z²/N), semiancho z·sqrt(p(1−p)/N+z²/(4N²))/(1+z²/N),
recortado a [0,1]. Cuantifica error de muestreo bajo el modelo, no incertidumbre
sobre la validez de sus supuestos.

## Reproducibilidad y reproducción visual

Misma semilla + configuración + versión del algoritmo + orden de generación deben
producir los mismos resultados. Mantener un orden estable de actividades y consumo
de uniformes, incluidos los rechazados en Beta. Guardar cronograma de la réplica
que se va a visualizar; alternativamente guardar su estado inicial del RNG y
metadatos suficientes para reproducirlo. seed+replication_index no reproduce
necesariamente una réplica, sobre todo con rechazo y consumo variable.

La escena reproduce un cronograma; nunca anima 50000 réplicas. El reloj visual
puede pausarse/desplazarse sin alterar duraciones, criticidad ni estadísticos.

La versión actual es `constructsim-v2/lcg32-v1`: corrige estabilidad numérica,
constantes fraccionarias y validación de la escala de la varianza. El LCG no cambia.
Las referencias de la versión v1 se conservan como evidencia histórica.


## Contrastes de generación y ajuste

La API admite muestras de 20–50.000 y significancia en (0,1). Los tres contrastes
usan su nivel individual, sin corrección por comparaciones múltiples. No rechazar
H₀ no demuestra independencia ni convierte el LCG en criptográfico.

Chi-cuadrado calcula conteos propios en k=min(10,floor(n/5)) intervalos
equiprobables: sum((O−E)²/E), E=n/k≥5 y gl=k−1, sin estimar parámetros.
La cola se obtiene con scipy.stats.chi2.sf. Ver
[NIST: Chi-square goodness of fit](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35f.htm).

KS calcula max_i{ i/n−u_i, u_i−(i−1)/n } con valores ordenados; el p-valor
bilateral usa scipy.stats.kstwo.sf para CDF continua conocida. En distribuciones
se usa PIT: U=F(X), CDF Triangular por tramos y Beta mediante betainc auxiliar.
No se ajustan parámetros con la muestra; las constantes se declaran no aplicables.
Ver [NIST: KS y sus limitaciones](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35g.htm).

Rachas clasifica respecto de la mediana y omite empates. Con n=n+ + n−,
E(R)=1+2n+n−/n y Var(R)=2n+n−(2n+n−−n)/(n²(n−1)). Hasta n=50 se suma
la distribución combinatoria condicional para |R−E(R)| al menos tan extremo como
el observado. Para muestras mayores se usa aproximación normal bilateral con
corrección de continuidad 0,5. El estadístico reportado es |R−E(R)|/sqrt(Var(R)).
Si falta un grupo o la varianza es cero, no aplicable. Ver
[NIST: prueba de rachas](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35d.htm).

## Trazabilidad y límites

La versión actual es constructsim-v2/lcg32-v1. Se guarda el estado final del LCG,
semilla, configuración y primera réplica. El tiempo medido depende del equipo y
no se considera parte de la reproducibilidad numérica. El orden de entrada de
actividades determina el consumo de uniformes; Beta puede consumir varios pares
por muestra. La misma semilla entre métodos no implica muestras emparejadas.

Se cachea la estructura del DAG durante la ejecución, pero tiempos, holguras y
criticidad se recalculan en cada réplica. Las rutas completas pueden enumerarse
con una cota explícita (1000 por defecto); el motor Monte Carlo no las enumera,
cuenta todos los nodos críticos, evitando explosión combinatoria.
