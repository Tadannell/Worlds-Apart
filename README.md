# Exchange Worlds

A compact (10–15 hour) browser-based 2.5D pixel-art RPG. You are a high-school exchange student who chose to leave home for an unnamed place. School clubs become magical worlds that slowly become ordinary — and the game ends before the exchange does.

*GitHub repo name: Worlds-Apart. Game working title: Exchange Worlds.*

Start with `CLAUDE.md` and `docs/00-index.md`.

```
exchange-worlds/
├── CLAUDE.md                 rules for Claude / Claude Code
├── README.md
├── docs/
│   ├── 00-index.md           authority order + status
│   ├── design/               Game Design Bible (canonical)
│   ├── visual/               Visual Bible
│   ├── world/                World & level design
│   ├── characters/           Characters & relationships
│   ├── language/             Dialogue & fictional language
│   ├── architecture/         Technical architecture
│   ├── playtest/             Playtesting & iteration
│   ├── decisions/            decision-log, open-questions
│   └── source/               original exports, verbatim
├── data/                     authored content as data (calendar, worlds, characters,
│                             dialogue, language, items, enemies, puzzles)
├── assets/                   art, audio, ui
├── src/                      game code (Babylon.js, P-010; TypeScript + Vite, D-071)
└── tests/
```

## Run it (download and play)
1. Download the repo as a ZIP (GitHub: Code, then Download ZIP; for the current work pick the branch `claude/eloquent-noether-w103s8`) and unzip it.
2. Install Node 22.18 or newer from https://nodejs.org (once).
3. Double-click `start-game.bat` (Windows) or `start-game.command` (macOS; Linux can run it from a terminal). The first run installs dependencies, then the game opens in your browser. Arrows/WASD walk, Shift runs, Space talks and confirms, F5 saves, F9 loads, F8 loads the autosave.

From a terminal instead: `npm install`, then `npm run play` (opens the browser) or `npm run dev`. `npm run check` runs typecheck, all tests and the production build. No artifacts or hosted pages are needed for testing (D-091).

`npm run build` writes a static site to `dist/`. The current build walks one PLACEHOLDER school area in 2.5D and talks to its student (D-088, D-089). Add `#debug` to the address to see and change the hidden language stage.
