# trade-chart-kit

@MEMORY.md

## What this is

The core candlestick chart as a React 19 component on top of `lightweight-charts`. Public repository, never published to npm: consumers install it from a git tag, so `dist/` is committed.

## Layout

- `src/index.ts` is the public entry (types), `src/build-entry.ts` adds the CSS for the Vite bundle, `src/*.test.ts(x)` sits next to the code it tests
- `demo/` is the page served by `npm run dev` and driven by `e2e/`
- `scripts/check-dist.mjs` guards the committed `dist/`
- `tmp/` takes logs, screenshots and throwaway scripts, and is ignored by git

## Conventions

- ESM everywhere, no `as` type assertions, no inline styles
- `dist/index.js` starts with `"use client";` and touches no `window` or `document` at module top level
- Prettier formats every file, `npm run ci` is the same as CI and the `pre-push` hook
- Commit messages in English, Conventional Commits, no `Co-Authored-By`

## Before calling a task done

```bash
npm run ci
```
