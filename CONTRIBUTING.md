# Contributing

## Setup

```bash
npm install
npx husky            # once per clone: turns on the pre-commit and pre-push hooks
npm run dev          # demo page on the first free port from 4400
```

The package has no `prepare` script on purpose. npm runs `prepare` of a git dependency in every consuming repo, and npm 11 warns there that the script is not allowed by `allowScripts`. So the hooks are installed by hand with `npx husky`, not on `npm install`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Serves the demo page from `demo/` |
| `npm run build:site` | Builds the demo page into `site/` (ignored by git) for GitHub Pages, under `BASE_PATH` (default `/`) |
| `npm run build` | Bundles `dist/index.js`, `dist/alerts.js` (with a shared chunk) and `dist/style.css`, emits the declarations |
| `npm run check:dist` | Fails if `dist/` differs from the committed copy, `dist/index.js` lacks `"use client";`, `dist/alerts.js` or a chunk it imports has it or reaches React, or a declaration imports CSS |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `.js`, `.ts` and `.tsx` |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright (headless) against the demo page on port 4401 |
| `npm run ci` | `format:check`, `lint`, `typecheck`, `test`, `build`, `check:dist`, `build:site`, `e2e`; run by `pre-push` |

## Layout

- `src/` is the library: `src/index.ts` is the public entry and the source of `dist/index.d.ts`, `src/build-entry.ts` adds the stylesheet for the bundle
- `demo/` is the playground page used by development, e2e tests and GitHub Pages: a controls panel for every option of the chart, `demo/public/` is copied to the site root as is
- `dist/` is committed: consumers install this package from a git tag, so the build output must travel with the source

## Demo data

The playground charts the Brent perpetual contract `xyz:BRENTOIL` of Hyperliquid, with `xyz:CL` (WTI) as the compared line. The browser asks the public API (`POST https://api.hyperliquid.xyz/info`, no key, open to every origin), so a fresh clone and the published page show the same market. Each page load and timeframe switch fetches the bars, then a WebSocket (`wss://api.hyperliquid.xyz/ws`) keeps the newest one live. Zooming out or panning left loads older bars, up to the roughly 5000 bars per timeframe the API keeps (3.5 days of minutes). Only the footprint is made up, because the API has no buy and sell volume per price.

Without an answer the playground falls back to generated bars. `?data=generated` asks for them directly: the e2e specs open the page this way, because they need fixed times and prices and no network.

## Live demo

`.github/workflows/pages.yml` publishes the playground at https://piecioshka.github.io/trade-chart-kit/ on every push to `main` (and on a manual run): `configure-pages` gives the base path, `npm run build:site` builds `site/` with it, and `deploy-pages` deploys the artifact. The library in `dist/` is not involved.

## Release flow

1. Start from a clean `main`.
2. Run `npm run release -- patch` (or `minor`, `major`). The script refuses a dirty tree, runs `npm run ci`, bumps the version, rebuilds `dist/`, commits `package.json`, `package-lock.json` and `dist/` as `chore(release): vX.Y.Z` and creates the local annotated tag `vX.Y.Z` (`git tag -a`, because `--follow-tags` pushes only annotated tags).
3. A human pushes `main` with the tags: `git push origin main --follow-tags`. The script never pushes.

## Consumers

Consumers depend on a tag: `"trade-chart-kit": "github:piecioshka/trade-chart-kit#vX.Y.Z"`. The lockfile stores the SSH address of the tagged commit, so a local `npm install` goes over SSH.

A CI runner has no SSH key. The repository is public, so a step before `npm ci` only rewrites the SSH address from the lockfile to HTTPS:

```yaml
- run: git config --global url."https://github.com/piecioshka/trade-chart-kit".insteadOf "ssh://git@github.com/piecioshka/trade-chart-kit"
```

## Props

Object props (`display`, `texts`, `features`) should be memoized or module-level constants, because each new object re-applies its setter on the chart.
