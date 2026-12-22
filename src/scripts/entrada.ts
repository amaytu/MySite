/** O que acontece quando cada parte chega à tela. Vem por último: as cópias do facho já existem. */
import { faixa, INTEIRO } from '../lib/facho';
import { abrirFicha, abrirQuadro, subirTexto } from './gestos';
import { $, $$, reais } from './luz';
import { aoRolar, calmo, gsap, ScrollTrigger, SplitText } from './movimento';

/** Guarda o elemento até ele entrar na tela e só então chama o gesto, uma vez. */
function aoChegar(el: HTMLElement, start: string, gesto: () => void) {
  ScrollTrigger.create({ trigger: el, start, once: true, onEnter: gesto });
}

function preparar() {
  // títulos: a cópia dentro do facho sobe junto com o original
  for (const titulo of reais('main h2, #benner h3, #contato h2')) {
    const copia = titulo.closest('.palco') && $('.luz h2', titulo.closest('.palco')!);
    const par = [titulo, copia].filter((e): e is HTMLElement => !!e && e.offsetHeight > 0);
    gsap.set(par, { opacity: 0 });
    const tipo = titulo.id === 't-benner' ? 'chars' : 'lines';
    aoChegar(titulo, 'top 88%', () => par.forEach((e) => subirTexto(e, tipo)));
  }

  // textos soltos sobem em sequência
  const textos = $$(
    '#perfil .pilha > p, #perfil .tecnicas > div, .favoritos h3, .favoritos dl > div, #benner .pilha > p, #contato > p, .canais li',
  );
  gsap.set(textos, { opacity: 0, y: 36 });
  ScrollTrigger.batch(textos, {
    start: 'top 90%',
    once: true,
    onEnter: (lote) =>
      gsap.to(lote, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.09,
        clearProps: 'transform,opacity',
      }),
  });

  // nomes dos projetos: só recorte, para não mudar a medida que o facho usa
  for (const palco of $$('.palco')) {
    const itens = $$('.menu li', palco);
    const metade = itens.length / 2;
    gsap.set(itens, { clipPath: 'inset(-10% 100% -10% 0%)' });
    aoChegar(palco, 'top 60%', () =>
      gsap.to(itens, {
        clipPath: 'inset(-10% 0% -10% 0%)',
        duration: 1,
        ease: 'expo.inOut',
        stagger: (i: number) => (i % metade) * 0.1,
        clearProps: 'clipPath',
      }),
    );
  }

  for (const ficha of $$('.ficha')) {
    if ('vista' in ficha.dataset) continue;
    gsap.set(ficha, { opacity: 0 });
    aoChegar(ficha, 'top 78%', () => {
      if (!('vista' in ficha.dataset)) abrirFicha(ficha);
      gsap.set(ficha, { opacity: 1 });
    });
  }

  // Benner: a seção chega como um facho e se abre até a largura toda
  const benner = document.getElementById('benner');
  if (benner) {
    gsap.fromTo(
      benner,
      { clipPath: faixa([48, 58, 84, 10]) },
      {
        clipPath: INTEIRO,
        ease: 'none',
        scrollTrigger: { trigger: benner, start: 'top bottom', end: 'top 55%', scrub: true },
      },
    );
    const quadro = $('.quadro', benner);
    gsap.set(quadro, { opacity: 0 });
    aoChegar(quadro, 'top 80%', () => abrirQuadro(quadro));
  }

  const retrato = $('.retrato .quadro');
  gsap.set(retrato, { opacity: 0 });
  aoChegar(retrato, 'top 80%', () => abrirQuadro(retrato));

  // endereço do GitHub: entra letra a letra e ondula sob o ponteiro
  const endereco = $('#contato .grande');
  gsap.set(endereco, { opacity: 0 });
  let livre = false;
  aoChegar(endereco, 'top 92%', () => {
    subirTexto(endereco, 'chars').then(() => {
      livre = true;
    });
  });
  endereco.addEventListener('pointerenter', (e) => {
    if (!livre || e.pointerType !== 'mouse') return;
    livre = false;
    const partes = SplitText.create(endereco, { type: 'words,chars' });
    gsap.to(partes.chars, {
      keyframes: { yPercent: [0, -22, 0], skewX: [0, -12, 0] },
      duration: 0.6,
      ease: 'sine.inOut',
      stagger: 0.025,
      onComplete: () => {
        partes.revert();
        livre = true;
      },
    });
  });

  // as imagens entortam de leve com a velocidade da rolagem e voltam ao parar
  if (matchMedia('(pointer: fine)').matches) {
    const torcer = gsap.quickTo($$('.quadro'), 'skewY', { duration: 0.6, ease: 'power3.out' });
    aoRolar((v) => torcer(gsap.utils.clamp(-2.5, 2.5, v * 0.08)));
  }
}

// a divisão em linhas mede o texto: antes da fonte certa, mediria errado
if (!calmo()) document.fonts.ready.then(preparar);
