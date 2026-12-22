/** Gestos repetidos pelo site: título que sobe por linha, ficha e imagem que se abrem como o facho. */
import { FRESTA, INTEIRO } from '../lib/facho';
import { $ } from './luz';
import { gsap, largo, SplitText } from './movimento';

/** Sobe o texto de trás de uma máscara. No fim o texto volta a ser o original. */
export function subirTexto(el: HTMLElement, tipo: 'lines' | 'chars' = 'lines') {
  const partes = SplitText.create(el, {
    type: tipo === 'chars' ? 'words,chars' : 'lines',
    mask: tipo,
    linesClass: 'fatia',
    charsClass: 'fatia',
  });
  gsap.set(el, { opacity: 1 });
  return gsap.from(partes[tipo], {
    yPercent: 130,
    rotate: tipo === 'chars' ? 8 : 0,
    duration: 1.1,
    ease: 'expo.out',
    stagger: tipo === 'chars' ? 0.05 : 0.09,
    onComplete: () => partes.revert(),
  });
}

/** A imagem se abre por uma fresta inclinada enquanto assenta no tamanho certo. */
export function abrirQuadro(quadro: HTMLElement) {
  return gsap
    .timeline()
    .fromTo(
      quadro,
      { clipPath: FRESTA, opacity: 1 },
      { clipPath: INTEIRO, duration: 0.95, ease: 'expo.inOut', clearProps: 'clipPath,opacity' },
      0,
    )
    .fromTo(
      $('img', quadro),
      { scale: 1.25 },
      { scale: 1, duration: 1.4, ease: 'expo.out', clearProps: 'transform' },
      0.1,
    );
}

/** Ficha de projeto: no desktop o painel inteiro se abre; no celular, a imagem e depois o texto. */
export function abrirFicha(ficha: HTMLElement) {
  const quadro = $('.quadro', ficha);
  const textos = [...ficha.children].filter((e) => e !== quadro);
  const tl = gsap.timeline().set(ficha, { opacity: 1 }, 0);
  if (largo.matches) {
    tl.fromTo(
      ficha,
      { clipPath: FRESTA },
      { clipPath: INTEIRO, duration: 0.8, ease: 'expo.inOut', clearProps: 'clipPath' },
      0,
    ).fromTo(
      $('img', quadro),
      { scale: 1.25 },
      { scale: 1, duration: 1.2, ease: 'expo.out', clearProps: 'transform' },
      0.1,
    );
  } else tl.add(abrirQuadro(quadro), 0);
  return tl.fromTo(
    textos,
    { y: 36, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'expo.out',
      stagger: 0.07,
      clearProps: 'transform,opacity',
    },
    0.35,
  );
}
