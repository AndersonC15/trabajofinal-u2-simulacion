import type { HealthResponse } from '../types/api';
import type {
  Project,
  SimulationRequest,
  MonteCarloResult,
  SimulationJob,
  Scenario,
  RunResult,
  ValidationResult,
  ReplicationResult,
  ScheduleResult,
} from '../types/domain';
import { z } from 'zod';
import { projectSchema, simulationRequestSchema } from '../schemas/project';
import {
  errorSchema,
  monteCarloSchema,
  replicationSchema,
  activityResultSchema,
} from '../schemas/results';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(
  /\/+$/,
  '',
);
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
export async function requestJson(
  path: string,
  options: RequestInit = {},
  timeoutMs = 10000,
): Promise<unknown> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      response.status,
      'invalid_response',
      'El servidor no devolvió una respuesta JSON válida.',
    );
  }
  if (!response.ok) {
    const error = errorSchema.safeParse(data);
    throw new ApiError(
      response.status,
      error.success ? error.data.error.code : 'http_error',
      error.success ? error.data.error.message : `Error HTTP ${response.status}.`,
    );
  }
  return data;
}
const scheduleSchema = z.strictObject({
  total_duration: z.number().finite().nonnegative(),
  activities: z.array(activityResultSchema),
  critical_activity_ids: z.array(z.string()),
  representative_critical_path: z.array(z.string()),
});
export const runSchema = z.strictObject({
  summary: monteCarloSchema,
  deterministic: scheduleSchema,
  replication: replicationSchema,
  cdf: z.array(
    z.strictObject({
      duration: z.number().finite().nonnegative(),
      probability: z.number().min(0).max(1),
    }),
  ),
  percentiles: z.record(z.string(), z.number().finite()),
  confidence_interval: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
  elapsed_seconds: z.number().finite().nonnegative(),
  algorithm_version: z.string(),
  rng_final_state: z.number().int().nonnegative(),
});
const jobSchema = z.strictObject({
  id: z.string(),
  status: z.enum(['queued', 'running', 'completed', 'failed', 'cancelled']),
  completed: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  result: runSchema.nullable(),
  error: z.string().nullable(),
});
export const scenarioSchema = z.strictObject({
  id: z.string(),
  name: z.string().min(1).max(120),
  description: z.string().max(1000),
  created_at: z.string(),
  configuration: simulationRequestSchema,
});
const validationSchema = z.strictObject({
  seed: z.number().int(),
  samples: z.number().int(),
  tests: z.array(
    z.strictObject({
      name: z.enum(['chi_square', 'kolmogorov_smirnov', 'runs']),
      statistic: z.number().finite().nonnegative().nullable(),
      p_value: z.number().min(0).max(1).nullable(),
      rejected: z.boolean().nullable(),
      status: z.enum(['computed', 'not_applicable']),
      details: z.string(),
    }),
  ),
  sample_mean: z.number().finite(),
  sample_variance: z.number().finite().nonnegative(),
  sample_min: z.number().finite(),
  sample_max: z.number().finite(),
  significance: z.number().min(0).max(1),
  distribution: z.string(),
  note: z.string(),
});
export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  const data = await requestJson('/health', { signal });
  if (
    typeof data !== 'object' ||
    data === null ||
    !('status' in data) ||
    !('service' in data) ||
    data.status !== 'ok' ||
    data.service !== 'constructsim-api'
  )
    throw new Error('La respuesta de la API no coincide con el contrato de salud.');
  return { status: data.status, service: data.service };
}
export async function getDefaultProject(signal: AbortSignal): Promise<Project> {
  return projectSchema.parse(await requestJson('/projects/default', { signal }));
}
export async function runMonteCarlo(
  request: SimulationRequest,
  signal: AbortSignal,
): Promise<MonteCarloResult> {
  return monteCarloSchema.parse(
    await requestJson(
      '/simulations/monte-carlo',
      { method: 'POST', body: JSON.stringify(request), signal },
      130000,
    ),
  );
}
export async function startSimulation(
  configuration: SimulationRequest,
  signal: AbortSignal,
): Promise<SimulationJob> {
  return jobSchema.parse(
    await requestJson('/simulations/jobs', {
      method: 'POST',
      body: JSON.stringify(configuration),
      signal,
    }),
  );
}
export async function getSimulation(id: string, signal?: AbortSignal): Promise<SimulationJob> {
  return jobSchema.parse(
    await requestJson(`/simulations/jobs/${encodeURIComponent(id)}`, { signal }),
  );
}
export async function cancelSimulation(id: string): Promise<SimulationJob> {
  return jobSchema.parse(
    await requestJson(`/simulations/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  );
}
export async function replayReplication(
  configuration: SimulationRequest,
  index: number,
  signal?: AbortSignal,
): Promise<ReplicationResult> {
  return replicationSchema.parse(
    await requestJson(
      '/simulations/replay',
      {
        method: 'POST',
        body: JSON.stringify({ ...configuration, replication_index: index }),
        signal,
      },
      130000,
    ),
  );
}
export async function analyzeProject(
  configuration: SimulationRequest,
  signal?: AbortSignal,
): Promise<ScheduleResult> {
  return scheduleSchema.parse(
    await requestJson('/pert/analyze', {
      method: 'POST',
      body: JSON.stringify({
        distribution: configuration.distribution,
        activities: configuration.activities,
      }),
      signal,
    }),
  );
}
export async function listScenarios(signal?: AbortSignal): Promise<Scenario[]> {
  return z.array(scenarioSchema).parse(await requestJson('/scenarios', { signal }));
}
export async function saveScenario(
  name: string,
  configuration: SimulationRequest,
  description = '',
): Promise<Scenario> {
  return scenarioSchema.parse(
    await requestJson('/scenarios', {
      method: 'POST',
      body: JSON.stringify({ name, description, configuration }),
    }),
  );
}
export async function deleteScenario(id: string): Promise<void> {
  await requestJson(`/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
export async function validateRandomness(
  payload: Record<string, unknown>,
  distribution: boolean,
  signal?: AbortSignal,
): Promise<ValidationResult> {
  return validationSchema.parse(
    await requestJson(
      `/validation/${distribution ? 'distributions' : 'lcg'}`,
      { method: 'POST', body: JSON.stringify(payload), signal },
      130000,
    ),
  );
}
export function reportUrl(id: string): string {
  return `${apiBaseUrl}/reports/${encodeURIComponent(id)}.pdf`;
}
export type { RunResult };
