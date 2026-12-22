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
| `npm test`            | Testa a geometria do facho                               |

## Mudar um projeto

Cada item é um arquivo em `src/content/projetos/`. Os que têm `provisorio: true` ainda esperam texto e imagem definitivos, e o build avisa quais são.

1. Coloque a imagem em `src/assets/projetos/`, na proporção 16:9 e com 1920 px de largura. O build cria os tamanhos menores.
2. Edite os campos do topo do arquivo e o texto abaixo deles.
3. Apague a linha `provisorio: true`.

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

| Pasta                   | Conteúdo                                               |
| ----------------------- | ------------------------------------------------------ |
| `src/components/`       | Uma parte da página por arquivo                        |
| `src/scripts/`          | Facho, tema, menu, escolha de projetos e rolagem       |
| `src/lib/facho.ts`      | As contas do facho, com testes em `tests/unit/`        |
| `src/styles/global.css` | Cores e fontes no topo, depois uma parte por seção     |
| `src/assets/fonts/`     | Dela Gothic One e Archivo, com as licenças SIL OFL 1.1 |

## Hospedar

O `vercel.json` está pronto: basta importar o repositório na Vercel. Com domínio próprio, defina a variável `SITE_URL`.
