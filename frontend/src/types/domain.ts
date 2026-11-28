import type { components } from './generated-api';
export type Activity = components['schemas']['ActivitySchema'];
export type Project = components['schemas']['ProjectSchema'];
export type SimulationRequest = components['schemas']['MonteCarloRequest'];
export type ActivityResult = components['schemas']['ActivityResultSchema'];
export type ReplicationResult = components['schemas']['ReplicationResponse'];
export type MonteCarloResult = components['schemas']['MonteCarloResponse'];
export type HistogramBin = components['schemas']['HistogramBin'];
export type ScheduleResult = components['schemas']['ScheduleResponse'];
export type RunResult = components['schemas']['RunResponse'];
export type SimulationJob = components['schemas']['JobResponse'];
export type Scenario = components['schemas']['ScenarioResponse'];
export type ValidationResult = components['schemas']['ValidationResponse'];
export type ApiErrorResponse = components['schemas']['ErrorResponse'];
export type PlaybackState = 'idle' | 'paused' | 'playing' | 'finished';
export interface VisualSimulationState {
  activities: ActivityResult[];
  currentTime: number;
  playbackSpeed: number;
  playbackState: PlaybackState;
  totalDuration: number;
}
