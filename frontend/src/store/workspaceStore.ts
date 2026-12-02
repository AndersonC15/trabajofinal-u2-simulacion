import { create } from 'zustand';
import type { Project, RunResult, SimulationJob, SimulationRequest } from '../types/domain';
import { usePlaybackStore } from './playbackStore';

interface WorkspaceState {
  configuration: SimulationRequest | null;
  projectName: string;
  sourceNote: string;
  result: RunResult | null;
  job: SimulationJob | null;
  reportJobId: string | null;
  error: string;
  loading: boolean;
  initialized: boolean;
  loadProject: (project: Project) => void;
  setConfiguration: (configuration: SimulationRequest, name?: string) => void;
}
export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  configuration: null,
  projectName: 'Construcción de vivienda unifamiliar',
  sourceNote: 'Datos académicos ilustrativos',
  result: null,
  job: null,
  reportJobId: null,
  error: '',
  loading: false,
  initialized: false,
  loadProject: (project) => {
    if (get().configuration) return;
    set({
      configuration: {
        seed: 12345,
        distribution: 'triangular',
        replications: 50000,
        deadline: project.deadline,
        daily_penalty: project.daily_penalty,
        activities: project.activities,
      },
      initialized: true,
    });
  },
  setConfiguration: (configuration, name) => {
    if (get().loading)
      throw new Error('Cancela o finaliza el cálculo antes de cambiar el escenario.');
    usePlaybackStore.setState(usePlaybackStore.getInitialState(), true);
    set({
      configuration,
      projectName: name || get().projectName,
      result: null,
      job: null,
      reportJobId: null,
      error: '',
    });
  },
}));
