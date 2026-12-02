export function activityProgress(time: number, start: number, end: number): number {
  if (![time, start, end].every(Number.isFinite) || end < start)
    throw new Error('Intervalo de actividad inválido.');
  if (start === end) return time >= end ? 1 : 0;
  return Math.max(0, Math.min(1, (time - start) / (end - start)));
}
