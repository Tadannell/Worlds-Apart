# Handoff for building on the owner's computer (D-067)

The cloud workspace cannot install packages or load CDNs, so the Babylon.js engine is built by Claude Code running on the owner's computer, in this repo. This file is the starting brief for that session. It adds no design.

## Read first, in order
`CLAUDE.md`, `docs/00-index.md`, `docs/design/game-design-bible.md`, `docs/decisions/decision-log.md` (check what is Approved vs Recommended), `docs/decisions/open-questions.md`, then `technical-architecture.md` (a DRAFT, D-070).

## First session checklist
1. Confirm with the owner which of these are approved: bundler and dev server (Vite proposed), TypeScript for core and systems (proposed), the folder layout in the architecture draft. Log each as a decision before building on it. Do not mark them approved yourself.
2. `npm init`, install Babylon.js (P-010). Do not add other frameworks without owner approval.
3. Run the existing checks: `node tests/emotion-construct.test.js`, `node tests/hand-drawn-art.test.js`. Both must pass.
4. Port the interim prototype `src/poc3d/` (Three.js, P-011) to Babylon.js: tilted camera, lit sprites, bloom, tilt-shift, parallax (D-047, D-048). Keep `window.__EW_SPRITES` style hooks so private likeness art can be injected without entering the repo (D-053).
5. Work through milestones M0 to M7 in order. For each: acceptance criteria, implementation plan, change, tests, owner review, decision-log update (workflow in `CLAUDE.md`).

## Existing code to reuse
- `src/portrait/` (rig, art layers, stage, outfit resolver) and `data/characters/`, `data/assets/` (emotion table, slot manifest, outfit schedule with empty rules).
- `src/poc/` (language-limited dialogue proof of concept, D-035 display) and `src/poc3d/` (2.5D prototype).
- `tools/build-asset-manifest.py`, `tools/build-bible-data.py`.

## Rules that matter most
Never invent canon. Never name a real country or tie the language to a real one (D-003). Likeness art, palettes and photos never enter the repo (D-053). The Game Design Bible outranks everything else. Flag scope growth before adding anything.

## Known unverified things
Babylon.js has never been run in this project. The Three.js prototype and the portrait stage have been checked only in headless Chromium, not on real devices.
