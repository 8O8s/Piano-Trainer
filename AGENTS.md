# Copilot instructions for Piano-Trainer

## Project snapshot
- SvelteKit 3 + Svelte 5 + Vite 8 web app (JavaScript, ESM). Package manager: npm (`package-lock.json` present; `.npmrc` sets `engine-strict=true`).
- All planned issues #1–#8 are implemented: layout/navbar, catalogue, Netlify deployment, MIDI import with stages, edit/delete, practice page (piano roll, keyboard, sound), stage status/progress, home page «Weiter lernen» with drag & drop import. [README.md](README.md) holds the completed course documentation.
- Workflow: one branch + PR per issue via the skill `issue-umsetzen`; the human reviews and merges. Several open PRs that append to [docs/ki-einsatz.md](docs/ki-einsatz.md) conflict at the end of the file: resolve by merging `main` and keep every row (including filled-in «Eigene Prüfung» texts).
- Live app: https://kevins-piano-trainer.netlify.app/ (every push to `main` deploys; PRs get Netlify deploy previews that use the same database).

## Commands
Run from the repo root:
- Install: `npm ci`
- Dev server: `npm run dev`
- Production build: `npm run build`
- Preview production build: `npm run preview`
- Unit tests: `npm run test` (Vitest, files `src/lib/*.test.js`)
- SvelteKit type/sync prep: `npm run prepare` (also configured as `prepare` script)

No lint script is configured. Single test file: `npx vitest run src/lib/wait-mode.test.js`. Other pure helpers (most of `music.js`, `server/midi.js`, `server/validation.js`) have no tests yet and can be checked with `node --input-type=module -e …`; do not test writes against the database from `.env`, it is the live database.

## Architecture and key files
- [vite.config.js](vite.config.js): registers `@sveltejs/kit/vite`; forces Svelte 5 runes mode for project files (`runes: ({ filename }) => filename.split(/[/\\]/).includes('node_modules') ? undefined : true`) and configures `@sveltejs/adapter-netlify` with `{ edge: false, split: false, publish: 'build' }`.
- [netlify.toml](netlify.toml): only sets `NODE_VERSION = "22"` for Netlify builds.
- [src/env.js](src/env.js): declares env vars with `defineEnvVars` (`DB_URI`); import them server-side from `$app/env/private`.
- [src/routes/+layout.svelte](src/routes/+layout.svelte): root layout with `Navbar`, imports the global styles, sets `.world-stage` (dark) on the practice page and safe-area padding for tablets.
- [src/lib/styles/tokens.css](src/lib/styles/tokens.css): all colours, fonts, spacing, radii, shadows and durations as CSS variables. One system, two worlds: «Notenpapier» (light, `:root`) and «Bühne» (dark, `.world-stage`). [src/lib/styles/base.css](src/lib/styles/base.css): shared styles (`.button`, `.notice`, `.section-title`, focus ring, reduced motion).
- [src/lib/components/Navbar.svelte](src/lib/components/Navbar.svelte): logo + «Katalog» / «Import», active section via `aria-current`.
- [src/lib/server/db.js](src/lib/server/db.js): shared lazy `MongoClient` (database `piano-trainer`, collection `songs`, 5 s server selection timeout) and all queries: `getSongs`, `getRecentSongs`, `createSong`, `getSongById`, `updateSong`, `deleteSong`, `getCover`, `getSongForPractice` (also sets `lastPracticedAt`), `setStageStatus`. Invalid ids return `null`/`false` instead of throwing.
- [src/lib/server/midi.js](src/lib/server/midi.js): `parseMidi()` with `@tonejs/midi` (CommonJS: use the default import) → notes with `bar`, stages of 4 bars, title from file name; `MidiImportError` messages are user-facing German.
- [src/lib/server/validation.js](src/lib/server/validation.js): `validateSongFields()` for the edit form (title required, max 200 chars, source must be http(s)) and `readCover()` (max 500 KB, type detected from the content).
- [src/lib/music.js](src/lib/music.js) (shared client/server): key range and key layout (piano roll and keyboard use the same geometry), `sectionOf` (notes with times relative to the first one, for the whole song), `notesForStage`, `assignHands` (two tracks: higher one is the right hand, otherwise split at C4), `staffPosition`, `barStarts` (bar lines derived from the notes), `nextStageAfter`, `STATUS_VALUES` (`offen`, `am-ueben`, `kann-ich`) and labels.
- [src/lib/cover.js](src/lib/cover.js) (shared): cover limits, `coverDesign` (generated cover from title and composer), `coverUrl`. [src/lib/image.js](src/lib/image.js) (browser only): `prepareCover` scales an image to 600 px JPEG before the upload.
- [src/lib/wait-mode.js](src/lib/wait-mode.js) (pure, tested): `chordsFor`, `firstChordFrom`, `startState`, `pressKey`, `noteCount` for the wait mode. [src/lib/midi-input.js](src/lib/midi-input.js) (browser only): `connectPiano` with Web MIDI (not available in Safari/iPad), `readMessage`.
- [src/lib/playback.js](src/lib/playback.js) (pure, tested): helpers for the whole song («Ganzer Song»): `stageStarts`, `stageIndexAt`, `previousStart`, `nextStart`, `windowLength`, `notesBetween`, `splitNotes`, `nextPortion`, `formatTime`. They expect the notes sorted by time, as `parseMidi()` stores them.
- Playback on the practice page: `planSound` plans only the next 3 seconds of sound, `followSound` keeps the display close to `audioTime()` (if the sound stands still, the display goes on alone after a second). A long song must not cost more than a stage: draw only what is visible and move it with a CSS transform instead of drawing it again (redrawing with every picture was too slow in WebKit).
- [src/lib/audio.js](src/lib/audio.js) (browser only): plays recorded piano samples via Web Audio, with a simple synth as fallback; `loadPiano(from, to)` loads them with [src/lib/piano-samples.js](src/lib/piano-samples.js) from `static/samples/piano/` (CC BY 3.0, keep `LICENSE.txt` and README chapter 7); the `AudioContext` must be created in a click handler (Safari/iPad).
- Components in [src/lib/components/](src/lib/components/): `Navbar`, `MidiImportForm` (posts to `/import`, reads errors from `page.form`, drag & drop), `SongCard`, `SongCover`, `CoverField`, `ProgressBar` (scale with one tick per stage), `StaffOrnament` (decorative drawing), `StageStatus`, `PracticeControls` (playback, tempo, hand, loop, view, sound; the only place with a frosted glass effect), `SongPosition` (slider, time and stage in the whole song), `WaitPanel` (wait mode, piano connection), `PianoRoll` (with `span`: a moving section of a long song), `SheetView` (simplified sheet music as SVG; with `partial`: only the visible notes), `Keyboard`.
- Routes: `/` (recent songs + import), `/katalog` (list, progress, «Bearbeiten»/«Üben»), `/import` (form action `default`), `/songs/[id]` (practice page, action `?/status`), `/songs/[id]/bearbeiten` (actions `?/save`, `?/delete`), `/songs/[id]/cover` (GET, image), [src/routes/+error.svelte](src/routes/+error.svelte) (German error page).
- Song document (`songs`): `title`, `composer`, `source`, `license`, `createdAt`, `updatedAt`, `lastPracticedAt`, `ppq`, `durationSeconds`, `barCount`, `notes[] { midi, time, duration, velocity, track, bar }`, `stages[] { number, startBar, endBar, status }`, `coverUpdatedAt` (only with an own image). Cover images are in the collection `covers` (`_id` = song id, `type`, `data`).
- Links to `/songs/[id]` use `data-sveltekit-preload-data="tap"`, because its `load` updates `lastPracticedAt` and hover-preloading would count as practising.
- [src/lib/index.js](src/lib/index.js): placeholder for `$lib` / `#lib` exports.
- [src/app.html](src/app.html): HTML shell; [static/](static/) holds static assets (e.g. `robots.txt`).
- [docs/](docs/): course/project artifacts by phase (`01-understand` ... `05-validate`) plus [docs/ki-einsatz.md](docs/ki-einsatz.md) for the KI log.

## Conventions
- **Svelte 5 runes**: project source is compiled in runes mode by Vite config; use runes APIs (`$props()`, `$state()`, etc.) in app code.
- **Styling**: use the variables from `tokens.css` instead of fixed colours or sizes; set `color` on buttons explicitly (Safari on iPad); text contrast at least 4.5:1; no glass effect behind or over notes, piano roll and keyboard.
- **Import alias**: `#lib` is defined in [package.json](package.json) `imports` (`#lib` -> `./src/lib/index.js`, `#lib/*` -> `./src/lib/*`). Keep alias usage consistent with existing code.
- **JS config**: [jsconfig.json](jsconfig.json) extends `$app/tsconfig` and enables `strict: true`.
- **README is structured project documentation**: [README.md](README.md) follows a fixed German template (chapter order/numbering, project overview table, KI declaration). When updating it, preserve the required structure and only replace relevant TODO/placeholders; keep artifact links in the documented locations (e.g. `docs/...`).
- **KI log**: record AI-assisted work in [docs/ki-einsatz.md](docs/ki-einsatz.md) when the task falls under the project’s KI documentation practice.

## Product
Piano-Trainer: web app for self-taught piano learners. Users import MIDI files of their favourite pieces, practise them stage by stage with a piano roll (default) or a simplified scrolling sheet view (see README 3.4.1) and a virtual keyboard, and track their progress. 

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
