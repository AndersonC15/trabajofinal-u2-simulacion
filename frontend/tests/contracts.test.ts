import { describe, expect, it } from 'vitest';
import project from '../../contracts/examples/project.json';
import request from '../../contracts/examples/simulation-request.json';
import replication from '../../contracts/examples/replication.demo.json';
import summary from '../../contracts/examples/monte-carlo.demo.json';
import { projectSchema, simulationRequestSchema } from '../src/schemas/project';
import { monteCarloSchema, replicationSchema } from '../src/schemas/results';

describe('contratos compartidos y validación de entradas', () => {
  it('interpreta los mismos JSON del backend', () => {
    expect(projectSchema.parse(project).activities).toHaveLength(17);
    expect(projectSchema.parse(project).deadline).toBe(74);
    expect(simulationRequestSchema.parse(request).deadline).toBe(project.deadline);
    expect(simulationRequestSchema.parse(request).replications).toBe(50000);
    expect(replicationSchema.parse(replication).is_demo).toBe(true);
    expect(monteCarloSchema.parse(summary).is_demo).toBe(true);
  });
  it.each([
    ['seed', -1],
    ['seed', 2 ** 32],
    ['seed', true],
    ['replications', 50001],
    ['replications', 1],
    ['deadline', NaN],
    ['deadline', Infinity],
    ['daily_penalty', -1],
    ['distribution', 'normal'],
    ['activities', []],
  ])('rechaza %s inválido: %s', (field, value) => {
    expect(simulationRequestSchema.safeParse({ ...request, [field]: value }).success).toBe(false);
  });
  it.each(['duplicate', 'times', 'predecessor', 'self', 'cycle', 'too_many'])(
    'rechaza una red inválida: %s',
    (caseName) => {
      const data = structuredClone(request);
      if (caseName === 'duplicate') data.activities[1].id = 'A';
      if (caseName === 'times') data.activities[0].optimistic = 100;
      if (caseName === 'predecessor') data.activities[0].predecessors = ['missing'];
      if (caseName === 'cycle') data.activities[0].predecessors = ['Q'];
      if (caseName === 'self') data.activities[0].predecessors = ['A'];
      if (caseName === 'too_many') data.activities.push(...data.activities.slice(0, 4));
      expect(simulationRequestSchema.safeParse(data).success).toBe(false);
    },
  );
  it('rechaza un resultado con tiempos incompatibles', () => {
    const data = structuredClone(replication);
    data.activities[0].end = 999;
    expect(replicationSchema.safeParse(data).success).toBe(false);
  });
});
