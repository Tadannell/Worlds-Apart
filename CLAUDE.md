# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Exchange Worlds — Instructions for Claude / Claude Code

A compact (10–15 hour) browser-based 2.5D pixel-art RPG (D-047; not 16-bit), about a voluntary high-school exchange student. Made by the owner as a gift for his wife.

## Read first, in this order
1. `docs/00-index.md` — document map and authority order
2. `docs/design/game-design-bible.md` — **canonical** for narrative, themes, mechanics, tone, world structure, protagonist, player experience
3. `docs/decisions/decision-log.md` — what is Approved vs Hypothesis vs Proposed
4. `docs/decisions/open-questions.md` — everything UNCONFIRMED
5. The domain doc for the task (visual / world / characters / language / architecture)

## Rules
- The owner is the final authority. You may propose; you may not approve your own proposals.
- **Do not invent canon** (plot, lore, characters, factions, locations, mechanics, endings, world rules). Missing information is **UNCONFIRMED** — ask or log it in `open-questions.md`.
- The Game Design Bible outranks the Visual Bible, prototype convenience and code architecture. If something conflicts, say so explicitly before proceeding.
- **Every design choice gets a decision-log entry before code builds on it.** New files that encode a choice (data, assets, specs) must cite the decision ID (`D-###`).
- Do not mark a decision Approved yourself. Do not mark work "done" unless implemented *and* verified; use the status ladder in the decision log.
- Protect scope: 10–15 hours. Flag scope growth and its cost before adding anything.
- Do not place placeholder lore, dialogue, characters, or art in `data/` or `assets/` without labelling it `PLACEHOLDER` in the filename and file header.
- Likeness art, palettes and photos of real people never enter the repo (D-053). Protagonist definitions are injected privately (e.g. `window.__EW_SPRITES`); the public build uses grey mannequins.
- Never identify the protagonist's home country, the destination country, or tie the fictional language to a real language (D-003).
- The game is built in Claude Code, **not Lovable** (P-006). Ignore Lovable references in `docs/source/` and the `starter-prompt.md` files; they are historical.
- This repo is separate from every other project (P-007). Never mix in code or files from other repos.
- Engine: **Babylon.js (WebGL)**, chosen by the owner (P-010). Do not switch engines or add frameworks without owner approval.

## Commands
Node 22.18+ (it strips TypeScript types, so tests need no compile step; D-087).
- `npm install`, then `npm run dev` (Vite dev server; the game is the root `index.html` → `src/main.ts`).
- `npm run check` = `typecheck` + `test` + `build`. Run it before committing.
- Tests: `npm test` runs every `tests/*.test.*` with Node's test runner; run a single one with `node tests/core.test.ts` (or any test file). Tests are plain `node:assert` scripts.
- `npm run build` → static site in `dist/`; `npm run preview` serves it.
- Bible artifact data: `python3 tools/build-bible-data.py <out.json>`.
- Asset slot manifest: `python3 tools/build-asset-manifest.py` (regenerates `data/assets/PLACEHOLDER-asset-manifest.json`; never edit that file by hand).
- Public play-test site: `npm run build`, then `python3 tools/build-public-site.py _site` stages only the built `dist/` and refuses images or likeness/private paths (D-053, D-085, D-090). `.github/workflows/pages.yml` publishes it, but the owner starts it by hand. Do not enable Pages, deploy, or change repo visibility.

## Architecture
- **Babylon.js build (D-070, D-071, D-086–D-088), milestones M0 to M7.** M0 scaffold, M1 core, M2 walk and the first slice of M3 dialogue (JSON scenes, language stage, dialogue box) exist; the portrait panel (D-092) and its TypeScript rig are in, M4 doors between areas work (D-093), M5 has one placeholder puzzle (D-094), M6 has a first battle (D-095), and M7 has placeholder growth and a return to the hub with week advance and autosave (D-096). All milestones M0 to M7 exist as a vertical slice; what comes next is the owner's call. Puzzle JSON lives in `data/puzzles/` and is listed in `PUZZLE_FILES` (tests) and `browser-data.ts`. Plan and progress: `docs/architecture/technical-architecture.md`. Layers in `src/`:
  - `core/` (state, events, rng, calendar, saves, the `Game` facade), `systems/` (world order, exploration, language, dialogue), `content/` (data types and validation). These are pure TypeScript with no Babylon and no DOM, and are tested in Node.
  - `render/` (Babylon stage, diorama, code-drawn PLACEHOLDER sprites) and `ui/` (input). Rendering reads `game.state` and changes state only through `Game` methods. Import Babylon only through `src/render/babylon.ts`, using per-module paths: importing the package root grows the bundle about fivefold.
  - Keep TypeScript syntax erasable (no `enum`, `namespace` or parameter properties), and import with `.ts` extensions, or Node can't run the tests.
- **How data reaches the code:** dialogue scenes are JSON files (D-073) imported in `src/content/browser-data.ts` and listed in `SCENE_FILES` in `tests/helpers/load-data.ts`; everything else in `data/` is plain scripts that assign onto the global `window.EW_DATA` (e.g. `EW_DATA.roster`, `EW_DATA.calendar`). The game imports them for their side effects in `src/content/browser-data.ts` and validates them in `content/validate.ts`. Tests load the same list in a `vm` context (`tests/helpers/load-data.ts`); `tests/content.test.ts` fails if the two lists differ. When you add a data file, add it to both lists (scripts and scenes each have one).
- Tunable numbers (movement, camera, post effects, sprite size) live in `data/worlds/PLACEHOLDER-explore-tuning.js`, not in code.
- **Interim code, to be replaced:** `src/proto/systems.js` (older calendar, world and save logic kept for the parity test `tests/systems.test.js`; battle moved to `src/systems/battle.ts`) and `src/portrait/` (plain JS hand-drawn art layers, old stage and outfit resolver for D-060 to D-066; the code-drawn rig is now `src/ui/portrait/rig.ts`). Plain-JS modules there are IIFEs exporting to `window` and `module.exports`. The old Three.js and Canvas prototypes were removed (D-090); use git history if you need them.
- Add `#debug` to the game's address to show the hidden language stage and cycle it with L (D-024).
- Tests also assert canon constraints, such as no real month or country names in data (D-003, D-043). Treat a failure there as a rule violation, not a brittle test.

## Workflow per feature
Design reference (Bible § + D-###) → acceptance criteria → implementation plan → change → tests/build → owner review → decision-log update.

## Testing is by repo download (D-091)
The owner tests by downloading the repo and double-clicking `start-game.bat` / `start-game.command` (`npm run play`). Do not publish or update artifacts for game builds. Keep those scripts, `npm run check` and the README run steps working from a fresh clone.

## Keep the Bible artifact in sync
On hold (D-091): do not republish the artifact each session; only when the owner asks. Regenerating the data is still fine.
The visual "Exchange Worlds Bible" artifact is generated from these docs. After changing the decision log, open questions, Game Design Bible or `docs/00-index.md`, run `python3 tools/build-bible-data.py <output.json>` and republish the artifact's data file. The repo docs are the source of truth; the artifact is a view of them.

## Where things go
| Kind | Location |
|---|---|
| Original source material (never edit) | `docs/source/` |
| Authored game content as data (no hard-coding) | `data/<domain>/` |
| Art / audio / UI assets | `assets/` |
| Game code | `src/` (Babylon.js, P-010) |
| Tests | `tests/` |
| Tools / generators | `tools/` |
