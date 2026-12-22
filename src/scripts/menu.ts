/** Menu em tela cheia: o facho acompanha o item e, no clique, vira a passagem para a seção. */
import { cobrir, INCLINACAO, mirar, perseguir } from '../lib/facho';
import { descansar, luzTopo } from './abertura';
import { $, $$, criarLuz, marcarAtual, reais } from './luz';
import { calmo, gsap, mover, rolarAte, soltarRolagem, travarRolagem } from './movimento';

const menu = $<HTMLDialogElement>('#menu');
const cena = $('.cena', menu);
const base = $('.camada', cena);
const luz = criarLuz(cena);
const itens = $$<HTMLAnchorElement>('.menu a', base);
let viajando = false;

/** Onde o facho passa por um item: um ponto da linha inclinada e as medidas dela. */
function lugar(item: HTMLElement) {
  const c = base.getBoundingClientRect();
  const q = item.getBoundingClientRect();
  if (!q.height) return null;
  return {
    x: (q.left + q.right) / 2 - c.left,
    y: (q.top + q.bottom) / 2 - c.top,
    altura: item.offsetHeight,
    largura: c.width,
  };
}
function formato(item: HTMLElement) {
  const l = lugar(item);
  return l && mirar(l);
}

/** Altura do facho na borda esquerda: um número só basta para dizer onde ele está. */
let aceso: HTMLElement | null = null;
let altura = 0;

/** A cada quadro o facho anda até o item aceso, passando por todos os que estão no caminho. */
function perseguirItem(_tempo: number, ms: number) {
  const l = aceso && lugar(aceso);
  if (!l) return gsap.ticker.remove(perseguirItem);
  const alvo = l.y + INCLINACAO * l.x;
  altura = perseguir(altura, alvo, Math.min(ms, 50));
  luz.style.clipPath = mirar({ ...l, x: 0, y: altura });
  if (altura === alvo) gsap.ticker.remove(perseguirItem);
}
function focar(item: HTMLElement, imediato = calmo()) {
  if (viajando || (item === aceso && !imediato)) return;
  aceso = item;
  marcarAtual(itens, item);
  if (imediato) {
    const l = lugar(item);
    if (l) altura = l.y + INCLINACAO * l.x;
  } else item.dispatchEvent(new CustomEvent('aceso', { bubbles: true }));
  gsap.killTweensOf(luz, 'clipPath');
  gsap.ticker.remove(perseguirItem);
  gsap.ticker.add(perseguirItem);
}

/** O item na altura do ponteiro, mesmo quando ele passa ao lado do nome. */
function noPonteiro({ clientX, clientY }: PointerEvent) {
  const distancia = (a: HTMLElement) => {
    const q = a.getBoundingClientRect();
    const centro = (q.top + q.bottom) / 2 - INCLINACAO * (clientX - (q.left + q.right) / 2);
    return Math.abs(clientY - centro);
  };
  return itens.reduce((a, b) => (distancia(b) < distancia(a) ? b : a));
}

/** A luz inunda o menu e a seção escolhida se abre por dentro do mesmo facho. */
async function viajar(item: HTMLAnchorElement) {
  if (viajando) return;
  const alvo = $(item.hash);
  const chegar = (imediato: boolean) => {
    menu.close();
    // o evento close chega depois e cancelaria a rolagem até a seção
    soltarRolagem();
    history.pushState(null, '', item.hash);
    rolarAte(alvo, imediato);
  };
  const f = formato(item);
  if (calmo() || !document.startViewTransition || !f) return chegar(false);

  viajando = true;
  gsap.ticker.remove(perseguirItem);
  const cheio = cobrir(base.offsetWidth, base.offsetHeight);
  try {
    await mover(luz, cheio, 0.38, 'power3.in');
    const t = document.startViewTransition(() => chegar(true));
    await t.ready;
    document.documentElement.animate(
      { clipPath: [f, cheio] },
      {
        duration: 900,
        easing: 'cubic-bezier(.7,0,.2,1)',
        pseudoElement: '::view-transition-new(root)',
      },
    );
    await t.finished;
  } catch {
    // transição interrompida: a seção já está na tela
  } finally {
    viajando = false;
  }
}

/** Seção que está na tela agora. */
function secaoAtual() {
  const linha = innerHeight * 0.4;
  return itens.findLast((a) => $(a.hash).getBoundingClientRect().top <= linha) ?? itens[0]!;
}

/** O menu desce como uma cortina inclinada e os nomes deslizam para dentro. */
function entrar(atual: HTMLElement) {
  if (calmo()) return;
  gsap.fromTo(
    menu,
    { clipPath: 'polygon(0% 0%, 100% 0%, 100% -30%, 0% 0%)' },
    {
      clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 130%)',
      duration: 0.7,
      ease: 'expo.inOut',
      overwrite: true,
      clearProps: 'clipPath',
    },
  );
  for (const camada of [base, luz])
    gsap.fromTo(
      $$('.menu li', camada),
      { x: -90, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.7,
        delay: 0.2,
        ease: 'expo.out',
        stagger: 0.05,
        overwrite: true,
        clearProps: 'transform,opacity',
      },
    );
  // o facho nasce fechado no item atual e se abre depois dos nomes
  const f = formato(atual);
  if (f) gsap.fromTo(luz, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.35 });
}

reais('[data-abrir]').forEach((b) =>
  b.addEventListener('click', () => {
    const atual = secaoAtual();
    menu.showModal();
    travarRolagem();
    atual.focus({ preventScroll: true });
    focar(atual, true);
    // o facho da abertura fica coberto: parado, sobra desempenho para o do menu
    gsap.killTweensOf(luzTopo);
    entrar(atual);
  }),
);
menu.addEventListener('close', () => {
  gsap.ticker.remove(perseguirItem);
  soltarRolagem();
  descansar();
});
for (const tipo of ['pointermove', 'pointerdown'] as const)
  cena.addEventListener(tipo, (e) => {
    if (!(e.target as Element).closest('.controles')) focar(noPonteiro(e));
  });
$('[data-fechar]', base).addEventListener('click', () => menu.close());
itens.forEach((a) => {
  a.addEventListener('focus', () => focar(a));
  a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    viajar(a);
  });
});
addEventListener('resize', () => {
  const atual = itens.find((a) => a.hasAttribute('aria-current'));
  if (menu.open && atual) focar(atual, true);
});
