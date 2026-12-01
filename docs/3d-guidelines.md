# Escena 3D y sincronización

Three.js + React Three Fiber + Drei. Geometría procedural propia: vivienda de dos
plantas, excavación, cimentación, columnas/vigas, paredes de ladrillo, estructura y
cubierta de techo, instalaciones, puertas/ventanas y acabados. Incluye excavadora
articulada, grúa, camión, tres trabajadores, andamios, materiales, árboles y montañas.
No hay modelos descargados ni archivos GLB/BLEND vacíos.

## Reloj y avance

Cada actividad del backend aporta start/end, visual_key, duration y critical.
El progreso se calcula con clamp((t-start)/(end-start),0,1); los hitos son
instantáneos en start. Varias actividades pueden avanzar simultáneamente.
La velocidad expresa días simulados por segundo real. Play/pause/reset/seek
modifican solo el reloj, sin alterar duración, semilla ni estadísticas.

El estado viene de la primera réplica calculada o de replay por índice. Sin
cálculo se muestra una vista previa explícitamente identificada y el reloj está
inactivo. La geometría no es un resultado científico.

La construcción se revela mediante planos de recorte por actividad, preservando
la altura de los elementos. La cubierta se revela por la actividad de techo; maquinaria
y operarios se mueven según el tiempo y actividad. Es representación ilustrativa,
no física, movimientos de tierra precisos ni asignación de recursos.

## Carga y recursos

Escena lazy, componente memorizado, useFrame con lectura imperativa de Zustand,
ladrillos instanciados, DPR 1–1.5 y sombras 2048. Render continuo al reproducir y
por demanda al pausar, conservando OrbitControls. ErrorBoundary y fallback explican
si no se dispone de WebGL, manteniendo la navegación.

Playwright verifica Canvas/WebGL2 y reproducción usando Chromium con SwiftShader.
Esto no certifica FPS ni uso de memoria en GPU física. Revisar hardware integrado,
móvil real y recuperación de contexto antes de prometer rendimiento.

`VisualModelAdapter` queda disponible como extensión futura GLB; el modelo actual
se construye con componentes. Blender es opcional. Cualquier asset futuro debe
registrar autor, origen, licencia y cambios en assets/licenses antes de integrarlo.

## Acabados y excavación

`building/House.tsx` comparte aberturas entre capas de ladrillo, enlucido y pintura
para conservar huecos reales de puertas y ventanas en las cuatro fachadas. Añade
hastiales, cubierta, canaletas, bajantes, marcos, acceso y jardineras. Todas las
capas completan su avance en la entrega; se ocultan andamios, personal y maquinaria
provisional al terminar. La vista previa muestra el diseño acabado, rotulado como tal.

`machinery/Excavator.tsx` usa dos articulaciones con cinemática inversa, giro del
carro y cucharón con tierra. `animations/constructionState.ts` fija seis ciclos
ilustrativos de bajar, recoger, levantar, girar y descargar durante la excavación.
`scene/ExcavationTerrain.tsx` baja la superficie central sin una losa opaca que tape
el hueco, aumenta el acopio y rellena al progresar la cimentación. Las partículas
ilustran descarga, sin calcular volumen, masa, productividad ni física de suelos.

Las poses se obtienen del progreso absoluto de excavación, no del tiempo de pared
ni de un RNG. Pausar detiene el movimiento y retroceder reconstruye el terreno,
las capas y la maquinaria sin conservar restos de frames posteriores. El trabajador
del andamio aparece solo cuando existe el piso correspondiente.

El porcentaje del control es tiempo transcurrido / duración de esa réplica; no
estima avance físico ni avance económico. La entrega puede completarse con retraso:
`ScenePanel` muestra esa diferencia y permite consultar cómo estaba la vivienda
en el día pactado. Para usar el modelo con una obra concreta deben ajustarse tiempos,
precedencias y penalidades; el ejemplo sintético no es una calibración de campo.

## Viajes de volqueta y desplazamiento del personal

`animations/siteLogistics.ts` genera poses desde el cronograma y el tiempo absoluto.
Las rutas tienen esquinas redondeadas y distancia acumulada: las ruedas giran por
la distancia recorrida y el paso de los operarios se coordina con su desplazamiento.
El plan de rutas de cada trabajador se prepara una vez por cronograma.

`machinery/Truck.tsx` representa llegada, carga, transporte, descarga con caja y
compuerta basculantes, regreso vacío y retiro final. La excavadora descarga sobre
la caja estacionada; espera mientras la volqueta está ausente. El terreno solo
baja durante las cucharadas. Hay dos viajes visuales con tres cucharadas por carga;
son una elección de animación, no cantidades de acarreo calculadas por Monte Carlo.
El material descargado aparece en un acopio fuera del terreno de la vivienda.

`scene/SiteAccess.tsx` incorpora calle, carriles, acceso y zona externa de descarga.
Se libera un acceso lateral para el vehículo y una franja peatonal separada del
acopio. Las rutas del vehículo consideran su volumen exterior al pasar junto al
hueco. Esto evita intersecciones con la vivienda del modelo; no es un planificador
de tráfico ni una certificación de seguridad de obra.

`workers/Worker.tsx` mueve posición, orientación, piernas y brazos: llegada al sitio,
trabajo, recorridos, ascenso/descenso del andamio y salida escalonada. Solo el tercer
operario sube al andamio, cuando ya existe piso; vuelve a planta baja antes de
retirarlo. Su recorrido posterior evita las jardineras. Los trabajadores permanecen
visibles durante la salida y se ocultan al alcanzar el extremo externo del acceso.
No heredan la ocultación instantánea del grupo de material provisional.

Los accesos **Ver excavación** y **Ver salida del personal** activan velocidades
lentas de 0,25 y 0,1 días por segundo, respectivamente. Las etiquetas indican la
actividad de transporte y salida. Se puede elegir otra velocidad, pausar, reiniciar
o volver a cualquier instante; hacerlo reconstruye posición, carga, descarga,
ruedas y paso sin acumular estado de frames previos. Un hito instantáneo no inventa
un viaje; sin cronograma no se activa personal ni transporte.
