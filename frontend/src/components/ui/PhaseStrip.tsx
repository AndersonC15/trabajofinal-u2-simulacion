import { CheckCircle2, Circle, Layers3 } from 'lucide-react';
import { usePlaybackStore } from '../../store/playbackStore';
import { phases } from '../../utils/format';
export function PhaseStrip() {
  const activities = usePlaybackStore((s) => s.activities),
    time = usePlaybackStore((s) => s.currentTime);
  return (
    <section className="panel phase-panel">
      <h2>
        <Layers3 size={15} /> Fases del proyecto · selecciona una para recorrerla
      </h2>
      <div className="phase-strip">
        {phases.map((phase, index) => {
          const rows = activities.filter((a) => phase.keys.includes(a.visual_key));
          const done = rows.length > 0 && rows.every((a) => time >= a.end);
          const active = !done && rows.some((a) => time >= a.start && time < a.end);
          return (
            <button
              key={phase.name}
              className={done ? 'phase done' : active ? 'phase active' : 'phase'}
              disabled={!rows.length}
              title={`Ir al inicio de ${phase.name.toLowerCase()}`}
              onClick={() =>
                usePlaybackStore.getState().seek(Math.min(...rows.map((a) => a.start)))
              }
            >
              {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              <span>
                {index + 1}. {phase.name}
                {active && <small>En progreso</small>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
