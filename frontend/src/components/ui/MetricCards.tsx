import { ClipboardList, Hourglass, Target, Route, Boxes } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { usePlaybackStore } from '../../store/playbackStore';
import { number, percent } from '../../utils/format';
export function MetricCards() {
  const result = useWorkspaceStore((s) => s.result),
    loading = useWorkspaceStore((s) => s.loading),
    job = useWorkspaceStore((s) => s.job);
  const time = usePlaybackStore((s) => s.currentTime),
    activities = usePlaybackStore((s) => s.activities);
  const active = activities.filter((a) => time >= a.start && time < a.end);
  const complete = activities.length > 0 && time >= Math.max(...activities.map((a) => a.end));
  const probability = result?.summary.compliance_probability;
  return (
    <div className="metric-grid">
      <article className="metric-card cyan">
        <div className="metric-icon">
          <ClipboardList />
        </div>
        <div>
          <span>Actividad actual</span>
          <strong className="activity-name">
            {active[0]?.name ||
              (complete
                ? 'Vivienda terminada'
                : activities.length
                  ? 'Preparación del terreno'
                  : 'Vista previa del proyecto')}
          </strong>
          <small>
            {active.length > 1
              ? `${active.length} actividades simultáneas`
              : 'Una construcción posible'}
          </small>
        </div>
      </article>
      <article className="metric-card">
        <div className="metric-icon">
          <Hourglass />
        </div>
        <div>
          <span>Duración estimada (media)</span>
          <strong>{result ? `${number(result.summary.mean_duration)} días` : '—'}</strong>
          <small>
            {result
              ? `Plan PERT: ${number(result.deterministic.total_duration)} días`
              : 'Pendiente de cálculo'}
          </small>
        </div>
      </article>
      <article className="metric-card green">
        <div className="metric-icon">
          <Target />
        </div>
        <div>
          <span>Probabilidad de cumplimiento</span>
          <strong>{probability !== undefined ? percent(probability) : '—'}</strong>
          <small>
            {result
              ? `Desv. estándar: ${number(result.summary.standard_deviation)} días`
              : 'Calcula para estimar el riesgo'}
          </small>
        </div>
        <div
          className="probability-ring"
          style={{ background: `conic-gradient(#42df88 ${100 * (probability || 0)}%,#263b4a 0)` }}
        >
          <div />
        </div>
      </article>
      <article className="metric-card orange">
        <div className="metric-icon">
          <Route />
        </div>
        <div>
          <span>Ruta crítica del plan</span>
          <strong className="critical-path">
            {result ? result.summary.deterministic_critical_path.join(' – ') : '—'}
          </strong>
          <small>
            {result
              ? `${result.summary.deterministic_critical_activity_ids.length} actividades críticas`
              : 'Recalculada en cada réplica'}
          </small>
        </div>
      </article>
      <article className="metric-card cyan">
        <div className="metric-icon">
          <Boxes />
        </div>
        <div>
          <span>Escenarios analizados</span>
          <strong>
            {result
              ? `${number(result.summary.replications, 0)} réplicas`
              : loading
                ? 'Calculando…'
                : 'Listo para simular'}
          </strong>
          <small className={result ? 'text-green' : ''}>
            {result
              ? '✓ Completadas'
              : loading
                ? `${number(job?.completed || 0, 0)} / ${number(job?.total || 0, 0)}`
                : 'Listo para calcular'}
          </small>
        </div>
      </article>
    </div>
  );
}
