import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Save, RotateCcw } from 'lucide-react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { simulationRequestSchema } from '../schemas/project';
import { getDefaultProject } from '../services/api';
import { phases } from '../utils/format';
import type { Activity, SimulationRequest } from '../types/domain';
const visualOptions = [
  ['site_preparation', 'Preparación'],
  ['excavation', 'Excavación'],
  ['foundation', 'Cimentación'],
  ['columns', 'Columnas'],
  ['beams', 'Vigas'],
  ['walls', 'Paredes'],
  ['roof', 'Techo'],
  ['electrical', 'Electricidad'],
  ['plumbing', 'Sanitaria'],
  ['plastering', 'Enlucido'],
  ['flooring', 'Pisos'],
  ['doors', 'Puertas'],
  ['windows', 'Ventanas'],
  ['painting', 'Pintura'],
  ['accessories', 'Accesorios'],
  ['inspection', 'Inspección'],
  ['handover', 'Entrega'],
];
function ConfigurationForm({ initial }: { initial: SimulationRequest }) {
  const [draft, setDraft] = useState(() => structuredClone(initial)),
    [message, setMessage] = useState(''),
    [name, setName] = useState(useWorkspaceStore.getState().projectName);
  const loading = useWorkspaceStore((s) => s.loading);
  function updateActivity(index: number, field: keyof Activity, value: Activity[keyof Activity]) {
    setDraft((current) => ({
      ...current,
      activities: current.activities.map((a, i) => (i === index ? { ...a, [field]: value } : a)),
    }));
  }
  function apply(event: FormEvent) {
    event.preventDefault();
    const parsed = simulationRequestSchema.safeParse(draft);
    if (!parsed.success) {
      setMessage(
        parsed.error.issues
          .slice(0, 3)
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join(' · '),
      );
      return;
    }
    try {
      useWorkspaceStore.getState().setConfiguration(parsed.data, name);
      setMessage(
        'Configuración aplicada. Ejecuta de nuevo para obtener resultados de este escenario.',
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo aplicar.');
    }
  }
  function add() {
    const id = 'ABCDEFGHIJKLMNOPQRST'
      .split('')
      .find((letter) => !draft.activities.some((a) => a.id === letter));
    if (id)
      setDraft((current) => ({
        ...current,
        activities: [
          ...current.activities,
          {
            id,
            name: `Actividad ${id}`,
            optimistic: 1,
            most_likely: 2,
            pessimistic: 3,
            predecessors: [],
            visual_key: 'accessories',
          },
        ],
      }));
  }
  async function restore() {
    try {
      const project = await getDefaultProject(AbortSignal.timeout(10000));
      setDraft({
        ...draft,
        activities: project.activities,
        deadline: project.deadline,
        daily_penalty: project.daily_penalty,
      });
      setMessage('Ejemplo restaurado en el formulario. Pulsa Aplicar cambios para utilizarlo.');
    } catch {
      setMessage('No se pudo recuperar el ejemplo.');
    }
  }
  return (
    <form onSubmit={apply}>
      <section className="panel">
        <div className="panel-heading">
          <h3>Parámetros del contrato y simulación</h3>
          <span className="subtle-badge">Días simulados · USD</span>
        </div>
        <div className="parameter-grid">
          <label className="name-field">
            Nombre del proyecto
            <input
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            Distribución
            <select
              value={draft.distribution}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  distribution: event.target.value as SimulationRequest['distribution'],
                })
              }
            >
              <option value="triangular">Triangular · inversa</option>
              <option value="beta_pert">Beta-PERT · rechazo</option>
            </select>
          </label>
          <label>
            Réplicas
            <input
              type="number"
              min="2"
              max="50000"
              required
              value={Number.isFinite(draft.replications) ? draft.replications : ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  replications: event.target.value === '' ? NaN : Number(event.target.value),
                })
              }
            />
          </label>
          <label>
            Semilla del LCG
            <input
              type="number"
              min="0"
              max="4294967295"
              required
              value={Number.isFinite(draft.seed) ? draft.seed : ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  seed: event.target.value === '' ? NaN : Number(event.target.value),
                })
              }
            />
          </label>
          <label>
            Plazo contractual (días)
            <input
              type="number"
              min="0.001"
              max="1000000"
              step="any"
              required
              value={Number.isFinite(draft.deadline) ? draft.deadline : ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  deadline: event.target.value === '' ? NaN : Number(event.target.value),
                })
              }
            />
          </label>
          <label>
            Multa por día (USD)
            <input
              type="number"
              min="0"
              max="1000000"
              step="any"
              required
              value={Number.isFinite(draft.daily_penalty) ? draft.daily_penalty : ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  daily_penalty: event.target.value === '' ? NaN : Number(event.target.value),
                })
              }
            />
          </label>
        </div>
        <p className="muted">
          El ejemplo usa 17 actividades sintéticas y un plazo de 74 días para explorar el riesgo.
          Puedes cambiarlo para comparar contratos; los tiempos requieren validación antes de
          aplicarlos a una obra real.
        </p>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Red de actividades</h3>
            <p className="muted">
              a ≤ m ≤ b · precedencias fin-inicio · entrega académica: 15–20 actividades
            </p>
          </div>
          <button
            type="button"
            className="button-secondary"
            disabled={draft.activities.length >= 20 || loading}
            onClick={add}
          >
            <Plus size={15} /> Añadir actividad
          </button>
        </div>
        <div className="table-scroll">
          <table className="activity-editor">
            <thead>
              <tr>
                <th>ID</th>
                <th>Actividad</th>
                <th>Optimista a</th>
                <th>Probable m</th>
                <th>Pesimista b</th>
                <th>Predecesoras</th>
                <th>Elemento visual</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {draft.activities.map((activity, index) => (
                <tr key={index}>
                  <td>
                    <input
                      aria-label={`ID actividad ${index + 1}`}
                      required
                      maxLength={32}
                      value={activity.id}
                      onChange={(event) => updateActivity(index, 'id', event.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Nombre actividad ${index + 1}`}
                      required
                      maxLength={120}
                      value={activity.name}
                      onChange={(event) => updateActivity(index, 'name', event.target.value)}
                    />
                  </td>
                  {(['optimistic', 'most_likely', 'pessimistic'] as const).map((field) => (
                    <td key={field}>
                      <input
                        aria-label={`${field} ${activity.id}`}
                        type="number"
                        min="0"
                        max="1000000"
                        step="any"
                        required
                        value={Number.isFinite(activity[field]) ? activity[field] : ''}
                        onChange={(event) =>
                          updateActivity(
                            index,
                            field,
                            event.target.value === '' ? NaN : Number(event.target.value),
                          )
                        }
                      />
                    </td>
                  ))}
                  <td>
                    <input
                      aria-label={`Predecesoras ${activity.id}`}
                      placeholder="A, B"
                      value={activity.predecessors.join(',')}
                      onChange={(event) =>
                        updateActivity(
                          index,
                          'predecessors',
                          event.target.value
                            .split(',')
                            .map((value) => value.trim())
                            .filter(Boolean),
                        )
                      }
                    />
                  </td>
                  <td>
                    <select
                      aria-label={`Elemento visual ${activity.id}`}
                      value={activity.visual_key}
                      onChange={(event) => updateActivity(index, 'visual_key', event.target.value)}
                    >
                      {visualOptions.map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-button danger"
                      aria-label={`Eliminar actividad ${activity.id}`}
                      disabled={draft.activities.length <= 1 || loading}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          activities: draft.activities
                            .filter((_, i) => i !== index)
                            .map((a) => ({
                              ...a,
                              predecessors: a.predecessors.filter((id) => id !== activity.id),
                            })),
                        })
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="form-actions">
        <button disabled={loading} type="submit">
          <Save size={16} /> Aplicar cambios
        </button>
        <button
          disabled={loading}
          type="button"
          className="button-secondary"
          onClick={() => void restore()}
        >
          <RotateCcw size={16} /> Restaurar ejemplo
        </button>
        <span className="muted">
          {draft.activities.length} actividades · {phases.length} fases visuales
        </span>
      </div>
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      <p className="muted">
        Los datos iniciales son ilustrativos. Se admiten duraciones constantes e hitos de cero días;
        no se aceptan ciclos, referencias inexistentes o valores no finitos.
      </p>
    </form>
  );
}
export function ConfigurationPage() {
  const configuration = useWorkspaceStore((s) => s.configuration);
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">MODELO DEL PROYECTO</span>
          <h2>Actividades y configuración</h2>
        </div>
        <Link className="button-secondary" to="/pert">
          Ver red PERT y Gantt
        </Link>
      </div>
      {configuration ? (
        <ConfigurationForm initial={configuration} />
      ) : (
        <p role="status">Conectando con el backend para cargar las 17 actividades de ejemplo…</p>
      )}
    </>
  );
}
