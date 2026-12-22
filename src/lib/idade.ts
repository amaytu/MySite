/** Idade em anos completos numa data. `nascimento` no formato AAAA-MM-DD. */
export function idade(nascimento: string, hoje: Date = new Date()): number {
  const [ano, mes, dia] = nascimento.split('-').map(Number);
  const fezAniversario =
    hoje.getMonth() + 1 > mes || (hoje.getMonth() + 1 === mes && hoje.getDate() >= dia);
  return hoje.getFullYear() - ano - (fezAniversario ? 0 : 1);
}
