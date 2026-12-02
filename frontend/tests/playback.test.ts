import { afterEach, describe, expect, it, vi } from 'vitest';
import replication from '../../contracts/examples/replication.demo.json';
import { replicationSchema } from '../src/schemas/results';
import { usePlaybackStore } from '../src/store/playbackStore';
import { activityProgress } from '../src/utils/activityProgress';
import { demoModeEnabled, loadDemoReplication } from '../src/mocks';

afterEach(() => usePlaybackStore.setState(usePlaybackStore.getInitialState(), true));

describe('reproducción y demostraciones', () => {
  it('comienza sin datos y detenido', () => {
    expect(usePlaybackStore.getState()).toMatchObject({
      currentTime: 0,
      playbackSpeed: 1,
      playbackState: 'idle',
      source: 'none',
      activities: [],
    });
  });
  it('reproduce, pausa y desplaza el tiempo sin modificar el resultado', () => {
    const data = replicationSchema.parse(replication);
    const original = structuredClone(data);
    const store = usePlaybackStore.getState();
    store.load(data);
    store.play();
    store.setSpeed(2);
    store.advance(3);
    expect(usePlaybackStore.getState().currentTime).toBe(6);
    store.pause();
    store.advance(10);
    expect(usePlaybackStore.getState().currentTime).toBe(6);
    store.seek(1000);
    expect(usePlaybackStore.getState().currentTime).toBe(data.total_duration);
    store.reset();
    expect(usePlaybackStore.getState().currentTime).toBe(0);
    expect(data).toEqual(original);
  });
  it('limita el reloj a la duración y finaliza', () => {
    const store = usePlaybackStore.getState();
    store.load(replicationSchema.parse(replication));
    store.play();
    store.advance(1000);
    expect(usePlaybackStore.getState().playbackState).toBe('finished');
  });
  it.each([NaN, Infinity, -1, 101])('rechaza una velocidad inválida: %s', (speed) => {
    expect(() => usePlaybackStore.getState().setSpeed(speed)).toThrow();
  });
  it('normaliza el progreso y representa los hitos instantáneos', () => {
    expect(activityProgress(5, 0, 10)).toBe(0.5);
    expect(activityProgress(12, 0, 10)).toBe(1);
    expect(activityProgress(-1, 0, 10)).toBe(0);
    expect(activityProgress(4, 5, 5)).toBe(0);
    expect(activityProgress(5, 5, 5)).toBe(1);
    expect(() => activityProgress(NaN, 0, 10)).toThrow();
  });
  it('no permite activar mocks en producción', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_ENABLE_MOCKS', 'true');
    expect(demoModeEnabled()).toBe(false);
    await expect(loadDemoReplication()).rejects.toThrow('desactivado');
  });
});
