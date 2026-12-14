# Copilot instructions for Piano-Trainer

## Project snapshot
- SvelteKit 3 + Svelte 5 + Vite 8 web app (JavaScript, ESM). Package manager: npm (`package-lock.json` present; `.npmrc` sets `engine-strict=true`).
- Implemented so far: layout with navbar (issue #1), catalogue loading songs from MongoDB (#2), Netlify deployment (#3). Open issues #4–#8 are tracked on GitHub. [README.md](README.md) holds the course documentation and still contains `<!-- TODO -->` placeholders.
- Live app: https://kevins-piano-trainer.netlify.app/ (every push to `main` deploys; PRs get Netlify deploy previews that use the same database).

## Commands
Run from the repo root:
- Install: `npm ci`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Preview production build: `npm run preview`
- SvelteKit type/sync prep: `npm run prepare` (also configured as `prepare` script)

No lint or test scripts are configured in [package.json](package.json), and no lint/test config files are present. There is currently no single-test command.

## Architecture and key files
- [vite.config.js](vite.config.js): registers `@sveltejs/kit/vite`; forces Svelte 5 runes mode for project files (`runes: ({ filename }) => filename.split(/[/\\]/).includes('node_modules') ? undefined : true`) and configures `@sveltejs/adapter-netlify` with `{ edge: false, split: false, publish: 'build' }`.
- [netlify.toml](netlify.toml): only sets `NODE_VERSION = "22"` for Netlify builds.
- [src/env.js](src/env.js): declares env vars with `defineEnvVars` (`DB_URI`); import them server-side from `$app/env/private`.
- [src/routes/+layout.svelte](src/routes/+layout.svelte): root layout with `Navbar`, global CSS variables (`--color-cream`, `--color-surface`, `--color-accent`, …), serif font and safe-area padding for tablets.
- [src/lib/components/Navbar.svelte](src/lib/components/Navbar.svelte): logo + «Katalog» / «Import», active section via `aria-current`.
- [src/lib/server/db.js](src/lib/server/db.js): shared lazy `MongoClient` (database `piano-trainer`, collection `songs`, 5 s server selection timeout) and query helpers such as `getSongs()`.
- Routes: [src/routes/+page.svelte](src/routes/+page.svelte) (home placeholder), [src/routes/katalog/](src/routes/katalog/) (song list via `+page.server.js`, empty and DB-error states), [src/routes/import/](src/routes/import/) (placeholder).
- [src/lib/index.js](src/lib/index.js): placeholder for `$lib` / `#lib` exports.
- [src/app.html](src/app.html): HTML shell; [static/](static/) holds static assets (e.g. `robots.txt`).
- [docs/](docs/): course/project artifacts by phase (`01-understand` ... `05-validate`) plus [docs/ki-einsatz.md](docs/ki-einsatz.md) for the KI log.

## Conventions
- **Svelte 5 runes**: project source is compiled in runes mode by Vite config; use runes APIs (`$props()`, `$state()`, etc.) in app code.
- **Import alias**: `#lib` is defined in [package.json](package.json) `imports` (`#lib` -> `./src/lib/index.js`, `#lib/*` -> `./src/lib/*`). Keep alias usage consistent with existing code.
- **JS config**: [jsconfig.json](jsconfig.json) extends `$app/tsconfig` and enables `strict: true`.
- **README is structured project documentation**: [README.md](README.md) follows a fixed German template (chapter order/numbering, project overview table, KI declaration). When updating it, preserve the required structure and only replace relevant TODO/placeholders; keep artifact links in the documented locations (e.g. `docs/...`).
- **KI log**: record AI-assisted work in [docs/ki-einsatz.md](docs/ki-einsatz.md) when the task falls under the project’s KI documentation practice.

## Product
Piano-Trainer: web app for self-taught piano learners. Users import MIDI files of their favourite pieces, practise them with sheet music and a virtual keyboard, and track their progress. 

## Stack
- Persistence: MongoDB Atlas (connection string in `.env` and as Netlify env var `DB_URI`, never committed)
- Deployment: Netlify via `@sveltejs/adapter-netlify`
- Data loading via `+page.server.js`, create/edit via SvelteKit form actions with `use:enhance`

## Rules
- UI texts in German (Swiss spelling: «ss» instead of «ß»), code and comments in English.
- Reusable UI in `src/lib/components/`, server-only code in `src/lib/server/`.
- Always show user feedback: success/error messages, loading states, confirmation before deleting.
- No new dependencies without asking first.
- Never put passwords, API keys or connection strings in code or docs.
- Only use MIDI files with a clear licence (public domain / CC); no copyrighted songs in the repo.
- Work in small steps; ask if something is unclear.
- Commits: Conventional Commits with issue reference, e.g. `feat: MIDI import (closes #3)`.
- To implement a GitHub issue, use the skill `issue-umsetzen` (`.agents/skills/issue-umsetzen/SKILL.md`).
