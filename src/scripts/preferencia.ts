/** Botão que liga ou reduz as animações. A escolha fica salva. */
import { $ } from './luz';
import { calmo } from './movimento';

const botao = $<HTMLButtonElement>('#movimento');
botao.textContent = calmo() ? 'Ativar animações' : 'Reduzir animações';
botao.hidden = false;

botao.addEventListener('click', () => {
  const ativar = calmo();
  try {
    localStorage.setItem('movimento', ativar ? 'completo' : 'reduzido');
    if (ativar) sessionStorage.removeItem('intro');
  } catch {
    return; // sem armazenamento não há como guardar a escolha
  }
  // as animações são montadas ao carregar; ao ativar, a visita recomeça pela intro
  if (ativar) {
    history.scrollRestoration = 'manual';
    history.replaceState(null, '', location.pathname);
  }
  location.reload();
});
