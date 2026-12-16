# Memory

Facts about THIS repository: architecture, traps, decisions that the code and git history do not already state. Facts about the user, or preferences that span projects, belong in the shared memory file instead.

## Rules

- One fact per bullet, format: `- [YYYY-MM-DD] [category] fact`
- Categories: `project`, `reference`, `preference`
- Check for an existing entry before adding one, update instead of duplicating
- Delete a fact once it stops being true
- Newest entries first

## Facts

- [2026-12-16] [project] The playground takes its bars from the public Hyperliquid API in the browser, so it works in any clone and on GitHub Pages. Do not replace it with a source that needs a local gateway, a key or a subscription. E2e specs open the page through `openDemo` (`?data=generated`), never with a bare `page.goto('/')`, which would call the network.
- [2026-12-16] [project] Vite 8 refuses a second dev server for the same project ("Found another Vite dev process"). The Playwright `webServer` command passes `--bypass-lock`, so `npm run e2e` works next to a running dev server: keep the flag.
- [2026-12-06] [project] The e2e specs find demo buttons by role and name, and Playwright matches names as case-insensitive substrings: no other button or label on the playground may contain `Dark`, `Light`, `Mount`, `Tick`, `Add bar`, `Prepend`, `Hide price`, `Show price` or `Time zone` (the topbar theme button is "Toggle color theme" for that reason).
- [2026-12-06] [project] `dist/` is committed on purpose (git-tag distribution). `npm run ci` rebuilds and then `check:dist` requires `git status --porcelain -- dist` to be empty (catches untracked and modified files), so commit the fresh `dist/` together with the source change.
- [2026-12-06] [project] `npm run dev` and Playwright serve `demo/` as the Vite root (serve mode in `vite.config.ts`); `vite build` bundles the library. Declarations come from `tsc -p tsconfig.build.json`.
