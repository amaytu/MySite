/** Escolha de projetos: clique, setas do teclado e links diretos como #floresta-rv. */
import { mirar } from '../lib/facho';
import { $, $$, criarLuz, marcarAtual } from './luz';
import { largo, mover, rolarAte, ScrollTrigger } from './movimento';

for (const palco of $$('.palco')) {
  const base = $('.camada', palco);
  const luz = criarLuz(palco);
  const nomes = $$<HTMLAnchorElement>('.menu a', base);
  const fichas = $$('.ficha', palco);
  const virado = palco.classList.contains('virado');
  const escolhido = () => nomes.find((a) => a.hasAttribute('aria-current')) ?? nomes[0]!;
  let visto = false;

  function apontar(item: HTMLElement = escolhido(), duracao?: number) {
    const c = palco.getBoundingClientRect();
    const q = item.getBoundingClientRect();
    if (!q.height) return;
    mover(
      luz,
      mirar({
        x: (q.left + q.right) / 2 - c.left,
        y: (q.top + q.bottom) / 2 - c.top,
        // o facho nasce fechado e se abre quando a seção entra na tela
        altura: visto ? item.offsetHeight : 0,
        largura: c.width,
        virado,
      }),
      duracao,
    );
  }
  function escolher(item: HTMLAnchorElement) {
    marcarAtual(nomes, item);
    fichas.forEach((f) => f.classList.toggle('ativa', `#${f.id}` === item.hash));
    apontar(item);
  }
  function abrirEndereco() {
    const item = nomes.find((a) => a.hash === location.hash);
    if (!item) return;
    escolher(item);
    rolarAte(largo.matches ? palco : $(item.hash), true);
  }

  nomes.forEach((a, i) => {
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      escolher(a);
      history.replaceState(null, '', a.hash);
    });
    a.addEventListener('keydown', (e) => {
      const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      const outro = nomes.at((i + passo) % nomes.length)!;
      outro.focus({ preventScroll: true });
      escolher(outro);
      history.replaceState(null, '', outro.hash);
    });
    a.addEventListener('pointerenter', () => apontar(a));
    a.addEventListener('focus', () => apontar(a));
    a.addEventListener('blur', () => apontar());
  });
  $('.menu', base).addEventListener('pointerleave', () => apontar());

  addEventListener('hashchange', abrirEndereco);
  addEventListener('load', () => requestAnimationFrame(abrirEndereco));
  new ResizeObserver(() => apontar(undefined, 0)).observe(palco);
  document.fonts.ready.then(() => apontar(undefined, 0));
  ScrollTrigger.create({
    trigger: palco,
    start: 'top 60%',
    once: true,
    onEnter: () => {
      visto = true;
      apontar(undefined, 0.9);
    },
  });
}
