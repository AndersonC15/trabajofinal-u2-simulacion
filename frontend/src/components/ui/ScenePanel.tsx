import { lazy, Suspense } from 'react';
import {
  Maximize,
  Layers3,
  CheckCircle2,
  Clock3,
  Shovel,
  Flag,
  Truck,
  Footprints,
} from 'lucide-react';
import { SceneErrorBoundary } from '../../simulation3d/scene/SceneErrorBoundary';
import { usePlaybackStore } from '../../store/playbackStore';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { PlaybackControls } from './PlaybackControls';
import { phases, number, exactNumber } from '../../utils/format';
import {
  truckPose,
  haulageLabels,
  crewDeparture,
} from '../../simulation3d/animations/siteLogistics';
const ConstructionScene = lazy(() => import('../../simulation3d/scene/ConstructionScene'));
export function ScenePanel() {
  const activities = usePlaybackStore((s) => s.activities),
    time = usePlaybackStore((s) => s.currentTime),
    total = usePlaybackStore((s) => s.totalDuration),
    state = usePlaybackStore((s) => s.playbackState);
  const deadline = useWorkspaceStore((s) => s.configuration?.deadline);
  const ready = activities.length > 0;
  const finished = ready && time >= total;
  const late = deadline !== undefined && (finished ? total > deadline : time > deadline);
  const excavation = activities.find((a) => a.visual_key === 'excavation');
  const truck = truckPose(activities, time, total);
  const departure = crewDeparture(activities, total);
  const phase = phases.find((p) =>
    activities.some((a) => p.keys.includes(a.visual_key) && time >= a.start && time < a.end),
  );
  return (
    <section className="scene-panel" aria-label="Recorrido de la construcción">
      <div className="scene-viewport">
        <div className="scene-overlay">
          <span className={state === 'playing' ? 'live-badge' : 'scene-badge'}>
            {state === 'playing' && <i />}
            {finished
              ? '100 % construida'
              : ready
                ? state === 'playing'
                  ? 'Construcción en curso'
                  : 'Construcción en pausa'
                : 'Vista previa · acabado final'}
          </span>
          <span className="scene-badge">
            <Layers3 size={15} />
            {finished
              ? 'Obra entregada'
              : phase
                ? `Fase: ${phase.name}`
                : 'Vivienda de dos plantas'}
          </span>
        </div>
        <SceneErrorBoundary>
          <Suspense
            fallback={
              <div className="scene-loading" role="status">
                Preparando la escena 3D…
              </div>
            }
          >
            <ConstructionScene />
          </Suspense>
        </SceneErrorBoundary>
        <div className="scene-help">
          <span>Arrastra para girar · desplaza para acercar</span>
          <button
            aria-label="Ampliar escena"
            title="Ver en pantalla completa"
            onClick={(event) =>
              void event.currentTarget.closest('.scene-panel')?.requestFullscreen?.()
            }
          >
            <Maximize size={16} />
          </button>
        </div>
      </div>
      <div className={`construction-summary${late ? ' delayed' : finished ? ' delivered' : ''}`}>
        {finished ? <CheckCircle2 size={19} /> : <Clock3 size={19} />}
        <div>
          <strong>
            {finished
              ? late
                ? 'Vivienda terminada con retraso'
                : 'Vivienda terminada dentro del plazo'
              : ready
                ? late
                  ? 'Plazo superado · obra en curso'
                  : 'Del terreno a la entrega'
                : 'Explora el resultado de tu futura obra'}
          </strong>
          <p>
            {ready
              ? finished
                ? `Duración: ${number(total)} días${deadline !== undefined ? ` · Plazo: ${exactNumber(deadline)} días${late ? ` · Retraso: ${number(total - deadline)} días` : ''}` : ''}.`
                : `Día ${number(time)} de ${number(total)}${deadline !== undefined ? ` · Entrega pactada: día ${exactNumber(deadline)}` : ''}. Usa Reproducir o selecciona una etapa.`
              : 'Configura las actividades y ejecuta la simulación para ver cómo se construye paso a paso.'}
          </p>
        </div>
      </div>
      {ready && (
        <div className="logistics-status" aria-label="Movimientos en obra">
          <span>
            <Truck size={15} />
            Volqueta: {haulageLabels[truck.phase]}
          </span>
          <span>
            <Footprints size={15} />
            Personal:{' '}
            {finished || time >= departure.end
              ? 'Fuera de la obra'
              : time >= departure.start
                ? 'Saliendo por el acceso peatonal'
                : 'Recorrido y trabajo en obra'}
          </span>
        </div>
      )}
      <div className="scene-shortcuts" aria-label="Momentos de la obra">
        <button
          disabled={!excavation}
          onClick={() => {
            if (!excavation) return;
            usePlaybackStore
              .getState()
              .seek(excavation.start + (excavation.end - excavation.start) * 0.05);
            usePlaybackStore.getState().setSpeed(0.25);
            usePlaybackStore.getState().play();
          }}
        >
          <Shovel size={15} />
          Ver excavación
        </button>
        <button
          disabled={!ready || total <= 0}
          onClick={() => {
            usePlaybackStore.getState().seek(departure.start);
            usePlaybackStore.getState().setSpeed(0.1);
            usePlaybackStore.getState().play();
          }}
        >
          <Footprints size={15} />
          Ver salida del personal
        </button>
        <button
          disabled={!ready || deadline === undefined}
          onClick={() => {
            if (deadline !== undefined) usePlaybackStore.getState().seek(deadline);
          }}
        >
          <Clock3 size={15} />
          Ver plazo pactado
        </button>
        <button disabled={!ready} onClick={() => usePlaybackStore.getState().seek(total)}>
          <Flag size={15} />
          Ver obra terminada
        </button>
      </div>
      <PlaybackControls />
    </section>
  );
}
