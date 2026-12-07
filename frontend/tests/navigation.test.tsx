import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/routes';
import { useWorkspaceStore } from '../src/store/workspaceStore';
import project from '../../contracts/examples/project.json';
vi.mock('../src/simulation3d/scene/ConstructionScene', () => ({
  default: () => <div>Escena 3D</div>,
}));
afterEach(() => useWorkspaceStore.setState(useWorkspaceStore.getInitialState(), true));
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
});
