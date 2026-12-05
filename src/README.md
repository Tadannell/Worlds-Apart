# src

Game code, built in Claude Code (P-006). **Engine: Babylon.js (WebGL), P-010**, in TypeScript with Vite (D-071). Layers follow D-070.

| Folder | Layer | What it holds |
|---|---|---|
| `main.ts` | entry | Wires content, core, systems and the Babylon stage; the root `index.html` loads it |
| `core/` | core | Versioned game state, event bus, seedable rng, calendar, saves (10 slots + weekly autosave), `Game` facade (D-088) |
| `systems/` | systems | World order (D-076, D-080), exploration: tiles, collision, walk/run (D-056), language stage (D-036), dialogue (D-035, D-038). Pure logic, tested in Node |
| `content/` | content | Types for `data/`, validation, the browser loader for the `data/` scripts |
| `render/` | presentation | Babylon scene: diorama, camera, lights, shadows, bloom, depth of field, sprites. `babylon.ts` is the only Babylon import point; `placeholder-art.ts` draws PLACEHOLDER figures in code |
| `ui/` | presentation | Keyboard and touch input, dialogue box |

Rules: `core/`, `systems/` and `content/` never import Babylon or touch the DOM (except `content/browser-data.ts`), so Node tests can run them. Rendering reads `game.state` and never changes it.

Older code kept for now:
- `portrait/`: dialogue portrait rig, art layers, stage and outfit resolver (D-057 to D-066). Plain JavaScript; it moves to `ui/portrait/` as TypeScript with the rest of M3. The old Three.js code that wired it to a conversation is in git history: `git show d8fd813:src/poc3d/stage-bridge.js`.
- `proto/`: interim JavaScript systems (D-083). Calendar, world order and saves are ported to `core/`; battle is ported at M6. Tests still use it, including a parity check against `core/`.

The Three.js (`poc3d/`) and Canvas (`poc/`) prototypes were removed in D-090; they remain in git history.
