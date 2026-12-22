/** Geometria do facho: só contas, sem tocar na página. */

/** Quatro posições horizontais em %: topo esquerdo, topo direito, base direita, base esquerda. */
export type Faixa = readonly [number, number, number, number];

export const faixa = ([a, b, c, d]: Faixa) => `polygon(${a}% 0%, ${b}% 0%, ${c}% 100%, ${d}% 100%)`;

/** O contrário do facho: a tela inteira com um vão no formato dele, para ver o que está atrás. */
export const vao = ([a, b, c, d]: Faixa) =>
  `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${a}% 0%, ${b}% 0%, ${c}% 100%, ${d}% 100%, ${a}% 0%)`;

/** Facho que passa das bordas da tela. */
export const TUDO: Faixa = [-4, 104, 104, -4];

/** Facho entre dois outros, com t de 0 a 1. */
export const misturar = (de: Faixa, para: Faixa, t: number): Faixa => {
  const m = (i: 0 | 1 | 2 | 3) => de[i] + (para[i] - de[i]) * t;
  return [m(0), m(1), m(2), m(3)];
};

/** Facho fechado numa fresta inclinada, e aberto por inteiro. */
export const FRESTA = faixa([54, 54, 46, 46]);
export const INTEIRO = faixa([0, 100, 100, 0]);

export const repouso = (largo: boolean): Faixa => (largo ? [50, 56, 38, 0] : [62, 80, 52, -24]);

/**
 * Facho da abertura passando pelo ponto (x, y), em % da tela. Perto do topo, onde a luz nasce,
 * a mira fica presa a uma altura mínima para a base não disparar para os lados.
 */
export function seguir(x: number, largo: boolean, y = 100): Faixa {
  const [a, b] = repouso(largo);
  const abre = largo ? 21 : 38;
  const origem = (a + b) / 2;
  const base = origem + (x - origem) / (Math.max(y, 35) / 100);
  return [a, b, base + abre, base - abre];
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

/** Inclinação do menu: -4 graus. */
export const INCLINACAO = Math.tan((4 * Math.PI) / 180);

/** Facho que atravessa um item na inclinação do menu (-4 graus): largo no nome, estreito na ponta. */
export function mirar({ x, y, altura, largura, virado = false }: Alvo): string {
  const direita = y - INCLINACAO * (largura - x);
  const esquerda = y + INCLINACAO * x;
  const [dir, esq] = virado ? [0.62, 0.25] : [0.25, 0.62];
  const px = (v: number) => `${v.toFixed(1)}px`;
  return `polygon(${px(largura)} ${px(direita - altura * dir)}, ${px(largura)} ${px(direita + altura * dir)}, 0px ${px(esquerda + altura * esq)}, 0px ${px(esquerda - altura * esq)})`;
}

/**
 * Forma entre dois fachos, com t de 0 a 1. O Firefox não anima polígonos em px pelo GSAP,
 * então a conta é feita aqui. Se as unidades forem diferentes, vale direto a forma final.
 */
export function entre(de: string, para: string): (t: number) => string {
  const partes = (s: string) => [...s.matchAll(/(-?[\d.]+)(px|%)/g)];
  const [a, b] = [partes(de), partes(para)];
  if (a.length !== b.length || a.some((p, i) => p[2] !== b[i]![2])) return () => para;
  return (t) => {
    let i = 0;
    return para.replace(/-?[\d.]+(?=px|%)/g, () => {
      const [x, y] = [Number(a[i]![1]), Number(b[i++]![1])];
      return (x + (y - x) * t).toFixed(2);
    });
  };
}

/**
 * Próxima posição de quem persegue um alvo: chega macio, mas sem passar de `limite` px por ms,
 * para nenhuma opção do caminho ser pulada.
 */
export function perseguir(de: number, alvo: number, ms: number, limite = 2): number {
  const falta = alvo - de;
  if (Math.abs(falta) < 0.4) return alvo;
  const passo = falta * (1 - Math.exp(-ms / 60));
  return de + Math.sign(passo) * Math.min(Math.abs(passo), limite * ms);
}

/** O facho do menu aberto até cobrir a cena, com os pontos na mesma ordem de mirar(). */
export const cobrir = (largura: number, altura: number) =>
  `polygon(${largura}px ${-altura}px, ${largura}px ${2 * altura}px, 0px ${2 * altura}px, 0px ${-altura}px)`;
