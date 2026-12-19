// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Publicado en GitHub Pages: https://austudiocontacto.github.io/au-studio/
// Si después se usa un dominio propio, cambia `site` por el dominio y elimina `base`.
export default defineConfig({
  site: 'https://austudiocontacto.github.io',
  base: '/au-studio',
  integrations: [sitemap()],
});
