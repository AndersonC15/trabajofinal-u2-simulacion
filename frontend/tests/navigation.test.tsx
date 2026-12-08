import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/routes';
import { SimulationPage } from '../src/pages/SimulationPage';
import * as api from '../src/services/api';
import { simulationRequestSchema } from '../src/schemas/project';
import { usePlaybackStore } from '../src/store/playbackStore';
import { useWorkspaceStore } from '../src/store/workspaceStore';
import type { ReplicationResult } from '../src/types/domain';
import project from '../../contracts/examples/project.json';
import evidence from '../../docs/examples/ConstructSim-resultados-ejemplo.json';
vi.mock('../src/simulation3d/scene/ConstructionScene', () => ({
  default: () => <div>Escena 3D</div>,
}));
afterEach(() => {
  useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true);
  usePlaybackStore.setState(usePlaybackStore.getInitialState(), true);
});
describe('layout y navegación', () => {
  it('muestra el tablero y permite editar las actividades reales del ejemplo', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation((url: string) =>
          Promise.resolve(
            new Response(
              JSON.stringify(
                url.endsWith('/projects/default')
                  ? project
                  : { status: 'ok', service: 'constructsim-api' },
              ),
            ),
          ),
        ),
    );
    render(
      <MemoryRouter>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Construir con una visión del riesgo.' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Actividades (PERT)' }));
    expect(
      await screen.findByRole('heading', { name: 'Actividades y configuración' }),
    ).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Entrega de la vivienda')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ConstructSim/ })).toBeInTheDocument();
    expect(screen.queryByText('API disponible.')).not.toBeInTheDocument();
    expect(screen.queryByText('Nacional de Loja')).not.toBeInTheDocument();
  });
  it('resuelve una ruta inexistente sin romper la navegación', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(
      <MemoryRouter initialEntries={['/missing']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });
  it.each(['cambiar la configuración', 'salir de la página'])(
    'descarta la respuesta de una réplica al %s',
    async (action) => {
      const configuration = simulationRequestSchema.parse(evidence.configuration);
      const result = api.runSchema.parse(evidence.result);
      useWorkspaceStore.setState({ configuration, result });
      let resolveReplay!: (replication: ReplicationResult) => void;
      const replay = vi.spyOn(api, 'replayReplication').mockReturnValue(
        new Promise((resolve) => {
          resolveReplay = resolve;
        }),
      );
      const view = render(
        <MemoryRouter>
          <SimulationPage />
        </MemoryRouter>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Cargar réplica' }));
      expect(replay).toHaveBeenCalledOnce();
      if (action === 'salir de la página') {
        view.unmount();
        expect(replay.mock.calls[0][2]?.aborted).toBe(true);
      } else {
        act(() => {
          useWorkspaceStore.getState().setConfiguration({ ...configuration, deadline: 80 });
        });
      }
      await act(async () => resolveReplay(result.replication));
      expect(usePlaybackStore.getState().source).toBe('none');
    },
  );
});
