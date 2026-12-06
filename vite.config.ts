import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const pkg: { version: string } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
);

const define = { __KIT_VERSION__: JSON.stringify(pkg.version) };

/*
 * `vite build` bundles the library from `src/`; `vite` (dev and Playwright)
 * serves the demo page from `demo/`.
 */
export default defineConfig(({ command }) => {
  if (command === 'serve') {
    return {
      root: 'demo',
      plugins: [react()],
      define,
      server: { fs: { allow: [rootDir] } },
    };
  }

  return {
    plugins: [react()],
    define,
    build: {
      lib: {
        entry: 'src/build-entry.ts',
        formats: ['es'],
        fileName: 'index',
        cssFileName: 'style',
      },
      rollupOptions: {
        external: [
          'react',
          'react/jsx-runtime',
          'react-dom',
          'react-dom/client',
          'lightweight-charts',
        ],
        output: { banner: '"use client";' },
      },
    },
  };
});
