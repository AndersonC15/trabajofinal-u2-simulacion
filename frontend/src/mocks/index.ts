import { replicationSchema } from '../schemas/results';
import type { ReplicationResult } from '../types/domain';

export function demoModeEnabled(): boolean {
  return import.meta.env.DEV && import.meta.env.VITE_ENABLE_MOCKS === 'true';
}

export async function loadDemoReplication(): Promise<ReplicationResult> {
  if (import.meta.env.PROD || !demoModeEnabled()) {
    throw new Error('El modo demostración está desactivado.');
  }
  const data = await import('../../../contracts/examples/replication.demo.json');
  return replicationSchema.parse(data.default);
}
