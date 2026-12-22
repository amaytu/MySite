# Portfólio Amaytu

Site em HTML, CSS e JavaScript puros, sem build e sem dependências.

## Abrir

Abra o `index.html` no navegador.

## Trocar o conteúdo provisório

Procure por `PROVISÓRIO` no `index.html`. Cada marca fica logo acima do que precisa ser trocado.

| Item | Imagem em `img/` |
| --- | --- |
| FURBOT | `furbot.svg` |
| Floresta RV (TCC) | `floresta-rv.svg` |
| Benner, Desenvolvedor de Sistemas RH | `benner.svg` |
| Portfólio do Bryan | `portfolio-bryan.svg` |

Use imagens na proporção 16:9, de preferência `.webp` com 1280 px de largura. Ao trocar, atualize também `src`, `width`, `height` e `alt`.

## Adicionar um projeto

Na seção `#laboratorio` ou `#projetos`:

1. Copie um `<article class="ficha">` e dê a ele um `id` novo.
2. Adicione um `<li>` no menu da mesma seção, com `href="#id-novo"`.

O facho, as setas do teclado e o link direto (`#id-novo`) passam a funcionar sozinhos.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Todo o texto do site |
| `css/estilo.css` | Cores e fontes no topo, depois uma parte por seção |
| `js/site.js` | Facho, tema, menu e escolha de projetos |
| `fonts/` | Dela Gothic One e Archivo, com as licenças SIL OFL 1.1 |
