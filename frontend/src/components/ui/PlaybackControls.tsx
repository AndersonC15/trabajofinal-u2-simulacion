import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { usePlaybackStore } from '../../store/playbackStore';
import { number } from '../../utils/format';
export function PlaybackControls() {
  const time = usePlaybackStore((s) => s.currentTime),
    total = usePlaybackStore((s) => s.totalDuration),
    speed = usePlaybackStore((s) => s.playbackSpeed),
    status = usePlaybackStore((s) => s.playbackState),
    hasActivities = usePlaybackStore((s) => s.activities.length > 0);
  const ready = total > 0;
  const finished = hasActivities && time >= total;
  const progress = ready ? time / total : 0;
  const percentage = finished ? 100 : Math.min(99, Math.floor(progress * 100));
  return (
    <div className="playback-controls">
      <div className="transport">
        <button
          aria-label={status === 'playing' ? 'Pausar reproducción' : 'Reproducir réplica'}
          disabled={!ready}
          onClick={() =>
            status === 'playing'
              ? usePlaybackStore.getState().pause()
              : (() => {
                  if (time >= total) usePlaybackStore.getState().reset();
                  usePlaybackStore.getState().play();
                })()
          }
        >
          {status === 'playing' ? <Pause size={17} /> : <Play size={17} />}
          <span>
            {status === 'playing' ? 'Pausar' : time >= total && ready ? 'Repetir' : 'Reproducir'}
          </span>
        </button>
        <button
          aria-label="Reiniciar réplica"
          title="Volver al inicio"
          disabled={!ready}
          onClick={() => usePlaybackStore.getState().reset()}
        >
          <RotateCcw size={16} />
        </button>
        <button
          aria-label="Avanzar cinco días"
          title="Avanzar cinco días"
          disabled={!ready}
          onClick={() => usePlaybackStore.getState().seek(time + 5)}
        >
          <SkipForward size={16} />
        </button>
        <label className="speed-control">
          Velocidad
          <select
            aria-label="Velocidad de reproducción"
            value={speed}
            onChange={(event) => usePlaybackStore.getState().setSpeed(Number(event.target.value))}
          >
            {[0.1, 0.25, 0.5, 1, 2, 5, 10].map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="timeline-control">
        <label htmlFor="simulation-clock">
          Recorrido de la obra <strong>{number(percentage, 0)} %</strong>
        </label>
        <input
          id="simulation-clock"
          aria-label="Tiempo simulado"
          type="range"
          min="0"
          max={total || 1}
          step="any"
          value={time}
          disabled={!ready}
          onChange={(event) => {
            const next = Number(event.target.value);
            // HTML range serializes floats with less precision than the schedule.
            const atEnd = Math.abs(total - next) <= Number.EPSILON * Math.max(1, total) * 8;
            usePlaybackStore.getState().seek(atEnd ? total : next);
          }}
        />
      </div>
      <span className="time-label">
        Día de la obra
        <br />
        <strong>
          {number(time)} / {number(total)} días
        </strong>
      </span>
    </div>
  );
}
