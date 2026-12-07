# Patrones de diseño utilizados

| Patrón | Uso concreto |
| --- | --- |
| Strategy | TriangularStrategy y BetaPertStrategy implementan sample e inyectan RandomGenerator. |
| Simple Factory | DistributionFactory selecciona la estrategia; no es GoF Factory Method. |
| Facade | SimulationFacade coordina plan determinista, réplica, replay y Monte Carlo. |
| Repository | ProjectRepository separa lectura de dominio y JSON; ScenarioRepository encapsula persistencia local. |
| Observer | Zustand notifica controles y vistas; useFrame lee el reloj para animar geometrías. |

`SchedulingEngine` permite contrastar Monte Carlo con planificadores de prueba,
pero la API utiliza PertEngine real. No hay Singleton: cada ejecución crea LCG y
estrategia propios. Los dobles de `tests/fixtures` permanecen exclusivamente en pruebas.

`VisualModelAdapter` conserva un contrato de extensión update/reset/dispose para
futuros assets GLB. La escena procedural actual usa componentes y useFrame; no se
atribuye a esa interfaz un adaptador GLB que todavía no existe.
