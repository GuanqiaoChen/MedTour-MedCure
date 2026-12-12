import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://global.clintraj.icu',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  // Patient interviews became the first Testimonials tab.
  redirects: { '/testimonials/interviews': '/testimonials', '/health-checkups': '/specialties/health-checkups' },
  vite: {
    build: { chunkSizeWarningLimit: 1500 },
  },
});
