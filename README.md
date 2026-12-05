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

## Run it
Needs Node 22.18 or newer.
```bash
npm install
npm run dev        # open the printed localhost address; arrows/WASD walk, Shift runs, Space talks
npm run check      # typecheck, all tests, production build
```
`npm run build` writes a static site to `dist/`. The current build walks one PLACEHOLDER school area in 2.5D and talks to its student (D-088, D-089). Add `#debug` to the address to see and change the hidden language stage.
