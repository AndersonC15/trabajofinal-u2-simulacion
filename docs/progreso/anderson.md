# Bitácora de Anderson

## Entrega 01

Se reintegraron dos archivos de la referencia congelada
b9724b2b0f6d336746963fba974b21c93ec63707.

- VisualModelAdapter.ts define las operaciones update, reset y dispose. Consume
  VisualSimulationState como tipo y deja la implementación a cada modelo visual.
- SceneErrorBoundary.tsx renderiza sus hijos mientras funcionan. Si captura un
  error de renderizado, cambia a una alerta accesible con role="alert". En la
  referencia, ScenePanel envuelve la escena dentro del límite y el resto del
  tablero queda fuera de ese subárbol.

### Comprobaciones

- check-step anderson 1 y verify-partial confirmaron los hashes del manifiesto.
- Con Node 24.15.0, pasaron npm ci --ignore-scripts, npm run lint, npm run
  format:check, npm run typecheck y npm run build. Vitest se ejecutó con
  --passWithNoTests. En esta base todavía no hay archivos de pruebas frontend.
- Una comprobación puntual con React y jsdom confirmó que se muestra el hijo
  sano. Al provocar un error de renderizado, apareció el texto esperado en
  role="alert" y siguió visible la navegación colocada fuera del límite.
- python -m unittest discover -s tools/tests -v ejecutó diez pruebas. Pasaron
  nueve. La prueba de enlaces simbólicos se detuvo con WinError 1314 por falta
  de privilegios de Windows para crear el enlace, también al repetirla fuera
  del aislamiento.

La prueba puntual ejercita el límite de React en el DOM. La verificación del
tablero integrado y de WebGL queda para cuando esté disponible la escena
completa. La entrega 02 requiere que Anita 03 esté integrada en develop.

## Entrega 02

Se incorpora constructionState.ts como borrador. Calcula el progreso a partir
del cronograma y el día seleccionado. Promedia las actividades de una misma
clave visual y da una vista previa cuando no hay cronograma. La postura del
brazo se obtiene por interpolación y cinemática inversa a partir del progreso.

El archivo coincide con la referencia. El verificador espera Anita 03, que aporta
playbackStore y activityProgress. Reproduje ambos errores TS2307 con la entrega
02 sola. En una copia temporal con Anita 01–03 pasaron las pruebas de pausa,
salto de tiempo, finalización e hitos del reloj.

## Entrega 03

Se incorpora siteLogistics.ts. Las rutas se muestrean por distancia acumulada
y calculan posición y giro en función del instante. Revisé los estados de
carga, salida, descarga, retorno y retirada, y la separación de rutas del
vehículo y los peatones.

El archivo coincide con la referencia. En la copia temporal con las
dependencias de Anita, las pruebas de logística comprobaron continuidad de
posición y ruedas, las fases de transporte y el caso sin excavación.

## Entrega 04

Se incorpora primitives.tsx. Revisé las cajas y vigas compartidas, la rotación
de una viga entre dos puntos y el plano de recorte de ProgressGroup. El grupo
revela las mallas por avance y mantiene sus dimensiones.

El archivo coincide con la referencia y TypeScript compiló en la copia
temporal con Anita 01–03. La comprobación visual de los materiales y los
recortes corresponde al tablero con WebGL.

## Entrega 05

Se incorpora House.tsx. Revisé la cimentación, columnas, vigas, fachadas,
cubierta y acabados organizados por actividad. Las paredes comparten las
aberturas entre ladrillo, enlucido y pintura. Los paneles usan ladrillos
instanciados.

El archivo coincide con la referencia y TypeScript compiló en la copia
temporal con Anita 01–03. Queda pendiente observar las etapas de la vivienda
en el tablero integrado.

## Entrega 06

Se incorporan Excavator.tsx y ExcavationTerrain.tsx. Revisé cómo la excavadora
lee la fase de acarreo y cómo la altura del terreno responde a los avances de
excavación y cimentación. Acopio y señalización se retiran al finalizar.

Ambos archivos coinciden con la referencia. En la copia temporal con Anita
01–03 pasaron las pruebas que comprueban la espera de la excavadora y que el
avance del suelo se mantiene durante el transporte y la descarga.

## Entrega 07

Se incorporan Truck.tsx y SiteAccess.tsx. Revisé cómo la pose controla las
ruedas, la caja y la compuerta, y cómo el acceso representa la vía y el acopio
externo según las cargas entregadas.

Ambos archivos coinciden con la referencia. En la copia temporal con Anita
01–03 pasaron las pruebas de carga, salida, descarga, retorno vacío y
continuidad de la ruta.

## Entrega 08

Se incorpora Worker.tsx. Revisé cómo el recorrido se prepara por cronograma y
cómo la pose controla orientación, animación de piernas y brazos, visibilidad
y salida escalonada. El desplazamiento depende del tiempo de la réplica.

El archivo coincide con la referencia. En la copia temporal con Anita 01–03
pasaron las pruebas de salida de los operarios, ascenso y descenso del andamio
y reconstrucción de la misma postura al volver al mismo instante.

## Entrega 09

Se incorporan ConstructionScene.tsx e InfrastructureScene.tsx. Revisé la
composición de cámara, iluminación, terreno, vivienda, maquinaria y operarios,
y cómo el reloj invalida el Canvas al pausar o saltar en el tiempo. Mientras
se reproduce se usa render continuo y al pausar se renderiza bajo demanda.

Ambos archivos coinciden con la referencia y TypeScript compiló en la copia
temporal con Anita 01–03. Falta verificar la escena montada en el tablero y
renderizada con WebGL.

## Entrega 10

Se incorporan las pruebas de logística, la guía 3D y el registro de recursos.
Los tres archivos coinciden con la referencia. El verificador sigue esperando
Anita 01 y el esquema de resultados que usa la prueba.

En una copia temporal con los archivos de Anita 01–03, las suites de logística
y reproducción aprobaron 22 pruebas. Al ejecutar todo Vitest aprobaron 49
pruebas y también pasó la compilación. Los archivos de Anita se usaron en esa
copia de pruebas. La rama personal contiene los archivos de Anderson y sigue
pendiente de integrar esas dependencias y verificar el tablero con WebGL.
