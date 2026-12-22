/** Primeira tela: intro, facho que segue o ponteiro e letras que se soltam ao rolar. */
import { faixa, repouso, seguir, type Faixa } from '../lib/facho';
import { curvaDaLogo } from '../lib/simbolo';
import { $, $$, criarLuz } from './luz';
import {
  calmo,
  gsap,
  largo,
  mover,
  ScrollTrigger,
  soltarRolagem,
  travarRolagem,
} from './movimento';

const raiz = document.documentElement;
export const topo = $('#topo');
export const luzTopo = criarLuz(topo);
const base = $('.camada', topo);
// dentro do facho, o primeiro A do nome é a logo
$('.deitado path', luzTopo).setAttribute('d', curvaDaLogo(930, 726, -726));
$('.empilhado path', luzTopo).setAttribute('d', curvaDaLogo(317.4, 247.8, 0));
let naIntro = false;
let naTela = true;

/** Volta ao lugar e fica balançando de leve, como uma luz pendurada. */
export function descansar() {
  if (naIntro) return;
  const [a, b, c, d] = repouso(largo.matches);
  const volta = mover(luzTopo, faixa([a, b, c, d]), 0.7);
  if (calmo() || !naTela) return;
  volta.eventCallback('onComplete', () => {
    gsap.to(luzTopo, {
      clipPath: faixa([a, b, c + 7, d + 7]),
      duration: 3.6,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  });
}

topo.addEventListener('pointermove', (e) => {
  if (calmo() || naIntro) return;
  const c = topo.getBoundingClientRect();
  const x = ((e.clientX - c.left) / c.width) * 100;
  const y = ((e.clientY - c.top) / c.height) * 100;
  mover(luzTopo, faixa(seguir(x, largo.matches, y)));
});
topo.addEventListener('pointerleave', descansar);
topo.addEventListener('pointercancel', descansar);
topo.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && descansar());
largo.addEventListener('change', descansar);

const barra = $('.barra');
new IntersectionObserver(([e]) => barra.classList.toggle('visivel', !e?.isIntersecting), {
  rootMargin: '-80px 0px 0px',
}).observe(topo);
// fora da tela o facho não gasta quadros
new IntersectionObserver(([e]) => {
  if (naTela === !!e?.isIntersecting) return;
  naTela = !naTela;
  descansar();
}).observe(topo);

/** O facho acende no escuro, varre a tela mostrando o nome, e as letras se montam atrás dele. */
function intro() {
  naIntro = true;
  travarRolagem();
  try {
    sessionStorage.setItem('intro', '1');
  } catch {
    // sem armazenamento, a intro toca de novo na próxima visita
  }
  const [a, b] = repouso(largo.matches);
  const abre = largo.matches ? 24 : 42;
  const em = (x: number, meia = abre): Faixa => [a, b, x + meia, x - meia];
  const letras = $$('.nome g', base);
  // a varredura começa em cima do primeiro A, que na luz é a logo
  const tela = topo.getBoundingClientRect();
  const logo = $$('.nome g:first-child', luzTopo)
    .map((g) => g.getBoundingClientRect())
    .find((r) => r.width);
  const inicio = logo
    ? seguir(
        ((logo.left + logo.width / 2 - tela.left) / tela.width) * 100,
        largo.matches,
        ((logo.top + logo.height / 2 - tela.top) / tela.height) * 100,
      )
    : em(4);
  const meio = (inicio[2] + inicio[3]) / 2;
  const textos = $$('.info p, .controles', topo);

  const tl = gsap.timeline({
    onComplete: () => {
      naIntro = false;
      topo.classList.remove('montando');
      pular.abort();
      soltarRolagem();
      descansar();
    },
  });
  topo.classList.add('montando');
  tl.set(luzTopo, { clipPath: faixa([a, a, meio, meio]) }, 0)
    .to(luzTopo, { clipPath: faixa(inicio), duration: 0.6, ease: 'expo.out' }, 0.15)
    .to(luzTopo, { clipPath: faixa(em(96)), duration: 1.2, ease: 'power2.inOut' }, 0.8)
    .to(
      luzTopo,
      { clipPath: faixa(repouso(largo.matches)), duration: 1.1, ease: 'expo.inOut' },
      1.9,
    )
    .from(
      letras,
      {
        // deitado: todas sobem; empilhado: a linha de cima desce e a de baixo sobe
        y: (i: number) => (i < 6 ? 800 : i < 9 ? -300 : 300),
        duration: 1.1,
        ease: 'expo.out',
        stagger: (i: number) => (i % 6) * 0.07,
        clearProps: 'transform',
      },
      1.85,
    )
    .from($('.penumbra', base), { opacity: 0, duration: 0.8, clearProps: 'opacity' }, 2.4)
    .from(
      $$('.simbolo polygon', topo),
      {
        scale: 0,
        transformOrigin: '50% 50%',
        duration: 0.7,
        ease: 'back.out(1.6)',
        stagger: (i: number) => (i % 4) * 0.06,
        clearProps: 'transform',
      },
      2.2,
    )
    .from(
      textos,
      {
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: 'expo.out',
        stagger: (i: number) => (i % (textos.length / 2)) * 0.08,
        clearProps: 'transform,opacity',
      },
      2.35,
    );
  raiz.classList.remove('intro');

  // qualquer gesto adianta o resto, sem corte seco
  const pular = new AbortController();
  for (const tipo of ['pointerdown', 'keydown', 'wheel', 'touchmove'])
    addEventListener(tipo, () => tl.timeScale(4), { signal: pular.signal, passive: true });
}

if (raiz.classList.contains('intro') && !calmo() && scrollY < 10) intro();
else {
  raiz.classList.remove('intro');
  descansar();
}

if (!calmo()) {
  // ao sair da abertura cada letra fica para trás num ritmo; as duas camadas andam juntas
  const RITMO = [0.18, 0.62, 0.32, 0.8, 0.24, 0.5];
  for (const svg of $$<HTMLElement>('.nome svg', topo)) {
    const altura = svg.classList.contains('deitado') ? 736 : 240;
    gsap.to($$('path', svg), {
      y: (i: number) => RITMO[i]! * altura,
      ease: 'none',
      scrollTrigger: { trigger: topo, start: 'top top', end: 'bottom top', scrub: 0.4 },
    });
  }
  gsap.to($$('.info', topo), {
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: topo, start: 'top top', end: '35% top', scrub: true },
  });
}

ScrollTrigger.create({
  start: 0,
  end: 'max',
  onUpdate: (s) => barra.style.setProperty('--progresso', s.progress.toFixed(4)),
});
