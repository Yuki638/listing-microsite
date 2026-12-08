import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yuki638.github.io',
  base: '/listing-microsite',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
});
