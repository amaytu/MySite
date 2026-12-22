import { describe, expect, it } from 'vitest';
import { idade } from '../../src/lib/idade';

describe('idade', () => {
  it('só soma um ano a partir do dia do aniversário', () => {
    expect(idade('2002-02-18', new Date(2026, 11, 21))).toBe(24);
    expect(idade('2002-02-18', new Date(2027, 1, 17))).toBe(24);
    expect(idade('2002-02-18', new Date(2027, 1, 18))).toBe(25);
  });
});
