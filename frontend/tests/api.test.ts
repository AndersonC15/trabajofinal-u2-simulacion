import { describe, expect, it, vi } from 'vitest';
import { ApiError, getHealth, getDefaultProject, requestJson } from '../src/services/api';
import project from '../../contracts/examples/project.json';

describe('cliente HTTP', () => {
  it('valida la respuesta de salud', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ status: 'ok', service: 'constructsim-api' })),
        ),
    );
    expect((await getHealth(new AbortController().signal)).status).toBe('ok');
  });
  it('interpreta la configuración real de ejemplo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(project))));
    expect((await getDefaultProject(new AbortController().signal)).activities).toHaveLength(17);
  });
  it('distingue HTTP 501 de un resultado exitoso', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: { code: 'feature_not_implemented', message: 'Pendiente de implementación.' },
          }),
          { status: 501 },
        ),
      ),
    );
    const promise = requestJson('/simulations/monte-carlo');
    await expect(promise).rejects.toBeInstanceOf(ApiError);
    await expect(promise).rejects.toMatchObject({ status: 501, code: 'feature_not_implemented' });
  });
  it('propaga un error de conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(getHealth(new AbortController().signal)).rejects.toThrow('offline');
  });
  it('rechaza una respuesta que no cumple el contrato', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'fake' }))),
    );
    await expect(getHealth(new AbortController().signal)).rejects.toThrow('contrato');
  });
  it('transmite la cancelación al transporte', async () => {
    const controller = new AbortController();
    const transport = vi.fn().mockImplementation((_url: string, options: RequestInit) => {
      expect(options.signal?.aborted).toBe(true);
      return Promise.reject(new DOMException('Cancelado', 'AbortError'));
    });
    vi.stubGlobal('fetch', transport);
    controller.abort();
    await expect(getHealth(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
  });
});
