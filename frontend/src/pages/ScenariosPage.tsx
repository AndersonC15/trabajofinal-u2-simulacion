import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Upload, Save, Trash2, FolderOpen } from 'lucide-react';
import { z } from 'zod';
import { useWorkspaceStore } from '../store/workspaceStore';
import { listScenarios, saveScenario, deleteScenario } from '../services/api';
import { calculateRun } from '../services/simulationActions';
import { simulationRequestSchema } from '../schemas/project';
import { number, percent, money, exactNumber } from '../utils/format';
import type { Scenario, RunResult } from '../types/domain';
const fileSchema = z.strictObject({
  version: z.literal(1),
  name: z.string().trim().min(1).max(120),
  configuration: simulationRequestSchema,
});
export function ScenariosPage() {
  const configuration = useWorkspaceStore((s) => s.configuration),
    name = useWorkspaceStore((s) => s.projectName),
    loading = useWorkspaceStore((s) => s.loading);
  const [scenarios, setScenarios] = useState<Scenario[]>([]),
    [scenarioName, setScenarioName] = useState(name),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [selected, setSelected] = useState<string[]>([]),
    [comparing, setComparing] = useState(false),
    [comparison, setComparison] = useState<{ scenario: Scenario; result: RunResult }[]>([]);
  const input = useRef<HTMLInputElement>(null),
    controller = useRef<AbortController | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const abort = new AbortController();
    listScenarios(abort.signal)
      .then(setScenarios)
      .catch(() => {
        if (!abort.signal.aborted)
          setMessage('No se pudo leer la carpeta de escenarios. Comprueba el backend.');
      });
    return () => {
      abort.abort();
      controller.current?.abort();
    };
  }, []);
  async function save() {
    if (!configuration || !scenarioName.trim()) return;
    setBusy(true);
    try {
      const scenario = await saveScenario(scenarioName.trim(), configuration);
      setScenarios((current) => [scenario, ...current]);
      setMessage('Escenario guardado como archivo JSON local.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo guardar.');
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!window.confirm('¿Eliminar este escenario JSON guardado?')) return;
    try {
      await deleteScenario(id);
      setScenarios((current) => current.filter((s) => s.id !== id));
      setSelected((current) => current.filter((value) => value !== id));
      setMessage('Escenario eliminado.');
    } catch {
      setMessage('No se pudo eliminar el escenario.');
    }
  }
  function load(scenario: Scenario) {
    try {
      useWorkspaceStore
        .getState()
        .setConfiguration(structuredClone(scenario.configuration), scenario.name);
      navigate('/');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo cargar.');
    }
  }
  function exportJson() {
    if (!configuration) return;
    const blob = new Blob([JSON.stringify({ version: 1, name, configuration }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ConstructSim-escenario.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > 131072) throw new Error('El archivo supera 128 KiB.');
      const parsed = fileSchema.parse(JSON.parse(await file.text()));
      useWorkspaceStore.getState().setConfiguration(parsed.configuration, parsed.name);
      setMessage(
        'JSON importado y validado. Guarda el escenario si quieres conservarlo en el servidor local.',
      );
    } catch (error) {
      setMessage(
        error instanceof Error && error.message === 'El archivo supera 128 KiB.'
          ? error.message
          : 'El archivo no cumple el formato de exportación de ConstructSim o contiene parámetros inválidos.',
      );
    }
    if (input.current) input.current.value = '';
  }
  async function compare() {
    if (!selected.length) return;
    setComparing(true);
    setComparison([]);
    controller.current = new AbortController();
    try {
      for (const id of selected) {
        const scenario = scenarios.find((s) => s.id === id);
        if (!scenario) continue;
        setMessage(`Calculando ${scenario.name}…`);
        const completed = await calculateRun(
          scenario.configuration,
          controller.current.signal,
          (done, total) =>
            setMessage(`${scenario.name}: ${number(done, 0)} / ${number(total, 0)} réplicas`),
        );
        setComparison((current) => [...current, { scenario, result: completed.result }]);
      }
      setMessage('Comparación terminada con resultados calculados para cada configuración.');
    } catch (error) {
      setMessage(
        controller.current.signal.aborted
          ? 'Comparación cancelada.'
          : error instanceof Error
            ? error.message
            : 'No se pudo comparar.',
      );
    } finally {
      setComparing(false);
      controller.current = null;
    }
  }
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">EXPLORA OTRAS DECISIONES</span>
          <h2>Escenarios del proyecto</h2>
        </div>
        <div className="button-row">
          <button className="button-secondary" disabled={!configuration} onClick={exportJson}>
            <Download size={16} /> Exportar JSON
          </button>
          <button
            className="button-secondary"
            disabled={loading}
            onClick={() => input.current?.click()}
          >
            <Upload size={16} /> Importar JSON
          </button>
          <input
            ref={input}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => void importJson(event.target.files?.[0])}
          />
        </div>
      </div>
      <section className="panel">
        <div className="save-scenario">
          <label>
            Guardar la configuración actual
            <input
              required
              maxLength={120}
              value={scenarioName}
              onChange={(event) => setScenarioName(event.target.value)}
              placeholder="Nombre del escenario"
            />
          </label>
          <button
            disabled={!configuration || !scenarioName.trim() || busy}
            onClick={() => void save()}
          >
            <Save size={16} />
            {busy ? 'Guardando…' : 'Guardar escenario'}
          </button>
        </div>
        <p className="muted">
          Se guardan parámetros y actividades en JSON local, sin base de datos. Los resultados se
          recalculan para que su procedencia sea verificable.
        </p>
      </section>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h3>Escenarios guardados ({scenarios.length})</h3>
          <button
            disabled={!selected.length || comparing || loading}
            onClick={() => void compare()}
          >
            Comparar seleccionados ({selected.length}/3)
          </button>
          {comparing && (
            <button className="button-cancel" onClick={() => controller.current?.abort()}>
              Cancelar comparación
            </button>
          )}
        </div>
        {!scenarios.length ? (
          <div className="empty-state">
            <FolderOpen size={30} />
            <h3>Aún no hay escenarios guardados</h3>
            <p>Guarda el actual o importa un JSON para comenzar.</p>
          </div>
        ) : (
          <div className="scenario-grid">
            {scenarios.map((scenario) => (
              <article
                className={
                  selected.includes(scenario.id) ? 'scenario-card selected' : 'scenario-card'
                }
                key={scenario.id}
              >
                <label className="scenario-checkbox">
                  <input
                    type="checkbox"
                    checked={selected.includes(scenario.id)}
                    disabled={
                      comparing || (!selected.includes(scenario.id) && selected.length >= 3)
                    }
                    onChange={(event) =>
                      setSelected((current) =>
                        event.target.checked
                          ? [...current, scenario.id]
                          : current.filter((id) => id !== scenario.id),
                      )
                    }
                  />
                  <span>Comparar</span>
                </label>
                <h3>{scenario.name}</h3>
                <p>
                  {scenario.configuration.distribution === 'triangular'
                    ? 'Triangular'
                    : 'Beta-PERT'}{' '}
                  · {number(scenario.configuration.replications, 0)} réplicas
                </p>
                <dl className="key-values">
                  <div>
                    <dt>Plazo</dt>
                    <dd>{exactNumber(scenario.configuration.deadline)} días</dd>
                  </div>
                  <div>
                    <dt>Multa</dt>
                    <dd>{money(scenario.configuration.daily_penalty)}/día</dd>
                  </div>
                  <div>
                    <dt>Semilla</dt>
                    <dd>{scenario.configuration.seed}</dd>
                  </div>
                </dl>
                <div className="button-row">
                  <button
                    className="button-secondary"
                    disabled={loading}
                    onClick={() => load(scenario)}
                  >
                    <FolderOpen size={15} /> Cargar
                  </button>
                  <button
                    className="icon-button danger"
                    aria-label={`Eliminar ${scenario.name}`}
                    onClick={() => void remove(scenario.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {comparison.length > 0 && (
        <section className="panel table-scroll">
          <h3>Comparación calculada</h3>
          <table>
            <thead>
              <tr>
                <th>Escenario</th>
                <th>Distribución</th>
                <th>Plazo</th>
                <th>Duración media</th>
                <th>Cumplimiento</th>
                <th>Multa esperada</th>
                <th>P90</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(({ scenario, result }) => (
                <tr key={scenario.id}>
                  <td>{scenario.name}</td>
                  <td>{scenario.configuration.distribution}</td>
                  <td>{exactNumber(scenario.configuration.deadline)} días</td>
                  <td>{number(result.summary.mean_duration)} días</td>
                  <td>{percent(result.summary.compliance_probability)}</td>
                  <td>{money(result.summary.expected_penalty)}</td>
                  <td>{number(result.percentiles.p90)} días</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
