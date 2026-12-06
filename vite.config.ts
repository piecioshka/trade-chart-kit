import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const pkg: { version: string } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
);

const define = { __KIT_VERSION__: JSON.stringify(pkg.version) };

/**
 * The React entry, the only client module: its output chunk, and no other, starts with
 * `"use client";`. The rule follows this file, not the entry's key in `build.lib.entry`, so
 * renaming a key cannot move the banner; `scripts/check-dist.mjs` checks the result.
 */
const CLIENT_ENTRY = 'src/build-entry.ts';
const clientEntryPath = fileURLToPath(new URL(CLIENT_ENTRY, import.meta.url));

/** `/trade-chart-kit` or `/trade-chart-kit/` from the env, always with the closing slash. */
function siteBase(): string {
  const base = process.env.BASE_PATH ?? '/';
  return base.endsWith('/') ? base : `${base}/`;
}

/*
 * `vite build` bundles the library from `src/`; `vite` (dev and Playwright)
 * serves the demo page from `demo/`; `vite build --mode site` builds the
 * demo page into `site/` for GitHub Pages, under `BASE_PATH`.
 */
export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode === 'site') {
    return {
      root: 'demo',
      base: siteBase(),
      plugins: [react()],
      define,
      build: {
        outDir: fileURLToPath(new URL('./site', import.meta.url)),
        emptyOutDir: true,
      },
    };
  }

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
        // `alerts` is the React-free subpath entry `trade-chart-kit/alerts`.
        entry: { index: CLIENT_ENTRY, alerts: 'src/alerts.ts' },
        formats: ['es'],
        fileName: (_format, name) => `${name}.js`,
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
        // Only the React entry is a client module; the alerts entry and the chunks it shares
        // have no React and need no directive.
        output: {
          banner: (chunk) =>
            chunk.isEntry && chunk.facadeModuleId === clientEntryPath
              ? '"use client";'
              : '',
        },
      },
    },
  };
});
