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
No package.json yet: everything runs on Node and Python with no dependencies.
- Tests (plain `assert` scripts, one per file; run a single test by running its file): `node tests/systems.test.js`, `node tests/emotion-construct.test.js`, `node tests/hand-drawn-art.test.js`. All must pass.
- Run the prototype: `python3 -m http.server 8000` from the repo root, then open `/src/poc3d/index.html` (2.5D, loads Three.js r128 from a CDN, so it needs network; press P for the planner) or `/src/poc/index.html` (Canvas PoC, L cycles language level).
- Bible artifact data: `python3 tools/build-bible-data.py <out.json>`.
- Single-file prototype artifact: `python3 tools/build-poc3d-artifact.py <out.html>`.
- Asset slot manifest: `python3 tools/build-asset-manifest.py` (regenerates `data/assets/PLACEHOLDER-asset-manifest.json`; never edit that file by hand).
- Public play-test site: `python3 tools/build-public-site.py _site` stages only `src/` + `data/` and refuses images or likeness/private paths (D-053, D-085). `.github/workflows/pages.yml` publishes it, but the owner starts it by hand. Do not enable Pages, deploy, or change repo visibility.

## Architecture (current state)
- **Production engine not started yet.** The Babylon.js build (TypeScript, Vite, plain Node tests: D-070, D-071) is meant to happen on the owner's computer (D-067). Start from `docs/architecture/local-build-handoff.md` and the DRAFT `docs/architecture/technical-architecture.md`. What's in `src/` now is interim:
  - `src/poc3d/`: **Three.js** 2.5D prototype (P-011). It is not the engine; it will be ported to Babylon.js and then removed. `game3d.js` is the scene, `planner.js` is the calendar/saves/party/battle UI, and `stage-bridge.js` opens the dialogue portrait stage.
  - `src/poc/`: older Canvas PoC (P-008/P-009). Its visuals are superseded by D-047; only its language-limited dialogue logic still applies.
  - `src/proto/systems.js`: pure-logic Calendar, Worlds, Save and Battle (D-083), with no DOM. This is what `tests/systems.test.js` covers. It gets ported to TypeScript at M1/M6.
  - `src/portrait/`: character-agnostic portrait rig, hand-drawn art layers, stage and outfit resolver (D-055–D-066). Everything specific to a face or emotion comes from data.
- **How data reaches the code:** files in `data/` are plain scripts that assign onto the global `window.EW_DATA` (e.g. `EW_DATA.roster`, `EW_DATA.calendar`). Pages load them with ordered `<script>` tags (see `src/poc3d/index.html`), and src modules are IIFEs that export to `window` and `module.exports`. Tests load data files into a `vm` context with a fake `window`, then `require` the src module. A new data or src file must be added to `index.html`, `tools/build-poc3d-artifact.py`, and to any test that needs it.
- Tests also assert canon constraints, such as no real month or country names in data (D-003, D-043). Treat a failure there as a rule violation, not a brittle test.

## Workflow per feature
Design reference (Bible § + D-###) → acceptance criteria → implementation plan → change → tests/build → owner review → decision-log update.

## Keep the Bible artifact in sync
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
