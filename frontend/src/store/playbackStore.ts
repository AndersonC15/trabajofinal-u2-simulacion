import { create } from 'zustand';
import type { ReplicationResult, VisualSimulationState } from '../types/domain';

interface PlaybackStore extends VisualSimulationState {
  source: 'none' | 'demo' | 'simulation';
  load: (result: ReplicationResult) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  seek: (time: number) => void;
  setSpeed: (speed: number) => void;
  advance: (elapsedSeconds: number) => void;
}

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  activities: [],
  currentTime: 0,
  playbackSpeed: 1,
  playbackState: 'idle',
  totalDuration: 0,
  source: 'none',
  load: (result) =>
    set({
      activities: result.activities,
      totalDuration: result.total_duration,
      currentTime: 0,
      playbackState: 'paused',
      source: result.is_demo ? 'demo' : 'simulation',
    }),
  play: () =>
    set((state) => ({
      playbackState: state.totalDuration > state.currentTime ? 'playing' : state.playbackState,
    })),
  pause: () =>
    set((state) => ({ playbackState: state.playbackState === 'idle' ? 'idle' : 'paused' })),
  reset: () =>
    set((state) => ({
      currentTime: 0,
      playbackState: state.source === 'none' ? 'idle' : 'paused',
    })),
  seek: (time) => {
    if (!Number.isFinite(time)) throw new Error('El tiempo debe ser finito.');
    set((state) => ({
      currentTime: Math.max(0, Math.min(time, state.totalDuration)),
      playbackState: state.source === 'none' ? 'idle' : 'paused',
    }));
  },
  setSpeed: (speed) => {
    if (!Number.isFinite(speed) || speed <= 0 || speed > 100)
      throw new Error('La velocidad debe estar entre 0 y 100 días por segundo.');
    set({ playbackSpeed: speed });
  },
  advance: (elapsedSeconds) => {
    const state = get();
    if (state.playbackState !== 'playing' || !Number.isFinite(elapsedSeconds) || elapsedSeconds < 0)
      return;
    const currentTime = Math.min(
      state.totalDuration,
      state.currentTime + elapsedSeconds * state.playbackSpeed,
    );
    set({
      currentTime,
      playbackState: currentTime >= state.totalDuration ? 'finished' : 'playing',
    });
  },
}));
