import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://global.clintraj.icu',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  vite: {
    build: { chunkSizeWarningLimit: 1500 },
  },
});
