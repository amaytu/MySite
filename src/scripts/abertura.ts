/** Primeira tela: o facho segue o ponteiro. A barra fixa entra quando ela sai de vista. */
import { faixa, repouso, seguir } from '../lib/facho';
import { $, criarLuz } from './luz';
import { calmo, largo, mover } from './movimento';

export const topo = $('#topo');
export const luzTopo = criarLuz(topo);
export const descansar = () => mover(luzTopo, faixa(repouso(largo.matches)), 0.7);

topo.addEventListener('pointermove', (e) => {
  if (calmo()) return;
  const c = topo.getBoundingClientRect();
  mover(luzTopo, faixa(seguir(((e.clientX - c.left) / c.width) * 100, largo.matches)));
});
topo.addEventListener('pointerleave', descansar);
topo.addEventListener('pointercancel', descansar);
topo.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && descansar());
largo.addEventListener('change', descansar);
descansar();

const barra = $('.barra');
new IntersectionObserver(([e]) => barra.classList.toggle('visivel', !e?.isIntersecting), {
  rootMargin: '-80px 0px 0px',
}).observe(topo);
