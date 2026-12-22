# Portfólio Amaytu

Site estático em [Astro](https://astro.build) 7 com TypeScript, GSAP e Lenis. Não há servidor nem banco de dados: o conteúdo fica em arquivos Markdown e o build gera as páginas.

## Rodar no computador

Requisito: Node 24 ou mais novo.

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:4321.

| Comando               | O que faz                                                |
| --------------------- | -------------------------------------------------------- |
| `npm run dev:celular` | Mostra um endereço para abrir no celular, no mesmo Wi-Fi |
| `npm run build`       | Gera o site final em `dist/`                             |
| `npm run preview`     | Serve o `dist/` para conferir o build                    |
| `npm run check`       | Confere os tipos e os campos do conteúdo                 |
| `npm test`            | Testa as contas do facho, da idade e do sorteio          |

## Mudar um projeto

Cada item é um arquivo em `src/content/projetos/`. Os que têm `provisorio: true` ainda esperam texto e imagem definitivos, e o build avisa quais são.

1. Coloque a imagem em `src/assets/projetos/`, na proporção 16:9 e com 1920 px de largura. O build cria os tamanhos menores.
2. Edite os campos do topo do arquivo e o texto abaixo deles.
3. Apague a linha `provisorio: true`.

## Mudar as músicas e os favoritos

A lista do mini player fica em `src/data/musicas.ts`. O `id` é o código que vem depois de `v=` no endereço do vídeo. Prefira a faixa oficial do YouTube Music, em que o vídeo é a própria capa do disco. A ordem é sorteada a cada visita, e o YouTube só é carregado quando alguém liga o som.

Filme, jogo, livro e música favoritos ficam em `src/components/Favoritos.astro`.

## Adicionar um projeto

Crie um arquivo `.md` na mesma pasta. O nome do arquivo vira o link direto (`meu-app.md` abre em `/#meu-app`).

```yaml
---
titulo: Meu app
secao: pessoais # laboratorio, benner ou pessoais
ordem: 3
imagem: ../../assets/projetos/meu-app.png
imagemAlt: Descrição do que aparece na imagem
abertura: Uma frase que explica o projeto.
tecnologias: [C#, .NET]
links:
  - texto: Ver código
    url: https://github.com/amaytu/meu-app
---
O texto do projeto vai aqui.
```

## Arquivos

| Pasta                   | Conteúdo                                                               |
| ----------------------- | ---------------------------------------------------------------------- |
| `src/components/`       | Uma parte da página por arquivo                                        |
| `src/scripts/`          | Animações, facho, tema, menu e escolha de projetos                     |
| `src/lib/`              | As contas do facho, da idade e do sorteio, com testes em `tests/unit/` |
| `src/styles/global.css` | Cores e fontes no topo, depois uma parte por seção                     |
| `src/assets/fonts/`     | Dela Gothic One e Archivo, com as licenças SIL OFL 1.1                 |

## Animações

Tudo parte do facho de luz e usa GSAP e Lenis. As animações vêm ligadas, mesmo quando o sistema pede menos movimento; o botão no fim da página reduz ou liga de novo.

| Arquivo em `src/scripts/` | O que anima                                                   |
| ------------------------- | ------------------------------------------------------------- |
| `abertura.ts`             | Intro, uma vez por aba, e a primeira tela                     |
| `menu.ts`                 | Entrada do menu e passagem para a seção escolhida             |
| `entrada.ts`              | Títulos, textos e imagens quando chegam à tela                |
| `palco.ts`                | Troca de um projeto para outro                                |
| `inativo.ts`              | Farol depois de 40 segundos sem uso; mude o tempo em `ESPERA` |
| `player.ts`               | Mini player do canto; mude o volume em `VOLUME`               |
| `sons.ts`                 | Sons das interações; mude o volume em `VOLUME`                |
| `gestos.ts`               | Os movimentos repetidos pelos outros arquivos                 |

## Hospedar

O `vercel.json` está pronto: basta importar o repositório na Vercel. Com domínio próprio, defina a variável `SITE_URL`.
