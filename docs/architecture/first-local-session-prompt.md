# First prompt for the local Claude Code session

Paste this into Claude Code after cloning the repo and starting it in the repo folder. The repo's `CLAUDE.md` loads automatically. Keep this file in sync with `local-build-handoff.md`.

---

You are starting the local build session for Exchange Worlds (Babylon.js, TypeScript core, Vite, plain Node tests: D-070, D-071). Read `CLAUDE.md`, then `docs/00-index.md`, `docs/architecture/local-build-handoff.md` and `docs/architecture/technical-architecture.md`, then check `docs/decisions/decision-log.md` for what is Approved.

Do milestone M0 only (scaffold):
1. Before coding, write M0's acceptance criteria and an implementation plan, and show them to me.
2. Run the three existing tests first: `node tests/emotion-construct.test.js`, `node tests/hand-drawn-art.test.js`, `node tests/systems.test.js`. All must pass.
3. Scaffold npm, Vite, TypeScript and `@babylonjs/core` in the folder layout from the architecture document. Add nothing else without asking me.
4. Make `npm run dev` serve the existing prototype so I can open it in my browser, then show me how to run it.
5. Commit in small steps. Log any new choice in `docs/decisions/decision-log.md` as Recommended, not Approved, before code builds on it.

Rules: never invent canon, never name a real country or tie the language to a real one (D-003), keep likeness art out of the repo (D-053), and do not set up any deployment or GitHub Pages without asking me first (sharing is undecided, D-071). Stop after M0 and tell me what you verified and what you could not.
