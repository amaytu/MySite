export const $$ = <T extends HTMLElement = HTMLElement>(s: string, em: ParentNode = document) => [
  ...em.querySelectorAll<T>(s),
];
export const $ = <T extends HTMLElement = HTMLElement>(s: string, em: ParentNode = document) => {
  const e = em.querySelector<T>(s);
  if (!e) throw new Error(`Elemento não encontrado: ${s}`);
  return e;
};

/** Controles de verdade, sem as cópias que ficam dentro do facho. */
export const reais = <T extends HTMLElement = HTMLElement>(s: string, em: ParentNode = document) =>
  $$<T>(s, em).filter((e) => !e.closest('.luz'));

const ESTADOS = ['aria-pressed', 'aria-current'];

/** Copia a camada da cena com o tema oposto. A cópia é só visual: aria-hidden e inert. */
export function criarLuz(cena: HTMLElement): HTMLElement {
  const base = $('.camada', cena);
  const luz = base.cloneNode(true) as HTMLElement;
  luz.classList.add('luz');
  luz.setAttribute('aria-hidden', 'true');
  luz.inert = true;
  $$('[id]', luz).forEach((e) => e.removeAttribute('id'));
  base.after(luz);

  // estado e foco dos controles também aparecem dentro do facho
  const de = $$('a, button', base);
  const para = $$('a, button', luz);
  const espelhar = () =>
    de.forEach((e, i) => {
      const copia = para[i]!;
      for (const a of ESTADOS) {
        const v = e.getAttribute(a);
        if (v === null) copia.removeAttribute(a);
        else copia.setAttribute(a, v);
      }
      copia.classList.toggle('foco', e.matches(':focus-visible'));
    });
  new MutationObserver(espelhar).observe(base, { subtree: true, attributeFilter: ESTADOS });
  cena.addEventListener('focusin', espelhar);
  cena.addEventListener('focusout', () => requestAnimationFrame(espelhar));
  espelhar();
  return luz;
}

export function marcarAtual(itens: HTMLElement[], atual: HTMLElement) {
  itens.forEach((a) =>
    a === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
  );
}
