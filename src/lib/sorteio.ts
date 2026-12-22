/** Posições de 0 a total - 1 em ordem sorteada. A primeira nunca é `evitar`. */
export function sortear(total: number, evitar = -1, acaso: () => number = Math.random): number[] {
  const ordem = Array.from({ length: total }, (_, i) => i);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(acaso() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j]!, ordem[i]!];
  }
  if (total > 1 && ordem[0] === evitar) ordem.push(ordem.shift()!);
  return ordem;
}
