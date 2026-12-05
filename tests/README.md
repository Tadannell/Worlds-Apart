# tests

Plain Node tests (D-071): each file is a script using `node:assert`; it passes if it exits cleanly. TypeScript test files run directly because Node 22.18+ strips types (D-087).

- Run all: `npm test` (Node's test runner over `tests/*.test.*`). Run one: `node tests/<file>`.
- `core.test.ts` (D-088): calendar, world order, state and migrations, saves, `Game` facade, event bus, rng; also checks parity with `src/proto/systems.js`.
- `exploration.test.ts` (D-056, D-088): collision, tile movement, walk/run timing, animation by distance.
- `dialogue.test.ts` (D-035, D-036, D-038, D-089): token display by stage, gated choices, a full non-verbal route, flags and growth, saving in dialogue, placeholder labelling.
- `content.test.ts` (D-070): data validation, and that `src/content/browser-data.ts` and `helpers/load-data.ts` load the same files.
- `systems.test.js` (D-072, D-073, D-076, D-080, D-083): the interim prototype systems (calendar, world order, saves). `battle.test.ts` (D-095) covers battle; `puzzle.test.ts` (D-094) covers puzzles; `emotion.test.ts` (D-092) felt versus shown.
- `emotion-construct.test.js` (D-057, D-058), `hand-drawn-art.test.js` (D-060 to D-066, D-078, D-080).
- `helpers/load-data.ts` loads `data/` scripts into a vm context, the way the browser loads them.
