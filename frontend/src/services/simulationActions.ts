import { startSimulation, getSimulation, cancelSimulation } from './api';
import { useWorkspaceStore } from '../store/workspaceStore';
import { usePlaybackStore } from '../store/playbackStore';
import { simulationRequestSchema } from '../schemas/project';
import type { RunResult, SimulationRequest } from '../types/domain';
let controller: AbortController | null = null;
const pause = (milliseconds: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Cancelado', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, milliseconds);
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
  });
export async function calculateRun(
  configuration: SimulationRequest,
  signal: AbortSignal,
  onProgress?: (completed: number, total: number) => void,
): Promise<{ result: RunResult; id: string }> {
  const jobConfiguration = simulationRequestSchema.parse(configuration);
  let job = await startSimulation(jobConfiguration, AbortSignal.timeout(15000));
  try {
    signal.throwIfAborted();
    while (job.status === 'queued' || job.status === 'running') {
      onProgress?.(job.completed, job.total);
      await pause(1000, signal);
      job = await getSimulation(job.id, signal);
    }
    if (job.status !== 'completed' || !job.result)
      throw new Error(job.error || 'El cálculo fue cancelado.');
    return { result: job.result, id: job.id };
  } catch (error) {
    if (signal.aborted) await cancelSimulation(job.id).catch(() => {});
    throw error;
  }
}
export async function executeSimulation(): Promise<void> {
  const state = useWorkspaceStore.getState();
  if (state.loading || !state.configuration) return;
  controller = new AbortController();
  const current = controller;
  useWorkspaceStore.setState({
    loading: true,
    error: '',
    job: null,
    result: null,
    reportJobId: null,
  });
  try {
    const completed = await calculateRun(state.configuration, current.signal, (done, total) =>
      useWorkspaceStore.setState({
        job: { id: '', status: 'running', completed: done, total, result: null, error: null },
      }),
    );
    if (controller !== current || current.signal.aborted) return;
    useWorkspaceStore.setState({
      result: completed.result,
      reportJobId: completed.id,
      loading: false,
      job: {
        id: completed.id,
        status: 'completed',
        completed: state.configuration.replications,
        total: state.configuration.replications,
        result: completed.result,
        error: null,
      },
    });
    usePlaybackStore.getState().load(completed.result.replication);
  } catch (error) {
    if (controller === current && !current.signal.aborted)
      useWorkspaceStore.setState({
        error: error instanceof Error ? error.message : 'No se pudo completar la simulación.',
      });
    if (controller === current) useWorkspaceStore.setState({ loading: false });
  } finally {
    if (controller === current) controller = null;
  }
}
export function stopSimulation() {
  controller?.abort();
  useWorkspaceStore.setState({ error: 'Cálculo cancelado.' });
}
