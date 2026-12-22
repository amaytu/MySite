/** Site parado: depois de um tempo sem uso, um farol varre a tela. Qualquer gesto traz tudo de volta. */
import { faixa, FRESTA } from '../lib/facho';
import { $, $$, criarLuz } from './luz';
import { calmo, gsap, soltarRolagem, travarRolagem } from './movimento';

const ESPERA = 40; // segundos
const ABERTO = faixa([-10, 110, 110, -10]);

export const farol = $('.farol');
export const luzFarol = criarLuz($('.cena', farol));
const linhas = $$('.letras', farol);
const menu = $<HTMLDialogElement>('#menu');
const giro = { x: -110 };
let ligado = false;
let varredura: gsap.core.Tween | undefined;
let ponteiro: [number, number] | null = null;

const iluminar = () => {
  luzFarol.style.clipPath = faixa([49, 51, giro.x + 40, giro.x - 40]);
};

/** AMAYTU vira UTYAMA, e de volta, enquanto a luz está fora da tela. */
export function espelhar(duration = 1.4) {
  for (const linha of linhas) {
    const letras = $$('i', linha);
    const antes = letras.map((l) => l.offsetLeft);
    linha.classList.toggle('ao-contrario');
    gsap.fromTo(
      letras,
      { x: (i: number) => antes[i]! - letras[i]!.offsetLeft },
      { x: 0, duration, ease: 'expo.inOut', stagger: 0.03 },
    );
  }
}

function varrer(para: number) {
  varredura = gsap.to(giro, {
    x: para,
    duration: 4.2,
    ease: 'sine.inOut',
    onUpdate: iluminar,
    onComplete: () => {
      espelhar();
      varredura = gsap.delayedCall(0.7, varrer, [para > 0 ? -110 : 210]);
    },
  });
}

function ligar() {
  if (calmo() || menu.open || document.hidden || ligado) return void espera.restart(true);
  ligado = true;
  travarRolagem();
  farol.hidden = false;
  giro.x = -110;
  iluminar();
  gsap.fromTo(
    farol,
    { clipPath: FRESTA },
    { clipPath: ABERTO, duration: 1.3, ease: 'expo.inOut', overwrite: true },
  );
  varredura = gsap.delayedCall(0.9, varrer, [210]);
}

function desligar() {
  ligado = false;
  varredura?.kill();
  soltarRolagem();
  gsap.to(farol, {
    clipPath: FRESTA,
    duration: 0.6,
    ease: 'expo.inOut',
    overwrite: true,
    onComplete: () => {
      farol.hidden = true;
    },
  });
}

const espera = gsap.delayedCall(ESPERA, ligar);

function acordar(e: Event) {
  if (e instanceof PointerEvent && e.type === 'pointermove') {
    // o navegador repete o último movimento quando algo aparece sob o ponteiro parado
    const [x, y] = ponteiro ?? [e.clientX, e.clientY];
    if (ligado && Math.hypot(e.clientX - x, e.clientY - y) < 6) return;
    ponteiro = [e.clientX, e.clientY];
  }
  espera.restart(true);
  if (!ligado) return;
  // a tecla que acorda não aciona o que estava em foco por baixo
  if (e instanceof KeyboardEvent && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
  desligar();
}

for (const tipo of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'])
  addEventListener(tipo, acordar, { capture: true, passive: tipo !== 'keydown' });
document.addEventListener('visibilitychange', () => espera.restart(true));
