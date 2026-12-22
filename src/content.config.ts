import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Cada arquivo .md em src/content/projetos é um item do site. O nome do arquivo vira o link direto.
const projetos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projetos' }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      secao: z.enum(['laboratorio', 'benner', 'pessoais']),
      ordem: z.number().int(),
      imagem: image(),
      imagemAlt: z.string().min(10),
      abertura: z.string().max(200),
      tecnologias: z.array(z.string()).default([]),
      links: z.array(z.object({ texto: z.string(), url: z.url() })).default([]),
      // true enquanto o texto ou a imagem não são os definitivos; o build lista quais faltam
      provisorio: z.boolean().default(false),
    }),
});

export const collections = { projetos };
