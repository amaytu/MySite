/** Menu em tela cheia: o facho acompanha o item sob o ponteiro ou o foco. */
import { mirar } from '../lib/facho';
import { $, $$, criarLuz, marcarAtual, reais } from './luz';
import { mover, soltarRolagem, travarRolagem } from './movimento';

const menu = $<HTMLDialogElement>('#menu');
const cena = $('.cena', menu);
const base = $('.camada', cena);
const luz = criarLuz(cena);
const itens = $$<HTMLAnchorElement>('.menu a', base);

function focar(item: HTMLElement, duracao?: number) {
  marcarAtual(itens, item);
  const c = base.getBoundingClientRect();
  const q = item.getBoundingClientRect();
  if (!q.height) return;
  mover(
    luz,
    mirar({
      x: (q.left + q.right) / 2 - c.left,
      y: (q.top + q.bottom) / 2 - c.top,
      altura: item.offsetHeight,
      largura: c.width,
    }),
    duracao,
  );
}

/** Seção que está na tela agora. */
function secaoAtual() {
  const linha = innerHeight * 0.4;
  return itens.findLast((a) => $(a.hash).getBoundingClientRect().top <= linha) ?? itens[0]!;
}

reais('[data-abrir]').forEach((b) =>
  b.addEventListener('click', () => {
    const atual = secaoAtual();
    menu.showModal();
    travarRolagem();
    atual.focus({ preventScroll: true });
    focar(atual, 0);
  }),
);
menu.addEventListener('close', soltarRolagem);
$('[data-fechar]', base).addEventListener('click', () => menu.close());
itens.forEach((a) => {
  a.addEventListener('pointerenter', () => focar(a));
  a.addEventListener('focus', () => focar(a));
  a.addEventListener('click', () => {
    menu.close();
    // o evento close chega depois do clique e cancelaria a rolagem até a seção
    soltarRolagem();
  });
});
addEventListener('resize', () => {
  const atual = itens.find((a) => a.hasAttribute('aria-current'));
  if (menu.open && atual) focar(atual, 0);
});
