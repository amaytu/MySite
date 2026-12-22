import { describe, expect, it } from 'vitest';
import {
  cobrir,
  entre,
  faixa,
  mirar,
  misturar,
  perseguir,
  repouso,
  seguir,
  TUDO,
  vao,
} from '../../src/lib/facho';

const numeros = (p: string) => p.match(/-?[\d.]+/g)!.map(Number);

describe('facho da abertura', () => {
  it('escreve o polígono em porcentagem', () => {
    expect(faixa([50, 56, 38, 0])).toBe('polygon(50% 0%, 56% 0%, 38% 100%, 0% 100%)');
  });
  it('mantém a origem e centra a base no ponteiro', () => {
    for (const largo of [true, false]) {
      const [a, b, c, d] = seguir(70, largo);
      expect([a, b]).toEqual(repouso(largo).slice(0, 2));
      expect((c + d) / 2).toBeCloseTo(70);
    }
  });
  it('passa pelo ponteiro na altura em que ele está', () => {
    for (const largo of [true, false]) {
      const [a, b, c, d] = seguir(10, largo, 50);
      expect((a + b) / 4 + (c + d) / 4).toBeCloseTo(10);
    }
  });
});

describe('abertura do facho na página', () => {
  it('vai do facho parado até passar das bordas', () => {
    expect(misturar([50, 50, 10, 10], TUDO, 0)).toEqual([50, 50, 10, 10]);
    expect(misturar([50, 50, 10, 10], TUDO, 1)).toEqual(TUDO);
  });
  it('recorta o vão de dentro da tela inteira', () => {
    expect(vao([40, 60, 70, 30])).toContain('evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%');
    expect(vao([40, 60, 70, 30])).toContain('40% 0%, 60% 0%, 70% 100%, 30% 100%, 40% 0%');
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
  it('cobre a cena com os pontos na mesma ordem, para a animação não torcer', () => {
    const [ax, ay, bx, by, cx, cy, dx, dy] = numeros(cobrir(1000, 600));
    const [mx1, , mx2, , mx3, , mx4] = numeros(mirar(alvo));
    expect([ax, bx, cx, dx]).toEqual([mx1, mx2, mx3, mx4]);
    expect(Math.max(ay!, dy!)).toBeLessThanOrEqual(0);
    expect(Math.min(by!, cy!)).toBeGreaterThanOrEqual(600);
  });
  it('é mais largo do lado do nome', () => {
    const [, d1, , d2, , e2, , e1] = numeros(mirar(alvo));
    expect(e2! - e1!).toBeGreaterThan(d2! - d1!);
    const [, v1, , v2, , w2, , w1] = numeros(mirar({ ...alvo, virado: true }));
    expect(v2! - v1!).toBeGreaterThan(w2! - w1!);
  });
});

describe('movimento do facho', () => {
  it('interpola ponto a ponto e mantém as unidades', () => {
    const meio = entre('polygon(100px 0px, 50% -10px)', 'polygon(200.0px 10px, 0% 10px)');
    expect(meio(0.5)).toBe('polygon(150.00px 5.00px, 25.00% 0.00px)');
    expect(entre('polygon(50% 0%)', 'polygon(5px 0px)')(0.3)).toBe('polygon(5px 0px)');
  });
  it('persegue o alvo sem pular opções nem passar dele', () => {
    let y = 0;
    let quadros = 0;
    while (y !== 400 && quadros < 200) {
      const proximo = perseguir(y, 400, 16.7);
      expect(proximo).toBeGreaterThan(y);
      expect(proximo - y).toBeLessThan(48); // meia opção por quadro
      y = proximo;
      quadros++;
    }
    expect(y).toBe(400);
    expect(quadros).toBeLessThan(45);
  });
});
