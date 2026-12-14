import { defineConfig } from 'astro/config';

// Purely static output: `pnpm docs:build` writes deployable files to apps/docs/dist.
export default defineConfig({
  output: 'static',
  build: {
    format: 'directory',
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 1500,
    },
  },
});
