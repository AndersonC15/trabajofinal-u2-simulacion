import { expect, it } from 'vitest';
import { activityProgress } from '../src/utils/activityProgress';
it('conserva el contrato compartido de avance e hitos', () => {
  expect(activityProgress(5, 0, 10)).toBe(0.5);
  expect(activityProgress(4, 5, 5)).toBe(0);
  expect(activityProgress(5, 5, 5)).toBe(1);
});
