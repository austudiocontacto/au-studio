// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sitio estático publicado en Cloudflare Pages (npm run deploy).
// Si después se usa un dominio propio, cambia `site` por ese dominio.
export default defineConfig({
  site: 'https://au-studio.pages.dev',
  integrations: [sitemap()],
});
