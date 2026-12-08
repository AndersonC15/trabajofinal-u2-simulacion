import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspaceStore } from '../store/workspaceStore';
import { usePlaybackStore } from '../store/playbackStore';
import { executeSimulation, calculateRun } from '../services/simulationActions';
import { replayReplication } from '../services/api';
import { ScenePanel } from '../components/ui/ScenePanel';
import { PhaseStrip } from '../components/ui/PhaseStrip';
import { number, percent } from '../utils/format';
import type { RunResult } from '../types/domain';
export function SimulationPage() {
  const configuration = useWorkspaceStore((s) => s.configuration),
    result = useWorkspaceStore((s) => s.result),
    loading = useWorkspaceStore((s) => s.loading);
  const [index, setIndex] = useState('0'),
    [replaying, setReplaying] = useState(false),
    [message, setMessage] = useState(''),
    [comparison, setComparison] = useState<{ triangular: RunResult; beta_pert: RunResult } | null>(
      null,
    );
  const [comparing, setComparing] = useState(false);
  const comparisonController = useRef<AbortController | null>(null);
  const replayController = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      comparisonController.current?.abort();
      replayController.current?.abort();
    },
    [],
  );
  async function replay() {
    if (!configuration || !result || replayController.current) return;
    const selected = Number(index);
    if (!Number.isInteger(selected) || selected < 0 || selected >= configuration.replications) {
      setMessage('El índice debe pertenecer a la ejecución, empezando en cero.');
      return;
    }
    const controller = new AbortController();
    replayController.current = controller;
    setReplaying(true);
    try {
      const replication = await replayReplication(configuration, selected, controller.signal);
      const current = useWorkspaceStore.getState();
      if (
        controller.signal.aborted ||
        current.configuration !== configuration ||
        current.result !== result
      )
        return;
      usePlaybackStore.getState().load(replication);
      setMessage(`Réplica ${selected + 1} recuperada consumiendo el flujo original del generador.`);
    } catch (error) {
      if (!controller.signal.aborted)
        setMessage(error instanceof Error ? error.message : 'No se pudo recuperar la réplica.');
    } finally {
      replayController.current = null;
      if (!controller.signal.aborted) setReplaying(false);
    }
  }
  async function compare() {
    if (!configuration) return;
    setComparing(true);
    setMessage('Comparando ambas distribuciones con la misma semilla y red…');
    try {
      comparisonController.current = new AbortController();
      const signal = AbortSignal.any([
        comparisonController.current.signal,
        AbortSignal.timeout(260000),
      ]);
      const triangular = await calculateRun(
        { ...configuration, distribution: 'triangular' },
        signal,
      );
      const beta = await calculateRun({ ...configuration, distribution: 'beta_pert' }, signal);
      setComparison({ triangular: triangular.result, beta_pert: beta.result });
      setMessage(
        'Comparación calculada. Misma semilla no implica muestras emparejadas: Beta consume uniformes en los rechazos.',
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo comparar.');
    } finally {
      setComparing(false);
      comparisonController.current = null;
    }
  }
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">MOTOR ESTOCÁSTICO</span>
          <h2>Simulación Monte Carlo</h2>
        </div>
        <Link className="button-secondary" to="/configuration">
          Editar parámetros
        </Link>
      </div>
      <div className="simulation-layout">
        <div>
          <ScenePanel />
          <PhaseStrip />
        </div>
        <section className="panel settings-panel">
          <h3>Configuración de la ejecución</h3>
          <dl className="key-values">
            <div>
              <dt>Distribución</dt>
              <dd>{configuration?.distribution === 'beta_pert' ? 'Beta-PERT' : 'Triangular'}</dd>
            </div>
            <div>
              <dt>Réplicas</dt>
              <dd>{configuration ? number(configuration.replications, 0) : '—'}</dd>
            </div>
            <div>
              <dt>Semilla</dt>
              <dd>{configuration?.seed ?? '—'}</dd>
            </div>
            <div>
              <dt>Actividades</dt>
              <dd>{configuration?.activities.length ?? '—'}</dd>
            </div>
          </dl>
          <button
            className="wide-button"
            disabled={!configuration || loading || comparing}
            onClick={() => void executeSimulation()}
          >
            {loading ? 'Calculando…' : 'Ejecutar simulación'}
          </button>
          <p className="muted">
            La ruta crítica se calcula en cada réplica. Los resultados no se animan en bloque.
          </p>
          <hr />
          <h3>Reproducir otra réplica</h3>
          <label>
            Índice (empieza en 0)
            <input
              type="number"
              min="0"
              max={(configuration?.replications || 1) - 1}
              value={index}
              onChange={(event) => setIndex(event.target.value)}
            />
          </label>
          <button
            className="button-secondary wide-button"
            disabled={!result || replaying || loading || comparing}
            onClick={() => void replay()}
          >
            {replaying ? 'Recuperando…' : 'Cargar réplica'}
          </button>
          <hr />
          <h3>Triangular vs. Beta-PERT</h3>
          <p className="muted">
            Dos ejecuciones reales con los mismos parámetros. Cada método conserva su propio flujo.
          </p>
          <button
            className="button-secondary wide-button"
            disabled={!configuration || loading || comparing}
            onClick={() => void compare()}
          >
            {comparing ? 'Comparando…' : 'Comparar distribuciones'}
          </button>
          {comparing && (
            <button className="button-cancel" onClick={() => comparisonController.current?.abort()}>
              Cancelar comparación
            </button>
          )}
        </section>
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {comparison && (
        <section className="panel">
          <h3>Comparación de distribuciones</h3>
          <table>
            <thead>
              <tr>
                <th>Distribución</th>
                <th>Media</th>
                <th>Desviación</th>
                <th>Cumplimiento</th>
                <th>P90</th>
              </tr>
            </thead>
            <tbody>
              {(['triangular', 'beta_pert'] as const).map((name) => (
                <tr key={name}>
                  <td>{name === 'triangular' ? 'Triangular' : 'Beta-PERT'}</td>
                  <td>{number(comparison[name].summary.mean_duration)} días</td>
                  <td>{number(comparison[name].summary.standard_deviation)} días</td>
                  <td>{percent(comparison[name].summary.compliance_probability)}</td>
                  <td>{number(comparison[name].percentiles.p90)} días</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
