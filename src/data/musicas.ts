/** Músicas do mini player; a ordem é sorteada a cada visita. `id` é o código do vídeo no YouTube. */
export const musicas = [
  { id: 'LUjGtyYEi90', titulo: 'Weird Fishes/Arpeggi', artista: 'Radiohead' },
  { id: 'GJkuTz58Ccg', titulo: 'Slow Dancing in the Dark', artista: 'Joji' },
  { id: 'XWsOMjaBK5U', titulo: 'Diamond Eyes', artista: 'Deftones' },
  { id: 'OCwb7LaEHzw', titulo: 'Feel', artista: 'Lies of P' },
  { id: 'WVZ6r-ld52k', titulo: 'Die For You', artista: 'Valorant e Grabbitz' },
  { id: 'pqrUQrAcfo4', titulo: 'Do I Wanna Know?', artista: 'Arctic Monkeys' },
  { id: '8Gl9h5FZdxk', titulo: 'Heaven Can Wait', artista: 'Michael Jackson' },
  { id: 'qU9mHegkTc4', titulo: '505', artista: 'Arctic Monkeys' },
  { id: 'qBoQzo98EpQ', titulo: 'Heart to Heart', artista: 'Mac DeMarco' },
] as const;

/** Capa do disco: nesses vídeos ela ocupa o quadrado central da miniatura. */
export const capa = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
