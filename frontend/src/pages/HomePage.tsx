import { BackendStatus } from '../components/BackendStatus';

export function HomePage() {
  return (
    <main className="container">
      <p className="eyebrow">Proyecto de simulación de construcción</p>
      <h1>ConstructSim</h1>
      <p>Base de desarrollo del proyecto.</p>
      <BackendStatus />
      <p>
        Los módulos de actividades, cálculo estadístico y visualización 3D están pendientes
        de implementación.
      </p>
    </main>
  );
}
