import type { HealthResponse } from '../types/api';

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'
).replace(/\/+$/, '');

export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${apiBaseUrl}/health`, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new Error(`La API respondió con HTTP ${response.status}.`);
  }

  const data: unknown = await response.json();

  if (
    typeof data !== 'object' ||
    data === null ||
    !('status' in data) ||
    !('service' in data) ||
    data.status !== 'ok' ||
    data.service !== 'constructsim-api'
  ) {
    throw new Error('La respuesta de la API no coincide con el contrato de salud.');
  }

  return { status: data.status, service: data.service };
}
