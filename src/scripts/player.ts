/** Mini player: toca a lista de src/data/musicas.ts pela API de incorporação do YouTube. */
import { capa, musicas } from '../data/musicas';
import { FRESTA, INTEIRO } from '../lib/facho';
import { sortear } from '../lib/sorteio';
import { topo } from './abertura';
import { $, $$ } from './luz';
import { calmo, gsap, largo } from './movimento';

const VOLUME = 45; // de 0 a 100

interface Video {
  playVideo(): void;
  pauseVideo(): void;
  loadVideoById(id: string): void;
  setVolume(volume: number): void;
  unMute(): void;
}
interface ApiYouTube {
  Player: new (el: HTMLElement, opcoes: object) => Video;
}
declare global {
  interface Window {
    YT?: ApiYouTube;
    onYouTubeIframeAPIReady?: () => void;
  }
}
const FIM = 0;
const TOCANDO = 1;
const PAUSADO = 2;

const caixa = $('.player');
const disco = $('.disco', caixa);
const capas = $('.capas', caixa);
const botao = $<HTMLButtonElement>('button', caixa);
const [titulo, artista] = [$('b', caixa), $('.faixa span', caixa)];
const atalhos = $$<HTMLButtonElement>('[data-tocar]');
const som = { volume: 0 };

/** Cada visita sorteia a ordem e começa por uma música diferente da visita anterior. */
function ordemDaVisita() {
  try {
    const ultima = musicas.findIndex((m) => m.id === localStorage.getItem('musica'));
    const ordem = sortear(musicas.length, ultima);
    localStorage.setItem('musica', musicas[ordem[0]!]!.id);
    return ordem;
  } catch {
    return sortear(musicas.length); // sem armazenamento, a anterior pode se repetir
  }
}
const ordem = ordemDaVisita();
let atual = ordem[0]!;
let carregada = -1; // música que está no vídeo
let ligado = false;
let falhas = 0;
let video: Video | null = null;
let abrindo: Promise<Video> | null = null;

function pintar(aviso = '') {
  const m = musicas[atual]!;
  titulo.textContent = m.titulo;
  artista.textContent = aviso || m.artista;
  botao.setAttribute('aria-pressed', String(ligado));
  botao.setAttribute('aria-label', `Som: ${m.titulo}, ${aviso || m.artista}`);
  disco.classList.toggle('ligado', ligado);
  for (const a of atalhos) {
    a.textContent = ligado && a.dataset.tocar === m.id ? 'Silenciar' : 'Ouvir';
  }
}

/** A capa nova se abre por cima da antiga, como o facho. */
function trocarCapa() {
  const nova = new Image();
  nova.alt = '';
  nova.src = capa(musicas[atual]!.id);
  const antigas = [...capas.children];
  capas.append(nova);
  const limpar = () => antigas.forEach((a) => a.remove());
  if (calmo() || !antigas.length) return limpar();
  gsap.fromTo(
    nova,
    { clipPath: FRESTA },
    { clipPath: INTEIRO, duration: 0.8, ease: 'expo.inOut', onComplete: limpar },
  );
}

/** Sem mouse não há como aproximar o ponteiro: o nome aparece sozinho por um instante. */
let relogio = 0;
function mostrarNome() {
  if (matchMedia('(hover: hover)').matches) return;
  caixa.classList.add('aberto');
  clearTimeout(relogio);
  relogio = window.setTimeout(() => caixa.classList.remove('aberto'), 3500);
}

function volume(para: number, duration: number, depois?: () => void) {
  gsap.to(som, {
    volume: para,
    duration,
    ease: 'none',
    overwrite: true,
    onUpdate: () => video?.setVolume(Math.round(som.volume)),
    onComplete: depois,
  });
}

function carregarApi() {
  return new Promise<ApiYouTube>((pronta, falhou) => {
    if (window.YT?.Player) return pronta(window.YT);
    window.onYouTubeIframeAPIReady = () => pronta(window.YT!);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      falhou(new Error('YouTube fora do alcance'));
    };
    document.head.append(script);
  });
}

async function abrirVideo() {
  const YT = await carregarApi();
  carregada = atual;
  return new Promise<Video>((pronto) => {
    const novo = new YT.Player($('.video > *', caixa), {
      host: 'https://www.youtube-nocookie.com',
      width: 356,
      height: 200,
      videoId: musicas[atual]!.id,
      playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3 },
      events: {
        onReady: () => {
          const quadro = $('iframe', caixa);
          quadro.tabIndex = -1;
          quadro.setAttribute('aria-hidden', 'true');
          pronto(novo);
        },
        onStateChange: ({ data }: { data: number }) => mudou(data),
        onError: () => {
          falhas += 1;
          if (falhas < musicas.length) proxima();
          else desligar('Não foi possível tocar');
        },
        onAutoplayBlocked: () => desligar(),
      },
    });
  });
}

function mudou(estado: number) {
  disco.classList.toggle('tocando', estado === TOCANDO);
  if (estado === TOCANDO) falhas = 0;
  if (estado === FIM) proxima();
  // pausa vinda de fora, como a tecla de mídia do teclado
  if (estado === PAUSADO && ligado) desligar();
}

async function ligar(indice = atual) {
  if (indice !== atual) {
    atual = indice;
    trocarCapa();
  }
  ligado = true;
  pintar();
  mostrarNome();
  try {
    abrindo ??= abrirVideo();
    video = await abrindo;
  } catch {
    abrindo = null;
    return desligar('Não foi possível tocar');
  }
  if (!ligado) return;
  video.unMute();
  if (carregada === atual) video.playVideo();
  else {
    carregada = atual;
    video.loadVideoById(musicas[atual]!.id);
  }
  volume(VOLUME, 1.2);
}

/** Silenciar baixa o volume e pausa: ao voltar, a música continua de onde parou. */
function desligar(aviso = '') {
  ligado = false;
  pintar(aviso);
  volume(0, 0.4, () => video?.pauseVideo());
}

function proxima() {
  if (ligado) void ligar(ordem[(ordem.indexOf(atual) + 1) % ordem.length]);
}

botao.addEventListener('click', () => (ligado ? desligar() : void ligar()));
for (const a of atalhos) {
  a.hidden = false;
  a.addEventListener('click', () => {
    const indice = musicas.findIndex((m) => m.id === a.dataset.tocar);
    if (ligado && indice === atual) desligar();
    else void ligar(indice);
  });
}

// no celular o player sai da frente do texto ao descer e volta ao subir
let antes = scrollY;
addEventListener(
  'scroll',
  () => {
    if (Math.abs(scrollY - antes) < 8) return;
    caixa.classList.toggle('recolhido', !largo.matches && scrollY > antes && scrollY > 80);
    antes = scrollY;
  },
  { passive: true },
);

trocarCapa();
pintar();
caixa.hidden = false;
if (!calmo())
  gsap.from(disco, {
    clipPath: FRESTA,
    duration: 0.9,
    delay: topo.classList.contains('montando') ? 2.3 : 0.2,
    ease: 'expo.inOut',
    clearProps: 'clipPath',
  });
