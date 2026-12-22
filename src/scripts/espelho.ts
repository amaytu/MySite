/** Perfil: as letras de UTYAMA descem e, em ordem inversa, formam AMAYTU conforme a rolagem. */
import { $$ } from './luz';
import { calmo, gsap } from './movimento';

const [cima, baixo] = $$('.espelho span');
if (cima && baixo && !calmo()) {
  const origem = $$('i', cima);
  const letras = $$('i', baixo);
  const n = letras.length - 1;
  document.fonts.ready.then(() => {
    gsap.from(letras, {
      x: (i: number) => origem[n - i]!.offsetLeft - letras[i]!.offsetLeft,
      y: () => origem[0]!.offsetTop - letras[0]!.offsetTop,
      ease: 'power2.inOut',
      duration: 1,
      stagger: 0.35,
      scrollTrigger: {
        trigger: cima.parentElement,
        start: 'top 80%',
        end: 'top 22%',
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
  });
}
