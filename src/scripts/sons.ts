/** Sons das interações, gerados na hora. O navegador só libera áudio depois do primeiro gesto. */
import { secoes } from '../data/site';
import { $, $$ } from './luz';

const VOLUME = 0.5; // de 0 a 1
const PASSO = 120; // px de rolagem entre um tique e outro
const ESCALA = [0, 3, 5, 7, 10, 12, 15]; // pentatônica menor, em semitons
const tom = (i: number, base = 220) => base * 2 ** (ESCALA[i % ESCALA.length]! / 12);

const botao = $<HTMLButtonElement>('#sons');
const disco = $('.disco');
const menu = $<HTMLDialogElement>('#menu');

let mesa: { ctx: AudioContext; saida: GainNode; ruido: AudioBuffer } | null = null;
let ligados = true;
try {
  ligados = localStorage.getItem('sons') !== 'nao';
} catch {
  // sem armazenamento, começa ligado
}

function acordar() {
  if (!ligados) return;
  if (!mesa) {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    const saida = ctx.createGain();
    saida.connect(ctx.destination);
    const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const dados = ruido.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    mesa = { ctx, saida, ruido };
  }
  if (mesa.ctx.state !== 'running') void mesa.ctx.resume();
  // com música tocando, os sons ficam por baixo dela
  mesa.saida.gain.value = VOLUME * (disco.classList.contains('ligado') ? 0.45 : 1);
}

/** Sobe rápido e some: a curva de volume de todos os sons. */
function curva(volume: number, quando: number, dura: number, ataque: number) {
  const g = mesa!.ctx.createGain();
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.exponentialRampToValueAtTime(volume, quando + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
  g.connect(mesa!.saida);
  return g;
}

interface Nota {
  para?: number;
  dura?: number;
  volume?: number;
  tipo?: OscillatorType;
  atraso?: number;
}
function nota(de: number, { para = de, dura = 0.12, volume = 0.2, tipo, atraso = 0 }: Nota = {}) {
  if (!mesa || !ligados) return;
  const t = mesa.ctx.currentTime + atraso;
  const o = mesa.ctx.createOscillator();
  o.type = tipo ?? 'triangle';
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(para, t + dura);
  o.connect(curva(volume, t, dura, 0.004));
  o.start(t);
  o.stop(t + dura);
}

/** O facho passando: ruído filtrado que sobe ou desce. */
function sopro(de: number, para: number, dura: number, volume = 0.22) {
  if (!mesa || !ligados) return;
  const t = mesa.ctx.currentTime;
  const fonte = mesa.ctx.createBufferSource();
  fonte.buffer = mesa.ruido;
  const filtro = mesa.ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.Q.value = 1.4;
  filtro.frequency.setValueAtTime(de, t);
  filtro.frequency.exponentialRampToValueAtTime(para, t + dura);
  fonte.connect(filtro).connect(curva(volume, t, dura, dura * 0.45));
  fonte.start(t);
  fonte.stop(t + dura);
}

const clique = () => nota(520, { para: 180, dura: 0.07, volume: 0.3 });
const toque = () => nota(240, { para: 130, dura: 0.05, volume: 0.12, tipo: 'sine' });
function projeto(i: number) {
  sopro(500, 2200, 0.4, 0.16);
  nota(tom(i, 330), { dura: 0.28, volume: 0.2 });
}

for (const tipo of ['pointerdown', 'pointerup', 'keydown'])
  addEventListener(tipo, acordar, { capture: true, passive: true });

let viagem = 0; // quando o menu levou a uma seção: o fechamento já tem som próprio
document.addEventListener(
  'click',
  (e) => {
    const alvo = (e.target as Element).closest<HTMLElement>('a, button');
    if (!alvo) return toque();
    if (alvo.matches('.tema button')) {
      const dia = (alvo as HTMLButtonElement).value === 'dia';
      sopro(dia ? 300 : 2400, dia ? 2400 : 300, 0.5);
      nota(tom(dia ? 0 : 5, 330), { dura: 0.2 });
      nota(tom(dia ? 5 : 0, 330), { dura: 0.35, atraso: 0.1 });
    } else if (alvo.matches('[data-abrir]')) {
      clique();
      sopro(250, 1800, 0.6);
    } else if (alvo.matches('#menu .menu a')) {
      viagem = performance.now();
      clique();
      sopro(300, 3000, 0.9, 0.28);
    } else if (alvo.matches('.palco .menu a')) {
      projeto($$('.menu a', alvo.closest('.camada')!).indexOf(alvo));
    } else if (alvo !== botao) clique();
  },
  { capture: true },
);
menu.addEventListener('close', () => {
  if (performance.now() - viagem > 2000) sopro(1800, 250, 0.45);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  if ((e.target as Element).matches('.palco .menu a')) projeto(e.key === 'ArrowDown' ? 1 : 0);
});

function passar(item: Element) {
  if (mesa?.ctx.state !== 'running') return;
  const i = item.parentElement ? [...item.parentElement.children].indexOf(item) : 0;
  nota(tom(i, 660), { dura: 0.05, volume: 0.05, tipo: 'sine' });
}

// ponteiro sobre o que responde a ele: um tom por item da lista
let sob: Element | null = null;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse' || mesa?.ctx.state !== 'running') return;
  const alvo = (e.target as Element).closest('a, button, .favoritos dl > div');
  if (alvo === sob) return;
  sob = alvo;
  if (!alvo || alvo.matches('#menu .menu a')) return;
  passar(alvo.closest('li') ?? alvo);
});
// no menu o som acompanha o facho, que acende o item mesmo com o ponteiro ao lado do nome
menu.addEventListener('aceso', (e) => passar((e.target as Element).closest('li')!));

// rolagem: tiques de uma roda, mais fortes quanto mais rápida
let antes = scrollY;
let andou = 0;
let ultimo = 0;
addEventListener(
  'scroll',
  () => {
    const passo = scrollY - antes;
    antes = scrollY;
    if (mesa?.ctx.state !== 'running') return;
    andou += Math.abs(passo);
    const agora = performance.now();
    if (andou < PASSO || agora - ultimo < 50) return;
    andou = 0;
    ultimo = agora;
    const volume = Math.min(0.03 + Math.abs(passo) / 1200, 0.09);
    nota(passo > 0 ? 300 : 380, { para: 160, dura: 0.03, volume });
  },
  { passive: true },
);

// cada seção que cruza o meio da tela tem a sua nota
const ouvinte = new IntersectionObserver(
  (entradas) => {
    if (mesa?.ctx.state !== 'running') return;
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      const i = secoes.findIndex((s) => s.id === target.id);
      nota(tom(i), { dura: 0.7, volume: 0.12, tipo: 'sine' });
      nota(tom(i) * 2, { dura: 0.5, volume: 0.05, tipo: 'sine', atraso: 0.06 });
    }
  },
  { rootMargin: '-50% 0px -50% 0px' },
);
for (const s of secoes) ouvinte.observe($(`#${s.id}`));

function pintar() {
  botao.textContent = ligados ? 'Desligar sons' : 'Ligar sons';
}
botao.addEventListener('click', () => {
  ligados = !ligados;
  try {
    localStorage.setItem('sons', ligados ? 'sim' : 'nao');
  } catch {
    // sem armazenamento, vale só nesta visita
  }
  pintar();
  acordar();
  nota(tom(0, 330), { dura: 0.2 });
  nota(tom(5, 330), { dura: 0.35, atraso: 0.1 });
});
pintar();
botao.hidden = false;
