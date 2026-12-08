import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
const ConfigurationPage = lazy(() =>
  import('./pages/ConfigurationPage').then((module) => ({ default: module.ConfigurationPage })),
);
const PertPage = lazy(() =>
  import('./pages/PertPage').then((module) => ({ default: module.PertPage })),
);
const SimulationPage = lazy(() =>
  import('./pages/SimulationPage').then((module) => ({ default: module.SimulationPage })),
);
const ResultsPage = lazy(() =>
  import('./pages/ResultsPage').then((module) => ({ default: module.ResultsPage })),
);
const ValidationPage = lazy(() =>
  import('./pages/ValidationPage').then((module) => ({ default: module.ValidationPage })),
);
const ScenariosPage = lazy(() =>
  import('./pages/ScenariosPage').then((module) => ({ default: module.ScenariosPage })),
);
const ReportPage = lazy(() =>
  import('./pages/ReportPage').then((module) => ({ default: module.ReportPage })),
);
export function AppRoutes() {
  return (
    <Suspense fallback={<p role="status">Cargando vista…</p>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="configuration" element={<ConfigurationPage />} />
          <Route path="pert" element={<PertPage />} />
          <Route path="simulation" element={<SimulationPage />} />
          <Route path="results" element={<ResultsPage />} />
          <Route path="validation" element={<ValidationPage />} />
          <Route path="scenarios" element={<ScenariosPage />} />
          <Route path="report" element={<ReportPage />} />
          <Route
            path="*"
            element={
              <section className="panel">
                <h2>Página no encontrada</h2>
                <Link to="/">Volver al tablero</Link>
              </section>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
