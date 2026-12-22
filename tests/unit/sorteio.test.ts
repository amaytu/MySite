import { describe, expect, it } from 'vitest';
import { sortear } from '../../src/lib/sorteio';

describe('sorteio das músicas', () => {
  it('traz todas uma vez e nunca começa pela da visita anterior', () => {
    const primeiras = new Set<number>();
    for (let i = 0; i < 500; i++) {
      const ordem = sortear(9, 4);
      expect([...ordem].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      primeiras.add(ordem[0]!);
    }
    expect(primeiras.has(4)).toBe(false);
    expect(primeiras.size).toBe(8);
  });
});
