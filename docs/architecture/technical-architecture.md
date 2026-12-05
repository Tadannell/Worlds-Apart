# Technical Architecture

**Workstream:** 06
**Status:** **APPROVED by the owner (D-070, 2026-12-01).** Tooling is D-071. Content (story, characters, worlds) is not decided here and is never invented here.
**Authority:** Elaborates `../design/game-design-bible.md`; must not contradict it.
**Note:** `starter-prompt.md` names Lovable. That is superseded by P-006 (build in Claude Code).

## Approved decisions that apply
- Platform and tooling: P-006 (Claude Code), P-007 (own repo), P-010 (Babylon.js), D-067 (build on the owner's computer where npm works), D-071 (TypeScript for core and systems, plain Node tests, Vite as local dev server and bundler; no hosted dev server).
- Look: D-047, D-048, D-054, D-055, D-056 (2.5D pixel art, lit sprites, bloom, tilt-shift, parallax).
- Language: D-006, D-007, D-034 to D-038 (permanent progress, display changes with proficiency, per-word unlocks).
- Calendar: D-019, D-042 to D-044 (real school-year structure, April arrival, January-February finale, structure only).
- Combat: D-011, D-012, D-046, D-065, D-066, D-068 (classic turn-based, avoidable, side view, percent-based fleeing, two-route bosses, finale never combat).
- Saving: D-069 (save anywhere plus a weekly autosave).
- Progression and tracking: D-017, D-018, D-023, D-024, D-028, D-029, D-032.
- Dialogue art, emotions, outfits: D-057 to D-066.
- Privacy: D-053 (likeness art never in the repo).

## Principles (proposed)
1. **The engine knows no story.** All content (dialogue, worlds, enemies, items, calendar entries) is data in `data/`. Code never names a character, place or plot point.
2. **Logic is separate from rendering.** Game rules are plain modules with no Babylon or DOM access, so they run and are tested in Node. Rendering and UI read state and send commands.
3. **One serializable game state.** Everything saved lives in a single versioned object.
4. **Open design stays a stub behind an interface.** Where design is undecided the engine provides the seam and a placeholder, not a guess.
5. **Placeholders are labelled** `PLACEHOLDER` in filename and header, and cite decision IDs.

## Layers and modules (proposed)
| Layer | Folder | Responsibility |
|---|---|---|
| Core | `src/core/` | state container, event bus, commands, calendar clock, save/load, random source (seedable) |
| Systems | `src/systems/` | language, dialogue, exploration/world, social, puzzle, combat, progression, exchange tracking |
| Presentation | `src/render/`, `src/ui/` | Babylon 2.5D scene, sprite/animation, portrait stage (`src/portrait/` moves to `src/ui/portrait/`), menus, text with D-035 symbol display |
| Content loading | `src/content/` | validates and loads `data/`, asset manifest, outfit resolver, private art-root hook |
| Tools | `tools/` | manifest builder, Bible data builder, dialogue linter, asset checks |

## Game state (proposed shape)
`version`, `player` (protagonist choice D-051, outfit state keys), `language` (permanent per-word unlock levels, overall stage 0-4), `calendar` (date, week, opportunities used), `attributes` (two mirrored tracks, hidden, D-023/D-024), `exchange` (hidden quality measures, D-029), `world` (flags, area state, club progress that runs without the player, D-028), `party`, `inventory`, `relationships`. Stat pairings and formulas are UNCONFIRMED (D-025 is a hypothesis), so attributes are named slots with no formulas yet.

## Time and calendar
Time advances through meaningful activities, not minutes (D-019). The clock exposes the current week and what the structure offers; it carries no month or holiday names (D-043). Advancing a week triggers club/school autonomy updates (D-028) and an **autosave** (D-069).

## Saving (D-069)
Save anywhere in the field plus an automatic save when the week advances. Format: versioned JSON with explicit migrations. Storage: browser local storage, plus export/import of the file. Number of slots and what blocks saving (for example mid-battle) are UNCONFIRMED; the proposal is slots in a list, saving blocked only during battle and scripted scenes.

## Language and dialogue
Dialogue lines carry `speaker`, `emo` (felt emotion id), optional `view` (`side`), and text made of words with unlock levels, shown as symbols, mixed, or readable depending on proficiency (D-035). The protagonist's face shows only what the language level allows, with an inner-voice frame for the rest (D-058). Progress never regresses (D-036). Authoring format and tooling are open (see questions); a JSON line format plus a linter is the proposal.

## Exploration and rendering
Tile movement with walk and run (D-056), distance-driven animation, a tilted camera with parallax layers, lit sprites, bloom and tilt-shift (D-047, D-048). Sprites come from sheets named in the asset manifest; likeness art is loaded from a private art root and missing art falls back to placeholders (D-053, D-060).

## Combat (D-068 and related)
Classic turn-based: each round every combatant chooses an action from a menu (attack, skill, item, defend, flee). Encounters are avoidable and optional (D-011). Fleeing succeeds by a percentage chance per attempt (D-066): 50% base, +10% per failed attempt, as data (D-072); a failed flee reuses existing poses. Side-view camera (D-065); battle sprite sheet follows the outfit worn when the battle starts. Party is variable up to 3, turn order is by speed each round, and stats are the simple core (HP, MP, Attack, Defense, Speed; damage = attack minus half defense, small random spread) (D-072). Abilities and who joins the party are UNCONFIRMED and stay stubs behind a `Battle` interface. Boss events resolve through a generic resolution interface with two routes, combat or non-combat (D-046); the finale never uses combat. How non-combat routes play is UNCONFIRMED.

## Puzzles
Language and culture are part of puzzles alongside hobby knowledge (D-014); a stretch of puzzle types is undecided, so the engine offers a puzzle interface and one placeholder type.

## Testing (proposed)
- Pure-logic unit tests in Node, as already used in `tests/`.
- Headless browser smoke and screenshot checks (Playwright) on the owner's machine.
- Content validation in `tools/` (manifest, dialogue schema, decision-ID citations).
- Verification ladder from the decision log: Implemented, Tested, Verified in running build.

## Vertical slice plan (P-003, proposed milestones)
| Milestone | Delivers | Needs from owner |
|---|---|---|
| M0 Scaffold | npm project, Vite, TypeScript, Babylon installed, dev server at localhost, existing tests green | none (tooling approved, D-071) |
| M1 Core | state, events, calendar, 10 slots plus autosave, tests (D-073) | none |
| M2 Walk | Babylon 2.5D scene, tile movement, walk/run, camera, one placeholder area | none |
| M3 Dialogue | line format, language display, portrait stage, felt vs shown | none now: authoring format is JSON scenes (D-073) |
| M4 Hub and portal | school-like area, club door, transition to a placeholder hobby space | none (placeholders) |
| M5 Puzzle | one placeholder puzzle using language | puzzle types |
| M6 Combat | turn-based battle with placeholder enemy, flee chance, side view (D-072) | abilities, companions |
| M7 Growth and return | attribute growth, return to hub, week advance and autosave | stat formulas (can be placeholder) |

## Not decided here
Story, characters, worlds, month map, non-combat boss routes, hobbies, which companions join, UI style (placeholder UI until then, D-075), audio content (silent first, D-075), accessibility options, localization.

## Open questions
See `../decisions/open-questions.md`. Tooling is approved (D-071). Still open: how the finished game is shared. Note that GitHub Pages publishes publicly and private-repo Pages needs a paid plan, and likeness art must never be in the public repo (D-053), so a public build would use placeholder art only.

Testing note: Node 22.18+ strips TypeScript types itself, so tests run TypeScript sources directly with `node`; `tsconfig.json` allows only erasable syntax to keep that working (D-087).

## Progress
- **M0 Scaffold:** built (D-087). `npm run dev`, `build`, `typecheck`, `test`.
- **M1 Core:** built (D-088): `src/core/` (state, events, rng, calendar, saves, game facade), `src/systems/world-order.ts`, `src/content/`.
- **M2 Walk:** built with PLACEHOLDER art (D-088): `src/systems/exploration.ts`, `src/render/`, `src/ui/input.ts`, `src/main.ts`.
- **M3 Dialogue, first slice:** built (D-089): JSON scene, `src/systems/dialogue.ts`, `src/systems/language.ts`, `src/ui/dialogue-box.ts`. **M3 portrait panel** built (D-092): `src/systems/emotion.ts`, `src/ui/portrait/portrait-panel.ts`. The drawing rig is now TypeScript (`src/ui/portrait/rig.ts`, D-093). Still to do: NPC-specific portrait definitions.
- **M7 Growth and return:** built (D-096): `src/systems/progression.ts`, `data/progression/PLACEHOLDER-growth.js`, `Game.returnToHub`, quick save keys. Placeholder formulas.
- **M6 Combat, first version:** built (D-095): `src/systems/battle.ts`, `src/render/battle-scene.ts`, `src/ui/battle-box.ts`, an optional encounter marker in the hobby space. One placeholder encounter; no skills or items (UNCONFIRMED).
- **M5 Puzzle:** built (D-094): `src/systems/puzzle.ts`, `src/ui/puzzle-box.ts`, `data/puzzles/PLACEHOLDER-puzzle-sample.json`, reached from marker tiles in the hobby space. One placeholder type only.
- **M4 Hub and portal:** built (D-093): doors with a fade, `Game.beginTravel`/`arrive`, `portalExit`; the school club door opens after the invitation and leads to the placeholder hobby space and back.
- Verified in headless Chromium with software WebGL only.
