/** Geometria do facho: só contas, sem tocar na página. */

/** Quatro posições horizontais em %: topo esquerdo, topo direito, base direita, base esquerda. */
export type Faixa = readonly [number, number, number, number];

export const faixa = ([a, b, c, d]: Faixa) => `polygon(${a}% 0%, ${b}% 0%, ${c}% 100%, ${d}% 100%)`;

/** Facho fechado numa fresta inclinada, e aberto por inteiro. */
export const FRESTA = faixa([54, 54, 46, 46]);
export const INTEIRO = faixa([0, 100, 100, 0]);

export const repouso = (largo: boolean): Faixa => (largo ? [50, 56, 38, 0] : [62, 80, 52, -24]);

/** Facho da abertura com a base em volta de x (em %). */
export function seguir(x: number, largo: boolean): Faixa {
  const [a, b] = repouso(largo);
  const abre = largo ? 21 : 38;
  return [a, b, x + abre, x - abre];
}

export interface Alvo {
  /** centro do item e altura dele, em px, relativos à cena */
  x: number;
  y: number;
  altura: number;
  /** largura da cena em px */
  largura: number;
  /** nomes à direita, facho apontando para a esquerda */
  virado?: boolean;
}

const INCLINACAO = Math.tan((4 * Math.PI) / 180);

/** Facho que atravessa um item na inclinação do menu (-4 graus): largo no nome, estreito na ponta. */
export function mirar({ x, y, altura, largura, virado = false }: Alvo): string {
  const direita = y - INCLINACAO * (largura - x);
  const esquerda = y + INCLINACAO * x;
  const [dir, esq] = virado ? [0.62, 0.25] : [0.25, 0.62];
  const px = (v: number) => `${v.toFixed(1)}px`;
  return `polygon(${px(largura)} ${px(direita - altura * dir)}, ${px(largura)} ${px(direita + altura * dir)}, 0px ${px(esquerda + altura * esq)}, 0px ${px(esquerda - altura * esq)})`;
}

/** O facho do menu aberto até cobrir a cena, com os pontos na mesma ordem de mirar(). */
export const cobrir = (largura: number, altura: number) =>
  `polygon(${largura}px ${-altura}px, ${largura}px ${2 * altura}px, 0px ${2 * altura}px, 0px ${-altura}px)`;
