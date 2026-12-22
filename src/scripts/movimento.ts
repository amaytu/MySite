/** GSAP, ScrollTrigger e Lenis num lugar só. Com movimento reduzido, nada disso anima. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
export const largo = matchMedia('(min-width: 900px)');
export const calmo = () => reduzido.matches;

let lenis: Lenis | null = null;
if (!calmo()) {
  lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const travarRolagem = () => lenis?.stop();
export const soltarRolagem = () => lenis?.start();

/** Rola até o elemento respeitando o scroll-margin-top e leva o foco junto. */
export function rolarAte(alvo: HTMLElement, imediato = false) {
  const margem = parseFloat(getComputedStyle(alvo).scrollMarginTop) || 0;
  const y = alvo.getBoundingClientRect().top + scrollY - margem;
  if (!alvo.hasAttribute('tabindex')) alvo.tabIndex = -1;
  alvo.focus({ preventScroll: true });
  if (lenis) lenis.scrollTo(y, { immediate: imediato, force: true, duration: 1 });
  else scrollTo(0, y);
}

/** Links internos comuns. Os da escolha de projetos cuidam de si e cancelam o evento antes. */
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const alvo = document.getElementById(link.hash.slice(1));
  if (!alvo) return;
  e.preventDefault();
  history.pushState(null, '', link.hash);
  rolarAte(alvo);
});

/** Leva o facho até um novo formato. */
export function mover(luz: HTMLElement, clipPath: string, duration = 0.45) {
  gsap.to(luz, { clipPath, duration: calmo() ? 0 : duration, ease: 'expo.out', overwrite: true });
}
