# Proof of Concept (PLACEHOLDER)

Dependency-free HTML5 Canvas + vanilla JS (P-008). Scope per P-009: language-limited dialogue, one school area, one portal to a placeholder hobby space. **All art, text and characters are PLACEHOLDER — nothing here is canon.** Note: the visual style is superseded by D-047 (2.5D); only the dialogue/language logic remains representative.

## Run
From the repo root: `python3 -m http.server 8000`, then open `http://localhost:8000/src/poc/index.html`. (Opening `src/poc/index.html` directly in a browser also works.)

## Controls
Arrows / WASD move · Space / Enter / Z talk, confirm · Up/Down/Left/Right choose · **L** cycles language level (debug) · **R** restarts. Touch devices get an on-screen pad.

## What to try
1. Walk to the student (bubble above them) and talk at language level 0: speech is unreadable glyphs (D-035). Only non-verbal choices are available; the rest show "…" (D-006).
2. Press **L** to raise the level and watch the same line become words, then phrases, then full text, and the choices unlock (D-007).
3. Accept the invitation by nodding at level 0 — still a legitimate route (D-038). The door at the top right opens; walk through it into the placeholder hobby space (magical mood, D-009). The marker there explains what is a stand-in.
4. Return through the glowing exit. Language grows slowly from talking, accepting and entering the world (D-037); no meter is shown outside the debug panel (D-024).

## Where things live
| Piece | File |
|---|---|
| Engine | `src/poc/game.js` |
| Page / UI | `src/poc/index.html` |
| Language levels and growth tuning (PLACEHOLDER) | `data/language/PLACEHOLDER-poc-language.js` |
| Dialogue, choices, glyph tokens (PLACEHOLDER) | `data/dialogue/PLACEHOLDER-poc-dialogue.js` |
| Maps (PLACEHOLDER) | `data/worlds/PLACEHOLDER-poc-maps.js` |

## Verified
Driven in headless Chromium (keyboard input): walking and collision, dialogue at all five language levels, locked/unlocked choices, nod route at level 0, portal open/locked, mosaic transition both ways, hobby-space marker, return to school; zero console errors. **Not yet verified:** touch pad on a real phone, other browsers, performance on low-end devices.

## Not in the PoC
Combat, puzzles, calendar advancement (the "First Term · Week 1" label is static), relationships, saving, audio, real art and fonts (Visual Bible), the non-combat/combat boss routes (D-046), and any real story or characters.
