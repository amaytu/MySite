import { describe, expect, it } from 'vitest';
import { curvaDaLogo } from '../../src/lib/simbolo';

describe('logo no lugar da letra', () => {
  it('ocupa a altura da letra e fica no meio da largura', () => {
    const n = curvaDaLogo(930, 726, -726)
      .match(/-?[\d.]+/g)!
      .map(Number);
    const x = n.filter((_, i) => i % 2 === 0);
    const y = n.filter((_, i) => i % 2 === 1);
    expect(Math.min(...y)).toBeCloseTo(-726, 0);
    expect(Math.max(...y)).toBeCloseTo(0, 0);
    expect(Math.min(...x)).toBeCloseTo(930 - Math.max(...x), 0);
  });
});
