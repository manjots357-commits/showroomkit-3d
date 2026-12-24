import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { siteRuntime } from './vite-site-runtime';

// `base: './'` keeps asset paths relative so the same build works on
// Vercel (served from the root) and GitHub Pages (served from /<repo-name>/).
export default defineConfig({
  base: './',
  plugins: [react(), siteRuntime()],
  build: {
    // three.js is ~550 kB minified on its own; it is isolated in a lazily
    // loaded chunk below, so the limit is raised just above that size.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
            { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/ },
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
          ],
        },
      },
    },
  },
});
