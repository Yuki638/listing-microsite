import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yukiworks.live',
  base: '/listing-microsite',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
});
