import { describe, expect, it } from 'vitest';
import { faixa, mirar, repouso, seguir } from '../../src/lib/facho';

const numeros = (p: string) => p.match(/-?[\d.]+/g)!.map(Number);

describe('facho da abertura', () => {
  it('escreve o polígono em porcentagem', () => {
    expect(faixa([50, 56, 38, 0])).toBe('polygon(50% 0%, 56% 0%, 38% 100%, 0% 100%)');
  });
  it('mantém a origem e centra a base no ponteiro', () => {
    for (const largo of [true, false]) {
      const [a, b, c, d] = seguir(70, largo);
      expect([a, b]).toEqual(repouso(largo).slice(0, 2));
      expect((c + d) / 2).toBe(70);
    }
  });
});

describe('facho do menu', () => {
  const alvo = { x: 200, y: 300, altura: 80, largura: 1000 };
  // altura do facho na posição x, por interpolação entre as duas pontas
  const meio = (p: string, x: number, largura: number) => {
    const [, d1, , d2, , e2, , e1] = numeros(p);
    return ((e1! + e2!) / 2) * (1 - x / largura) + ((d1! + d2!) / 2) * (x / largura);
  };
  it('passa pelo centro do item, dos dois lados', () => {
    expect(meio(mirar(alvo), 200, 1000)).toBeCloseTo(300, 0);
    expect(meio(mirar({ ...alvo, virado: true }), 200, 1000)).toBeCloseTo(300, 0);
  });
  it('é mais largo do lado do nome', () => {
    const [, d1, , d2, , e2, , e1] = numeros(mirar(alvo));
    expect(e2! - e1!).toBeGreaterThan(d2! - d1!);
    const [, v1, , v2, , w2, , w1] = numeros(mirar({ ...alvo, virado: true }));
    expect(v2! - v1!).toBeGreaterThan(w2! - w1!);
  });
});
