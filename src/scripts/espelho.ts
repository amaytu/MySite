/** Perfil: UTYAMA se embaralha em AMAYTU conforme a rolagem e, no fim, o primeiro A vira a logo. */
import { $, $$ } from './luz';
import { calmo, gsap, ScrollTrigger } from './movimento';

const espelho = $('.espelho');
const [cima, baixo] = $$('span', espelho);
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
        trigger: espelho,
        start: 'top 85%',
        end: 'top 32%',
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });

    // com AMAYTU montado, o primeiro A gira e volta como a logo
    const letra = $('.vira b', espelho);
    const logo = $('.vira .simbolo', espelho);
    const virar = gsap
      .timeline({ paused: true })
      .to(letra, { rotateY: 90, scale: 0.8, duration: 0.28, ease: 'power2.in' }, 0.35)
      .set(letra, { visibility: 'hidden' })
      .set(logo, { visibility: 'visible' }, '<')
      .fromTo(
        logo,
        { rotateY: -90, scale: 0.8 },
        { rotateY: 0, scale: 1, duration: 0.8, ease: 'back.out(2.2)' },
      );
    ScrollTrigger.create({
      trigger: espelho,
      start: 'top 28%',
      onEnter: () => virar.timeScale(1).play(),
      // ao voltar, o A reaparece antes de as letras se embaralharem de novo
      onLeaveBack: () => virar.timeScale(2).reverse(),
    });
  });
}
