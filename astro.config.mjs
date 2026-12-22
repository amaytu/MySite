// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Endereço público: SITE_URL (domínio próprio), depois o domínio que a Vercel informa no build.
const SITE =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:4321';

export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  // a barra de desenvolvimento cobriria os controles do celular
  devToolbar: { enabled: false },
  build: { format: 'file' },
  integrations: [sitemap()],
});
