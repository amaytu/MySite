/** Noite e Dia. O tema novo nasce no lugar do facho e se abre até cobrir a tela. */
import { faixa, repouso } from '../lib/facho';
import { descansar, luzTopo, topo } from './abertura';
import { $, reais } from './luz';
import { calmo, gsap, largo } from './movimento';

const raiz = document.documentElement;
const botoes = reais<HTMLButtonElement>('.tema button');
const FECHADO = faixa([53, 53, 53, 53]);

function pintar() {
  const tema = raiz.dataset.tema;
  botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.value === tema)));
  $<HTMLMetaElement>('meta[name=theme-color]').content = tema === 'dia' ? '#ffe600' : '#150c4a';
}

async function trocar(tema: string) {
  if (tema === raiz.dataset.tema) return;
  const aplicar = () => {
    raiz.dataset.tema = tema;
    try {
      localStorage.setItem('tema', tema);
    } catch {
      // sem armazenamento, vale só nesta visita
    }
    pintar();
  };
  if (calmo() || !document.startViewTransition) return aplicar();

  const menuAberto = $<HTMLDialogElement>('#menu').open;
  const noTopo = topo.getBoundingClientRect().bottom > innerHeight / 2 && !menuAberto;
  const t = document.startViewTransition(() => {
    aplicar();
    if (noTopo) {
      gsap.killTweensOf(luzTopo);
      gsap.set(luzTopo, { clipPath: FECHADO });
    }
  });
  try {
    await t.ready;
    raiz.animate(
      { clipPath: [faixa(repouso(noTopo ? largo.matches : true)), faixa([-2, 102, 102, -2])] },
      {
        duration: 480,
        easing: 'cubic-bezier(.7,0,.2,1)',
        pseudoElement: '::view-transition-new(root)',
      },
    );
    await t.finished;
  } catch {
    // transição interrompida: o tema já foi aplicado
  }
  descansar();
}

botoes.forEach((b) => b.addEventListener('click', () => trocar(b.value)));
pintar();
