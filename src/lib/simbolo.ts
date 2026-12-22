/** A logo: um A que também é uma #. Quatro barras, num desenho de 202,4 por 192 a partir de (0, 4). */
export const barras = [
  [64, 4, 104, 4, 62, 196, 14, 196],
  [112, 4, 150, 4, 180, 196, 132, 196],
  [18.4, 67.7, 190.4, 55.7, 184, 86.1, 12, 98.2],
  [6.4, 126.5, 202.4, 112.8, 196, 143.3, 0, 157],
] as const;

/** A logo como curva de SVG, na altura de uma letra e no meio da largura dela. */
export function curvaDaLogo(largura: number, altura: number, topo: number): string {
  const escala = altura / 192;
  const esquerda = (largura - 202.4 * escala) / 2;
  const ponto = (v: number, i: number) =>
    (i % 2 ? topo + (v - 4) * escala : esquerda + v * escala).toFixed(1);
  return barras.map((b) => `M${b.map(ponto).join(' ')}Z`).join(' ');
}
