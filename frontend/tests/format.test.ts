import { describe, expect, it } from 'vitest';
import { exactNumber, percent } from '../src/utils/format';

describe('precisión de resultados y contrato', () => {
  it('muestra una réplica de 50.000 sin ocultarla como cero o certeza', () => {
    expect(percent(1 / 50000)).toBe('0,002 %');
    expect(percent(49999 / 50000)).toBe('99,998 %');
    expect(percent(0.60188)).toBe('60,188 %');
  });
  it('usa cotas para probabilidades menores que la precisión visual', () => {
    expect(percent(1e-8)).toBe('<0,001 %');
    expect(percent(1 - 1e-8)).toBe('>99,999 %');
    expect(percent(0)).toBe('0,000 %');
    expect(percent(1)).toBe('100,000 %');
  });
  it('conserva los decimales del plazo, incluso en notación científica', () => {
    expect(exactNumber(74.12345678901234)).toBe('74,12345678901234');
    expect(exactNumber(74.5)).toBe('74,5');
    expect(exactNumber(1e-200)).toBe('1e-200');
  });
});
