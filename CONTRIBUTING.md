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
| `npm run build` | Bundles `dist/index.js` and `dist/style.css`, emits `dist/index.d.ts` |
| `npm run check:dist` | Fails if `dist/` differs from the committed copy, `dist/index.js` lacks `"use client";` or `dist/index.d.ts` imports CSS |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `.js`, `.ts` and `.tsx` |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright (headless) against the demo page on port 4401 |
| `npm run ci` | `format:check`, `lint`, `typecheck`, `test`, `build`, `check:dist`, `e2e`; run by `pre-push` |

## Layout

- `src/` is the library: `src/index.ts` is the public entry and the source of `dist/index.d.ts`, `src/build-entry.ts` adds the stylesheet for the bundle
- `demo/` is the page used by development and e2e tests
- `dist/` is committed: consumers install this package from a git tag, so the build output must travel with the source

## Release flow

1. Start from a clean `main`.
2. Run `npm run release -- patch` (or `minor`, `major`). The script refuses a dirty tree, runs `npm run ci`, bumps the version, rebuilds `dist/`, commits `package.json`, `package-lock.json` and `dist/` as `chore(release): vX.Y.Z` and creates the local annotated tag `vX.Y.Z` (`git tag -a`, because `--follow-tags` pushes only annotated tags).
3. A human pushes `main` with the tags: `git push origin main --follow-tags`. The script never pushes.

## Consumers

Consumers depend on a tag: `"trade-chart-kit": "github:piecioshka/trade-chart-kit#vX.Y.Z"`. The lockfile stores the SSH address of the tagged commit, so a local `npm install` needs SSH access to this repository.

In CI each consumer reads this private repository with a fine-grained token (repository access: `trade-chart-kit` only, permission Contents: Read), kept in its repository secret `TRADE_CHART_KIT_TOKEN`. A step before `npm ci` rewrites both the SSH address and the plain HTTPS address (npm tries HTTPS too) to HTTPS with the token. Both rules share one key, so the second one needs `--add`:

```yaml
- run: |
    git config --global url."https://x-access-token:${{ secrets.TRADE_CHART_KIT_TOKEN }}@github.com/piecioshka/trade-chart-kit".insteadOf "ssh://git@github.com/piecioshka/trade-chart-kit"
    git config --global --add url."https://x-access-token:${{ secrets.TRADE_CHART_KIT_TOKEN }}@github.com/piecioshka/trade-chart-kit".insteadOf "https://github.com/piecioshka/trade-chart-kit"
```

## Props

Object props (`display`, `texts`, `features`) should be memoized or module-level constants, because each new object re-applies its setter on the chart.
