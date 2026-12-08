import { useState } from 'react';
import type { FormEvent } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { validateRandomness } from '../services/api';
import type { ValidationResult } from '../types/domain';
import { number } from '../utils/format';
export function ValidationPage() {
  const configuration = useWorkspaceStore((s) => s.configuration);
  const [mode, setMode] = useState('lcg'),
    [samples, setSamples] = useState('5000'),
    [seed, setSeed] = useState(String(configuration?.seed ?? 12345)),
    [significance, setSignificance] = useState('0.05'),
    [a, setA] = useState('2'),
    [m, setM] = useState('5'),
    [b, setB] = useState('10'),
    [result, setResult] = useState<ValidationResult | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setResult(null);
    try {
      setResult(
        await validateRandomness(
          {
            seed: Number(seed),
            samples: Number(samples),
            significance: Number(significance),
            ...(mode === 'lcg'
              ? {}
              : {
                  distribution: mode,
                  optimistic: Number(a),
                  most_likely: Number(m),
                  pessimistic: Number(b),
                }),
          },
          mode !== 'lcg',
        ),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo ejecutar la validación.');
    } finally {
      setBusy(false);
    }
  }
  const names = {
    chi_square: 'Chi-cuadrado',
    kolmogorov_smirnov: 'Kolmogorov–Smirnov',
    runs: 'Prueba de rachas',
  };
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">DIAGNÓSTICO DE GENERACIÓN ALEATORIA</span>
          <h2>Validación estadística</h2>
        </div>
        <span className="subtle-badge">LCG32 · estado independiente</span>
      </div>
      <section className="panel">
        <h3>Configurar las pruebas</h3>
        <form onSubmit={submit} className="parameter-grid">
          <label>
            Muestra
            <select value={mode} onChange={(event) => setMode(event.target.value)}>
              <option value="lcg">LCG · Uniforme [0,1)</option>
              <option value="triangular">Distribución Triangular</option>
              <option value="beta_pert">Distribución Beta-PERT</option>
            </select>
          </label>
          <label>
            Semilla
            <input
              type="number"
              required
              min="0"
              max="4294967295"
              value={seed}
              onChange={(event) => setSeed(event.target.value)}
            />
          </label>
          <label>
            Tamaño de muestra
            <input
              type="number"
              required
              min="20"
              max="50000"
              value={samples}
              onChange={(event) => setSamples(event.target.value)}
            />
          </label>
          <label>
            Significancia por prueba
            <input
              type="number"
              required
              step="any"
              min="0.001"
              max="0.99"
              value={significance}
              onChange={(event) => setSignificance(event.target.value)}
            />
          </label>
          {mode !== 'lcg' && (
            <>
              <label>
                Optimista a
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={a}
                  onChange={(event) => setA(event.target.value)}
                />
              </label>
              <label>
                Probable m
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={m}
                  onChange={(event) => setM(event.target.value)}
                />
              </label>
              <label>
                Pesimista b
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={b}
                  onChange={(event) => setB(event.target.value)}
                />
              </label>
            </>
          )}
          <div className="form-actions">
            <button disabled={busy} type="submit">
              {busy ? 'Evaluando muestra…' : 'Ejecutar pruebas'}
            </button>
          </div>
        </form>
      </section>
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      {result && (
        <>
          <div className="inline-metrics">
            <span>
              Media muestral <strong>{number(result.sample_mean, 5)}</strong>
            </span>
            <span>
              Varianza <strong>{number(result.sample_variance, 5)}</strong>
            </span>
            <span>
              Mínimo / máximo{' '}
              <strong>
                {number(result.sample_min, 4)} / {number(result.sample_max, 4)}
              </strong>
            </span>
          </div>
          <section className="panel table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Prueba</th>
                  <th>Estadístico</th>
                  <th>p-valor</th>
                  <th>Decisión</th>
                  <th>Método y condiciones</th>
                </tr>
              </thead>
              <tbody>
                {result.tests.map((test) => (
                  <tr key={test.name}>
                    <td>{names[test.name]}</td>
                    <td>{test.statistic === null ? '—' : number(test.statistic, 5)}</td>
                    <td>{test.p_value === null ? '—' : number(test.p_value, 6)}</td>
                    <td>
                      <span
                        className={
                          test.status === 'not_applicable'
                            ? 'tag-muted'
                            : test.rejected
                              ? 'tag-critical'
                              : 'tag-success'
                        }
                      >
                        {test.status === 'not_applicable'
                          ? 'No aplicable'
                          : test.rejected
                            ? 'Se rechaza H₀'
                            : 'No se rechaza H₀'}
                      </span>
                    </td>
                    <td className="test-details">{test.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <p className="notice">{result.note}</p>
        </>
      )}
      <section className="panel">
        <h3>Qué contrastan estas pruebas</h3>
        <p>
          Chi-cuadrado compara frecuencias en intervalos equiprobables; KS compara la CDF con
          parámetros conocidos. Para Triangular y Beta-PERT se utiliza la transformación integral de
          probabilidad. Rachas evalúa el orden respecto de la mediana y omite sus empates.
        </p>
        <p className="muted">
          Las duraciones constantes se identifican como no aplicables para pruebas continuas. No se
          garantiza que toda semilla supere todos los contrastes, ni se interpretan como una
          certificación criptográfica.
        </p>
      </section>
    </>
  );
}
