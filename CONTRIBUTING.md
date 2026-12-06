# Contributing

## Setup

```bash
npm install
npm run dev          # demo page on the first free port from 4400
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Serves the demo page from `demo/` |
| `npm run build` | Bundles `dist/index.js` and `dist/style.css`, emits `dist/index.d.ts` |
| `npm run check:dist` | Fails if `dist/` differs from the committed copy or `dist/index.js` lacks `"use client";` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `.js`, `.ts` and `.tsx` |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright (headless) against the demo page on port 4401 |
| `npm run ci` | `format:check`, `lint`, `typecheck`, `test`, `build`, `check:dist`, `e2e`; run by `pre-push` |

## Layout

- `src/` is the library, `src/index.ts` is the only entry point
- `demo/` is the page used by development and e2e tests
- `dist/` is committed: consumers install this package from a git tag, so the build output must travel with the source

## Release flow

TODO (added with the release task): bump the version, run `npm run ci`, commit `dist/`, tag `vX.Y.Z`.

## Consumer CI token

TODO (added with the consumer integration task): how consuming repos get read access to this private repository in CI.
