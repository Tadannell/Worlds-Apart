# Handoff for building on the owner's computer (D-067)

**Historical (2026-12-05):** the Three.js and Canvas prototypes this file mentions were removed in D-090; references to `src/poc/` and `src/poc3d/` below are to git history, and the "Playing the prototype now" section no longer applies (run `npm run dev` instead).

**Update 2026-12-05 (D-086):** npm now works in the cloud session, and M0 (scaffold), M1 (core) and M2 (walk) were built there. A session on the owner's computer continues from M3 with the same commands (`npm install`, `npm run dev`, `npm run check`); skip steps 1, 2 and the M2 part of step 4 below.

Originally the cloud workspace could not install packages or load CDNs, so the Babylon.js engine was to be built by Claude Code running on the owner's computer, in this repo. This file is the starting brief for that session. It adds no design.

## Read first, in order
`CLAUDE.md`, `docs/00-index.md`, `docs/design/game-design-bible.md`, `docs/decisions/decision-log.md` (check what is Approved vs Recommended), `docs/decisions/open-questions.md`, then `technical-architecture.md` (a DRAFT, D-070).

## First session checklist
1. Tooling is approved (D-071): TypeScript for core and systems, plain Node tests, Vite as the local dev server and bundler. The architecture and folder layout are approved (D-070). Do not mark anything approved yourself.
2. `npm init`; install Vite, TypeScript and Babylon.js (`@babylonjs/core`) (P-010, D-071). Do not add other frameworks without owner approval. Plain Node tests do not run TypeScript directly: choose the simplest route (test the built output, or a small compile step), and log it.
3. Run the existing checks: `node tests/emotion-construct.test.js`, `node tests/hand-drawn-art.test.js`, `node tests/systems.test.js`. All three must pass.
4. Port the interim prototype `src/poc3d/` (Three.js, P-011) to Babylon.js: tilted camera, lit sprites, bloom, tilt-shift, parallax (D-047, D-048). Keep `window.__EW_SPRITES` style hooks so private likeness art can be injected without entering the repo (D-053).
5. Work through milestones M0 to M7 in order. For each: acceptance criteria, implementation plan, change, tests, owner review, decision-log update (workflow in `CLAUDE.md`).

## Existing code to reuse
- `src/portrait/` (rig, art layers, stage, outfit resolver) and `data/characters/`, `data/assets/` (emotion table, slot manifest, outfit schedule with empty rules).
- `src/poc/` (language-limited dialogue proof of concept, D-035 display), `src/poc3d/` (2.5D prototype with the planner and dialogue stage) and `src/proto/systems.js` (calendar, world order, saves, battle logic, approved as placeholders in D-083; port to TypeScript at M1 and M6).
- `tools/build-asset-manifest.py`, `tools/build-bible-data.py`.

## Playing the prototype now
The prototype is static files, so it runs without Vite: in the repo folder run a plain static server (for example `python3 -m http.server`) and open `/src/poc3d/index.html`. It loads Three.js from a CDN, so it needs internet. The public repo build shows grey mannequins; the likeness stand-ins stay in the private artifact (D-053).

## Rules that matter most
Never invent canon. Never name a real country or tie the language to a real one (D-003). Likeness art, palettes and photos never enter the repo (D-053). The Game Design Bible outranks everything else. Flag scope growth before adding anything.

## Sharing the game
Play-testing is decided (D-085): locally, and through public GitHub Pages with the placeholder-only site from `tools/build-public-site.py` (workflow `.github/workflows/pages.yml`, manual start). Do not enable Pages or change the repo's visibility; the owner does that. How the finished game is shared is still undecided (D-071). GitHub Pages is public by default and private-repo Pages needs a paid plan; likeness art must stay out of the public repo (D-053), so any public build uses placeholder art. Do not set up deployment until the owner decides.

## Known unverified things
Babylon.js has never been run in this project. The Three.js prototype and the portrait stage have been checked only in headless Chromium, not on real devices.
