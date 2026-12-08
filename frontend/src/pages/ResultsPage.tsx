import { useWorkspaceStore } from '../store/workspaceStore';
import { MetricCards } from '../components/ui/MetricCards';
import { RiskCharts } from '../components/ui/RiskCharts';
import { EmptyState } from '../components/ui/EmptyState';
import { number, percent, money, exactNumber } from '../utils/format';
export function ResultsPage() {
  const result = useWorkspaceStore((s) => s.result),
    configuration = useWorkspaceStore((s) => s.configuration);
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">RESULTADOS CALCULADOS</span>
          <h2>Análisis del riesgo contractual</h2>
        </div>
        <span className="subtle-badge">{result?.algorithm_version || 'Sin ejecución'}</span>
      </div>
      {!result || !configuration ? (
        <EmptyState />
      ) : (
        <>
          <MetricCards />
          <RiskCharts expanded />
          <div className="results-detail-grid">
            <section className="panel">
              <h3>Estadísticos de la duración</h3>
              <dl className="key-values">
                <div>
                  <dt>Esperanza estimada</dt>
                  <dd>{number(result.summary.mean_duration, 4)} días</dd>
                </div>
                <div>
                  <dt>Varianza muestral (N−1)</dt>
                  <dd>{number(result.summary.sample_variance, 4)} días²</dd>
                </div>
                <div>
                  <dt>Desviación estándar</dt>
                  <dd>{number(result.summary.standard_deviation, 4)} días</dd>
                </div>
                <div>
                  <dt>Duración mínima / máxima</dt>
                  <dd>
                    {number(result.summary.min_duration)} / {number(result.summary.max_duration)}{' '}
                    días
                  </dd>
                </div>
                <div>
                  <dt>Percentil 50 / 90 / 95</dt>
                  <dd>
                    {number(result.percentiles.p50)} / {number(result.percentiles.p90)} /{' '}
                    {number(result.percentiles.p95)}
                  </dd>
                </div>
              </dl>
            </section>
            <section className="panel">
              <h3>Contrato y precisión de muestreo</h3>
              <dl className="key-values">
                <div>
                  <dt>Plazo contractual</dt>
                  <dd>{exactNumber(configuration.deadline)} días</dd>
                </div>
                <div>
                  <dt>Tarifa de atraso</dt>
                  <dd>{money(configuration.daily_penalty)} / día</dd>
                </div>
                <div>
                  <dt>Multa esperada</dt>
                  <dd>{money(result.summary.expected_penalty)}</dd>
                </div>
                <div>
                  <dt>IC Wilson 95% · cumplimiento</dt>
                  <dd>
                    {percent(result.confidence_interval[0])} –{' '}
                    {percent(result.confidence_interval[1])}
                  </dd>
                </div>
                <div>
                  <dt>Tiempo real de cálculo</dt>
                  <dd>{number(result.elapsed_seconds, 3)} s</dd>
                </div>
              </dl>
              <p className="muted">
                El intervalo mide el error de muestreo; no valida los supuestos ni los datos de
                obra.
              </p>
              <p className="muted">
                Los resultados se redondean solo al mostrarlos. Los porcentajes usan tres decimales;
                0 % o 100 % observados no garantizan el resultado de una obra real.
              </p>
            </section>
          </div>
          <section className="panel">
            <div className="panel-heading">
              <h3>Índice de criticidad por actividad</h3>
              <span>Se incluyen todos los empates</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Actividad</th>
                    <th>Criticidad estocástica</th>
                    <th>Plan determinista</th>
                    <th>Réplica 1: duración</th>
                  </tr>
                </thead>
                <tbody>
                  {configuration.activities.map((activity) => (
                    <tr key={activity.id}>
                      <td>
                        <span className="activity-id">{activity.id}</span>
                        {activity.name}
                      </td>
                      <td>
                        <div className="criticality-cell">
                          <div className="mini-track">
                            <i
                              style={{
                                width: `${100 * result.summary.criticality_index[activity.id]}%`,
                              }}
                            />
                          </div>
                          {percent(result.summary.criticality_index[activity.id])}
                        </div>
                      </td>
                      <td>
                        {result.summary.deterministic_critical_activity_ids.includes(
                          activity.id,
                        ) ? (
                          <span className="tag-critical">Crítica</span>
                        ) : (
                          'No crítica'
                        )}
                      </td>
                      <td>
                        {number(
                          result.replication.activities.find((a) => a.id === activity.id)
                            ?.duration || 0,
                          2,
                        )}{' '}
                        días
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <p className="data-provenance">
            Semilla {configuration.seed} · estado final {result.rng_final_state} ·{' '}
            {configuration.distribution} · las probabilidades son frecuencias observadas, no
            métricas de la captura de referencia.
          </p>
        </>
      )}
    </>
  );
}
