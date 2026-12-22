/** GSAP, ScrollTrigger e Lenis num lugar só. Com movimento reduzido, nada disso anima. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { entre } from '../lib/facho';

gsap.registerPlugin(ScrollTrigger, SplitText);
export { gsap, ScrollTrigger, SplitText };

export const largo = matchMedia('(min-width: 900px)');
/** O valor vem do script do Base.astro: ligado por padrão, reduzido só por escolha no site. */
export const calmo = () => document.documentElement.dataset.movimento === 'reduzido';

let lenis: Lenis | null = null;
if (!calmo()) {
  lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const travarRolagem = () => lenis?.stop();
export const soltarRolagem = () => lenis?.start();
/** Avisa a velocidade da rolagem a cada quadro em que ela muda. */
export const aoRolar = (fn: (velocidade: number) => void) =>
  lenis?.on('scroll', ({ velocity }: Lenis) => fn(velocity));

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
export function mover(luz: HTMLElement, clipPath: string, duration = 0.45, ease = 'expo.out') {
  if (calmo() || !duration) {
    gsap.killTweensOf(luz);
    return gsap.set(luz, { clipPath });
  }
  const forma = entre(luz.style.clipPath || getComputedStyle(luz).clipPath, clipPath);
  const tween: gsap.core.Tween = gsap.to(luz, {
    duration,
    ease,
    overwrite: true,
    onUpdate: () => {
      luz.style.clipPath = forma(tween.ratio);
    },
  });
  return tween;
}
