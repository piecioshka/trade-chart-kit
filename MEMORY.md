# Memory

Facts about THIS repository: architecture, traps, decisions that the code and git history do not already state. Facts about the user, or preferences that span projects, belong in the shared memory file instead.

## Rules

- One fact per bullet, format: `- [YYYY-MM-DD] [category] fact`
- Categories: `project`, `reference`, `preference`
- Check for an existing entry before adding one, update instead of duplicating
- Delete a fact once it stops being true
- Newest entries first

## Facts

- [2026-12-06] [project] `dist/` is committed on purpose (git-tag distribution). `npm run ci` rebuilds and then `check:dist` requires `git status --porcelain -- dist` to be empty (catches untracked and modified files), so commit the fresh `dist/` together with the source change.
- [2026-12-06] [project] `npm run dev` and Playwright serve `demo/` as the Vite root (serve mode in `vite.config.ts`); `vite build` bundles the library. Declarations come from `tsc -p tsconfig.build.json`.
