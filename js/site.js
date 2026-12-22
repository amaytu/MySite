// Facho, menu, tema e escolha de projetos. Sem dependências.
const raiz = document.documentElement
const calmo = matchMedia('(prefers-reduced-motion: reduce)')
const largo = matchMedia('(min-width: 900px)')
const $ = (s, em = document) => em.querySelector(s)
const $$ = (s, em = document) => [...em.querySelectorAll(s)]

/* ---------- Facho ---------- */

// Copia a camada da cena com o tema oposto. A cópia é só visual: aria-hidden e inert.
function criarLuz(cena) {
  const base = $('.camada', cena)
  const luz = base.cloneNode(true)
  luz.classList.add('luz')
  luz.setAttribute('aria-hidden', 'true')
  luz.inert = true
  $$('[id]', luz).forEach(e => e.removeAttribute('id'))
  base.after(luz)

  // Estado e foco dos controles também aparecem dentro do facho.
  const de = $$('a, button', base), para = $$('a, button', luz)
  const espelhar = () => de.forEach((e, i) => {
    for (const a of ['aria-pressed', 'aria-current'])
      e.hasAttribute(a) ? para[i].setAttribute(a, e.getAttribute(a)) : para[i].removeAttribute(a)
    para[i].classList.toggle('foco', e.matches(':focus-visible'))
  })
  new MutationObserver(espelhar).observe(base, { subtree: true, attributeFilter: ['aria-pressed', 'aria-current'] })
  cena.addEventListener('focusin', espelhar)
  cena.addEventListener('focusout', () => requestAnimationFrame(espelhar))
  espelhar()
  return luz
}

const faixa = ([a, b, c, d]) => `polygon(${a}% 0%, ${b}% 0%, ${c}% 100%, ${d}% 100%)`

// Leva o facho até um item do menu, na mesma inclinação do texto (-4 graus).
// É largo do lado do nome e estreito do lado para onde aponta.
function mirar(cena, luz, item, virado = false) {
  const c = cena.getBoundingClientRect(), q = item.getBoundingClientRect()
  if (!q.height) return
  const y = v => (v - c.top).toFixed(1) + 'px'
  const meio = (q.top + q.bottom) / 2, x = (q.left + q.right) / 2 - c.left, k = Math.tan(4 * Math.PI / 180)
  const dir = meio - k * (c.width - x), esq = meio + k * x, h = item.offsetHeight
  const [hd, he] = virado ? [h * .62, h * .25] : [h * .25, h * .62]
  luz.style.clipPath = `polygon(100% ${y(dir - hd)}, 100% ${y(dir + hd)}, 0% ${y(esq + he)}, 0% ${y(esq - he)})`
}

/* ---------- Abertura ---------- */

const topo = $('#topo'), luzTopo = criarLuz(topo)
const repouso = () => largo.matches ? [50, 56, 38, 0] : [62, 80, 52, -24]
const descansar = () => { luzTopo.style.clipPath = faixa(repouso()) }

topo.addEventListener('pointermove', e => {
  if (calmo.matches) return
  const c = topo.getBoundingClientRect(), x = (e.clientX - c.left) / c.width * 100
  const [a, b] = repouso(), abre = largo.matches ? 21 : 38
  luzTopo.style.clipPath = faixa([a, b, x + abre, x - abre])
})
for (const n of ['pointerleave', 'pointercancel']) topo.addEventListener(n, descansar)
topo.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') descansar() })
requestAnimationFrame(() => requestAnimationFrame(descansar))

/* ---------- Tema ---------- */

const botoesTema = $$('.tema button').filter(b => !b.closest('.luz'))

function pintarTema() {
  const tema = raiz.dataset.theme
  botoesTema.forEach(b => b.setAttribute('aria-pressed', String(b.value === tema)))
  $('meta[name=theme-color]').content = tema === 'dia' ? '#ffe600' : '#150c4a'
}

async function trocarTema(tema) {
  if (tema === raiz.dataset.theme) return
  const aplicar = () => {
    raiz.dataset.theme = tema
    try { localStorage.setItem('tema', tema) } catch { /* sem armazenamento, vale só nesta visita */ }
    pintarTema()
  }
  if (calmo.matches || !document.startViewTransition) return aplicar()

  // O tema novo nasce no lugar do facho e se abre até cobrir a tela.
  const c = topo.getBoundingClientRect(), noTopo = c.bottom > innerHeight / 2 && !menu.open
  const [a, b, d, e] = noTopo ? repouso() : [50, 56, 38, 0]
  luzTopo.style.transition = 'none'
  const t = document.startViewTransition(() => { aplicar(); if (noTopo) luzTopo.style.clipPath = faixa([53, 53, 53, 53]) })
  await t.ready.then(() => raiz.animate(
    { clipPath: [faixa([a, b, d, e]), faixa([-2, 102, 102, -2])] },
    { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
  )).catch(() => {})
  await t.finished.catch(() => {})
  luzTopo.style.transition = ''
  descansar()
}
botoesTema.forEach(b => b.addEventListener('click', () => trocarTema(b.value)))

/* ---------- Menu em tela cheia ---------- */

const menu = $('#menu'), cenaMenu = $('.cena', menu), luzMenu = criarLuz(cenaMenu)
const itensMenu = $$('.camada:not(.luz) .menu a', menu)

function secaoAtual() {
  const alvo = innerHeight * .4
  return itensMenu.findLast(a => $(a.hash).getBoundingClientRect().top <= alvo) ?? itensMenu[0]
}
const focarItem = item => {
  itensMenu.forEach(a => a === item ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
  mirar($('.camada', cenaMenu), luzMenu, item)
}
$$('[data-abrir]').filter(b => !b.closest('.luz')).forEach(b => b.addEventListener('click', () => {
  menu.showModal()
  const atual = secaoAtual()
  atual.focus({ preventScroll: true })
  focarItem(atual)
}))
$('[data-fechar]', menu).addEventListener('click', () => menu.close())
itensMenu.forEach(a => {
  a.addEventListener('pointerenter', () => focarItem(a))
  a.addEventListener('focus', () => focarItem(a))
  a.addEventListener('click', () => menu.close())
})

/* ---------- Barra fixa ---------- */

const barra = $('.barra')
new IntersectionObserver(([e]) => barra.classList.toggle('visivel', !e.isIntersecting), { rootMargin: '-80px 0px 0px' }).observe(topo)

/* ---------- Palcos: escolher um projeto ---------- */

for (const palco of $$('.palco')) {
  const luz = criarLuz(palco), nomes = $$('.camada:not(.luz) .menu a', palco), virado = palco.classList.contains('virado')
  const escolhido = () => nomes.find(a => a.hasAttribute('aria-current'))
  const apontar = (item = escolhido()) => mirar(palco, luz, item, virado)
  const doEndereco = () => nomes.find(a => a.hash === location.hash)

  function escolher(item) {
    nomes.forEach(a => a === item ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
    $$('.ficha', palco).forEach(f => f.classList.toggle('ativa', '#' + f.id === item.hash))
    apontar()
  }
  nomes.forEach((a, i) => {
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault()
      escolher(a)
      history.replaceState(null, '', a.hash)
    })
    a.addEventListener('keydown', e => {
      const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key]
      if (!passo) return
      e.preventDefault()
      const outro = nomes.at((i + passo) % nomes.length)
      outro.focus()
      escolher(outro)
    })
    a.addEventListener('pointerenter', () => apontar(a))
    a.addEventListener('focus', () => apontar(a))
    a.addEventListener('blur', () => apontar())
  })
  $('.camada:not(.luz) .menu', palco).addEventListener('pointerleave', () => apontar())

  // Links diretos, como #floresta-rv, abrem o projeto certo.
  const abrirEndereco = () => {
    const a = doEndereco()
    if (!a) return
    escolher(a)
    if (largo.matches) requestAnimationFrame(() => palco.scrollIntoView({ behavior: 'instant' }))
  }
  addEventListener('hashchange', abrirEndereco)
  addEventListener('load', abrirEndereco)
  escolher(doEndereco() ?? nomes[0])
  new ResizeObserver(() => apontar()).observe(palco)
  document.fonts.ready.then(() => apontar())
}

largo.addEventListener('change', descansar)
addEventListener('resize', () => { if (menu.open) focarItem(itensMenu.find(a => a.hasAttribute('aria-current'))) })
pintarTema()
