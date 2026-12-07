import { useState } from 'react';
import { Download, FileText, CheckCircle2 } from 'lucide-react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { reportUrl } from '../services/api';
import { EmptyState } from '../components/ui/EmptyState';
import { number, percent } from '../utils/format';
export function ReportPage() {
  const result = useWorkspaceStore((s) => s.result),
    jobId = useWorkspaceStore((s) => s.reportJobId),
    configuration = useWorkspaceStore((s) => s.configuration),
    name = useWorkspaceStore((s) => s.projectName);
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  function downloadResults() {
    if (!configuration || !result) return;
    const blob = new Blob(
      [
        JSON.stringify(
          { format: 'constructsim-results', version: 1, configuration, result },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ConstructSim-resultados.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Resultados JSON descargados con la precisión numérica del cálculo.');
  }
  async function download() {
    if (!jobId) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(reportUrl(jobId), { signal: AbortSignal.timeout(20000) });
      if (!response.ok)
        throw new Error(
          'La ejecución ya no está disponible en el servidor. Vuelve a calcular el escenario para generar su informe.',
        );
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'ConstructSim-informe.pdf';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Informe PDF generado con los resultados de esta ejecución.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo generar el PDF.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">DOCUMENTACIÓN DE LA EJECUCIÓN</span>
          <h2>Informe del proyecto</h2>
        </div>
      </div>
      {!result || !configuration ? (
        <EmptyState
          title="Calcula el proyecto para generar su informe"
          text="El PDF se genera desde una ejecución real, con entradas, gráficos, métodos y resultados."
        />
      ) : (
        <div className="report-layout">
          <section className="panel report-cover">
            <div className="report-icon">
              <FileText size={48} />
            </div>
            <span className="eyebrow">CONSTRUCTSIM · PERT ESTOCÁSTICO</span>
            <h2>{name}</h2>
            <p>Evaluación del riesgo de incumplimiento contractual</p>
            <div className="report-meta">
              <span>{number(result.summary.replications, 0)} réplicas</span>
              <span>{configuration.distribution}</span>
              <span>Semilla {configuration.seed}</span>
            </div>
            <strong className="report-probability">
              {percent(result.summary.compliance_probability)}
            </strong>
            <span>Probabilidad estimada de cumplimiento</span>
            <button disabled={busy || !jobId} onClick={() => void download()}>
              <Download size={17} />
              {busy ? 'Generando PDF…' : 'Descargar informe PDF'}
            </button>
            <button className="button-secondary" onClick={downloadResults}>
              <Download size={17} /> Descargar resultados JSON
            </button>
            <small>ConstructSim · Informe de planificación y riesgo</small>
          </section>
          <section className="panel">
            <h3>Contenido del informe</h3>
            <ul className="report-contents">
              {[
                'Configuración y procedencia de los datos',
                'Probabilidades, duración, variabilidad y multa esperada',
                'Histograma y distribución acumulada de duraciones',
                'Intervalo de confianza de muestreo al 95%',
                `${configuration.activities.length} actividades y sus índices de criticidad`,
                'Plan determinista y actividades críticas',
                'Deducción de la inversa triangular por tramos y rechazo Beta-PERT',
                'Semilla, versión del algoritmo y estado final del LCG',
                'Métodos matemáticos, supuestos y limitaciones',
              ].map((item) => (
                <li key={item}>
                  <CheckCircle2 size={17} />
                  {item}
                </li>
              ))}
            </ul>
            <p className="muted">
              El informe conserva los resultados y supuestos de este análisis. Descárgalo para
              compartirlo. Guarda también el escenario para poder repetir o comparar el cálculo más
              adelante.
            </p>
            <p className="muted">
              El PDF presenta cifras resumidas. El archivo de resultados JSON conserva los números
              del cálculo y las entradas sin redondeo adicional; guárdalo como evidencia.
            </p>
          </section>
        </div>
      )}
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
    </>
  );
}
