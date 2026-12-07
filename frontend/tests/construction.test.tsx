import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import replication from '../../contracts/examples/replication.demo.json';
import project from '../../contracts/examples/project.json';
import { replicationSchema } from '../src/schemas/results';
import { usePlaybackStore } from '../src/store/playbackStore';
import { useWorkspaceStore } from '../src/store/workspaceStore';
import {
  constructionProgress,
  excavationPose,
} from '../src/simulation3d/animations/constructionState';
import { ScenePanel } from '../src/components/ui/ScenePanel';

vi.mock('../src/simulation3d/scene/ConstructionScene', () => ({
  default: () => <div>Escena 3D</div>,
}));
const replica = replicationSchema.parse(replication);
afterEach(() => {
  cleanup();
  usePlaybackStore.setState(usePlaybackStore.getInitialState(), true);
  useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true);
});
function load(deadline: number) {
  useWorkspaceStore.getState().loadProject(project);
  useWorkspaceStore
    .getState()
    .setConfiguration({ ...useWorkspaceStore.getState().configuration!, deadline });
  usePlaybackStore.getState().load(replica);
}
describe('construcción y plazo contractual', () => {
  it('separa la vista previa del cronograma calculado', () => {
    render(<ScenePanel />);
    expect(screen.getByText('Vista previa · acabado final')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver obra terminada' })).toBeDisabled();
    expect(screen.getByRole('slider', { name: 'Tiempo simulado' })).toBeDisabled();
  });
  it.each([replica.total_duration, replica.total_duration + 10])(
    'termina dentro del plazo %s, incluyendo igualdad exacta',
    async (deadline) => {
      load(deadline);
      render(<ScenePanel />);
      await userEvent.click(screen.getByRole('button', { name: 'Ver obra terminada' }));
      expect(screen.getByText('Vivienda terminada dentro del plazo')).toBeInTheDocument();
      expect(usePlaybackStore.getState().currentTime).toBe(replica.total_duration);
    },
  );
  it('muestra obra pendiente en el plazo y vivienda completa al finalizar aunque haya retraso', async () => {
    const deadline = replica.total_duration / 2;
    load(deadline);
    render(<ScenePanel />);
    await userEvent.click(screen.getByRole('button', { name: 'Ver plazo pactado' }));
    expect(usePlaybackStore.getState().currentTime).toBe(deadline);
    expect(screen.queryByText('Obra entregada')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver obra terminada' }));
    expect(screen.getByText('Vivienda terminada con retraso')).toBeInTheDocument();
    expect(screen.getByText('Obra entregada')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver excavación' }));
    expect(usePlaybackStore.getState().playbackState).toBe('playing');
    expect(screen.queryByText('Obra entregada')).not.toBeInTheDocument();
  });
  it('permite observar la salida a velocidad lenta y volver a la excavación', async () => {
    load(replica.total_duration + 10);
    render(<ScenePanel />);
    await userEvent.click(screen.getByRole('button', { name: 'Ver salida del personal' }));
    expect(usePlaybackStore.getState().playbackState).toBe('playing');
    expect(usePlaybackStore.getState().playbackSpeed).toBe(0.1);
    expect(screen.getByText('Personal: Saliendo por el acceso peatonal')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver excavación' }));
    expect(usePlaybackStore.getState().playbackSpeed).toBe(0.25);
    expect(screen.getByText('Volqueta: Cargando tierra')).toBeInTheDocument();
  });
  it('reserva el 100 % para el final real del cronograma', async () => {
    load(replica.total_duration + 10);
    usePlaybackStore.getState().seek(replica.total_duration * 0.9999);
    render(<ScenePanel />);
    expect(screen.getByText('99 %')).toBeInTheDocument();
    expect(screen.queryByText('100 % construida')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver obra terminada' }));
    expect(screen.getByText('100 %')).toBeInTheDocument();
    expect(screen.getByText('100 % construida')).toBeInTheDocument();
  });
  it('reconstruye todas las fases al retroceder, sin depender del orden de los frames', () => {
    for (const activity of replica.activities) {
      expect(
        constructionProgress(
          replica.activities,
          replica.total_duration,
          replica.total_duration,
          activity.visual_key,
        ),
      ).toBe(1);
      if (activity.start > 0)
        expect(
          constructionProgress(replica.activities, 0, replica.total_duration, activity.visual_key),
        ).toBe(0);
      expect(
        constructionProgress(
          replica.activities,
          activity.end,
          replica.total_duration,
          activity.visual_key,
        ),
      ).toBe(1);
    }
    expect(
      constructionProgress(replica.activities, 0, replica.total_duration, 'custom-finish'),
    ).toBe(0);
    expect(
      constructionProgress(
        replica.activities,
        replica.total_duration,
        replica.total_duration,
        'custom-finish',
      ),
    ).toBe(1);
  });
  it('el cucharón alcanza posiciones continuas y recoge antes de descargar', () => {
    const pose = excavationPose(0.36 / 6);
    const x = 3.4 * Math.cos(pose.shoulder) + 2.6 * Math.cos(pose.shoulder + pose.elbow);
    const y = 3.4 * Math.sin(pose.shoulder) + 2.6 * Math.sin(pose.shoulder + pose.elbow);
    expect(x).toBeGreaterThan(2.5);
    expect(x).toBeLessThan(3.6);
    expect(y).toBeCloseTo(-2.15);
    expect(pose.loaded).toBe(true);
    expect(pose.dumping).toBe(false);
    expect(excavationPose(0.85 / 6).dumping).toBe(true);
    expect(excavationPose(0.9 / 6).loaded).toBe(false);
    expect(excavationPose(0)).toEqual(excavationPose(1));
  });
});
