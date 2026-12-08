import { Link } from 'react-router-dom';
import { ArrowRight, Settings2, ChartNoAxesCombined, House } from 'lucide-react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { MetricCards } from '../components/ui/MetricCards';
import { ScenePanel } from '../components/ui/ScenePanel';
import { PhaseStrip } from '../components/ui/PhaseStrip';
import { RiskCharts } from '../components/ui/RiskCharts';
export function DashboardPage() {
  const result = useWorkspaceStore((s) => s.result),
    loading = useWorkspaceStore((s) => s.loading),
    job = useWorkspaceStore((s) => s.job);
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">TABLERO DE CONTROL</span>
          <h2>Construir con una visión del riesgo.</h2>
        </div>
        <span className="subtle-badge">
          {result ? 'Resultados calculados' : 'Configura · simula · analiza'}
        </span>
      </div>
      {!result && (
        <section className="getting-started" aria-label="Cómo empezar">
          <div>
            <Settings2 size={19} />
            <span>
              <strong>1. Define tu obra</strong>
              <small>Actividades, tiempos y fecha de entrega.</small>
            </span>
          </div>
          <div>
            <ChartNoAxesCombined size={19} />
            <span>
              <strong>2. Ejecuta la simulación</strong>
              <small>Compara miles de duraciones posibles.</small>
            </span>
          </div>
          <div>
            <House size={19} />
            <span>
              <strong>3. Recorre la construcción</strong>
              <small>Observa cada etapa y revisa el riesgo.</small>
            </span>
          </div>
          <Link to="/configuration">
            Configurar obra <ArrowRight size={16} />
          </Link>
        </section>
      )}
      <MetricCards />
      {loading && (
        <div className="calculation-banner" role="status">
          <span className="spinner" />
          <span>Analizando posibles duraciones de tu obra…</span>
          <progress max={job?.total || 50000} value={job?.completed || 0} />
          <strong>
            {job?.completed || 0} / {job?.total || 50000}
          </strong>
        </div>
      )}
      <div className="dashboard-grid">
        <div className="scene-column">
          <ScenePanel />
          <PhaseStrip />
          <p className="data-provenance">
            {result
              ? 'La escena muestra una construcción posible de este análisis. Los porcentajes de cumplimiento se calculan con todos los escenarios, no solo con el que ves.'
              : 'Vista previa del acabado final. Ejecuta la simulación para recorrer la obra desde el terreno hasta la entrega. El ejemplo inicial usa datos académicos ilustrativos; ajusta los tiempos a tu proyecto.'}
          </p>
        </div>
        <RiskCharts />
      </div>
    </>
  );
}
