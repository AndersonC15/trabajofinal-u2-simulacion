import { BarChart3 } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { executeSimulation } from '../../services/simulationActions';
export function EmptyState({
  title = 'Tu análisis comienza aquí',
  text = 'Ejecuta el modelo para obtener resultados calculados con tu configuración.',
}: {
  title?: string;
  text?: string;
}) {
  const ready = useWorkspaceStore((s) => Boolean(s.configuration)),
    busy = useWorkspaceStore((s) => s.loading);
  return (
    <div className="empty-state">
      <BarChart3 size={35} />
      <h2>{title}</h2>
      <p>{text}</p>
      <button disabled={!ready || busy} onClick={() => void executeSimulation()}>
        {busy ? 'Calculando…' : 'Ejecutar Monte Carlo'}
      </button>
    </div>
  );
}
