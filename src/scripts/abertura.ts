/** Primeira tela: intro, facho que segue o ponteiro e letras que se soltam ao rolar. */
import { faixa, misturar, repouso, seguir, TUDO, vao, type Faixa } from '../lib/facho';
import { curvaDaLogo } from '../lib/simbolo';
import { espelhar, farol, luzFarol } from './inativo';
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

/** Velocidade da intro: 1 dura três segundos até a página, menos que 1 é mais devagar. */
const RITMO_DA_INTRO = 0.76;

/** Centro de um elemento, em % da janela. */
function centro(e: Element) {
  const r = e.getBoundingClientRect();
  return [
    ((r.left + r.width / 2) / innerWidth) * 100,
    ((r.top + r.height / 2) / innerHeight) * 100,
  ] as const;
}

/**
 * Uma lanterna varre o escuro e mostra UTYAMA; o nome vira AMAYTU e, na volta, ela passa do ponto,
 * dá meia-volta e para na logo. Achou: o facho se abre e o que há dentro dele é a página.
 */
function intro() {
  const achado = $('.simbolo', luzFarol);
  const [x, y] = centro(achado);
  const alvo = 50 + (x - 50) / (y / 100);
  const mira = { x: -110, meia: 40, abre: 0, pagina: 0 };
  const iluminar = () => {
    const facho: Faixa = [49, 51, mira.x + mira.meia, mira.x - mira.meia];
    luzFarol.style.clipPath = faixa(misturar(facho, TUDO, mira.abre));
    // a página aparece por um vão que cresce logo atrás da borda da luz
    if (mira.pagina)
      farol.style.clipPath = vao(misturar([50, 50, mira.x, mira.x], TUDO, mira.pagina));
  };
  // a primeira passada mostra o nome ao contrário
  for (const linha of $$('.letras', farol)) linha.classList.add('ao-contrario');
  iluminar();

  const lanterna = gsap
    .timeline({
      onUpdate: iluminar,
      onComplete: () => {
        farol.hidden = true;
        farol.classList.remove('intro');
        farol.style.clipPath = '';
        soltarRolagem();
      },
    })
    .to(mira, { x: 210, duration: 0.9, ease: 'sine.inOut' }, 0.1)
    .call(() => espelhar(0.5), [], 0.95)
    .to(mira, { x: alvo - 30, duration: 0.75, ease: 'power2.inOut' }, 1.35)
    .to(mira, { x: alvo, meia: 28, duration: 0.35, ease: 'back.out(2)' }, 2.1)
    .to(achado, { scale: 1.3, duration: 0.17, ease: 'power2.out', yoyo: true, repeat: 1 }, 2.15)
    .to(mira, { abre: 1, duration: 0.7, ease: 'power3.in' }, 2.5)
    .to(mira, { pagina: 1, duration: 0.7, ease: 'power3.inOut' }, 2.65);

  // na página a luz já está na logo do nome, e dali volta para o lugar dela
  const nome = $$('.nome g:first-child', luzTopo).find((g) => g.getBoundingClientRect().width);
  const [nx, ny] = centro(nome ?? luzTopo);
  const textos = $$('.info p, .controles', topo);
  const pular = new AbortController();
  const tl = gsap
    .timeline({
      onComplete: () => {
        naIntro = false;
        pular.abort();
        descansar();
      },
    })
    .add(lanterna, 0)
    .set(luzTopo, { clipPath: faixa(seguir(nx, largo.matches, ny)) }, 0)
    .to(luzTopo, { clipPath: faixa(repouso(largo.matches)), duration: 1, ease: 'expo.inOut' }, 3.05)
    .from($('.penumbra', base), { opacity: 0, duration: 0.8, clearProps: 'opacity' }, 3.1)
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
      2.95,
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
      3,
    );

  tl.timeScale(RITMO_DA_INTRO);

  // qualquer gesto adianta o resto, sem corte seco
  for (const tipo of ['pointerdown', 'keydown', 'wheel', 'touchmove'])
    addEventListener(tipo, () => tl.timeScale(4), { signal: pular.signal, passive: true });
}

if (raiz.classList.contains('intro') && !calmo()) {
  naIntro = true;
  travarRolagem();
  farol.classList.add('intro');
  farol.hidden = false;
  raiz.classList.remove('intro');
  // com a fonte certa as medidas não mudam no meio; numa rede lenta, começa assim mesmo
  Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 700))]).then(intro);
} else {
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
