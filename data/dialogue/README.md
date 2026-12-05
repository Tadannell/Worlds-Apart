# data/dialogue

Authored game content lives here as data, not hard-coded in source. Cite decision IDs (`D-###`) in each file. Placeholder content must be named and headed `PLACEHOLDER`.

- **Scenes are JSON files** (D-073, D-089): `PLACEHOLDER-scene-*.json`. Format: `id`, `npc` (an id from a map), `speaker`, `start` (first match wins, last has no `ifFlag`), `nodes` (NPC lines made of tokens with a glyph form, a text form and the language stage that unlocks it; optional `cue`, `choices`, `effects`, `end`) and `choices` (what the protagonist can do, with `minLang`, felt `emo`, `next`).
- A new scene file must be added to `src/content/browser-data.ts` and `SCENE_FILES` in `tests/helpers/load-data.ts`. `tests/content.test.ts` checks that the lists match, and `src/content/validate.ts` rejects broken references and any menu with no level-0 choice (D-038).
- `PLACEHOLDER-poc-dialogue.js` is the old script version used by `src/poc/` and `src/poc3d/`; it goes when those do.
