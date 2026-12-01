import { lazy, Suspense } from 'react';
import { useWorkspaceStore } from '../../store/workspaceStore';
const CalculatedRiskCharts = lazy(() => import('./CalculatedRiskCharts'));
export function RiskCharts({ expanded = false }: { expanded?: boolean }) {
  const result = useWorkspaceStore((s) => s.result);
  if (result)
    return (
      <Suspense
        fallback={
          <section className="panel">
            <p role="status">Preparando gráficas calculadas…</p>
          </section>
        }
      >
        <CalculatedRiskCharts expanded={expanded} />
      </Suspense>
    );
  return (
    <div className="chart-sidebar">
      <section className="panel chart-panel">
        <h2>Distribución del tiempo total</h2>
        <div className="chart-placeholder">
          <div className="empty-bars">
            {[16, 25, 45, 72, 95, 100, 80, 65, 40, 23, 12].map((height, i) => (
              <i key={i} style={{ height: `${height}%` }} />
            ))}
          </div>
          <p>El histograma aparecerá al ejecutar la simulación.</p>
        </div>
      </section>
      <section className="panel chart-panel">
        <h2>Probabilidad de cumplimiento</h2>
        <p className="muted">Se calculará la distribución acumulada con las réplicas reales.</p>
      </section>
    </div>
  );
}
