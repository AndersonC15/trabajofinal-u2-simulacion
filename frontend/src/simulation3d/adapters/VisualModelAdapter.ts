import type { VisualSimulationState } from '../../types/domain';

/** Adapter común para GLB/AnimationMixer y geometrías procedurales. */
export interface VisualModelAdapter {
  update: (state: VisualSimulationState) => void;
  reset: () => void;
  dispose: () => void;
}
