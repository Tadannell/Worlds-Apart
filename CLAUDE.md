# Exchange Worlds — Instructions for Claude / Claude Code

A compact (10–15 hour) browser-based 2.5D pixel-art RPG (D-047; not 16-bit), about a voluntary high-school exchange student. Made by the owner as a gift for his wife.

## Read first, in this order
1. `docs/00-index.md` — document map and authority order
2. `docs/design/game-design-bible.md` — **canonical** for narrative, themes, mechanics, tone, world structure, protagonist, player experience
3. `docs/decisions/decision-log.md` — what is Approved vs Hypothesis vs Proposed
4. `docs/decisions/open-questions.md` — everything UNCONFIRMED
5. The domain doc for the task (visual / world / characters / language / architecture)

## Rules
- The owner is the final authority. You may propose; you may not approve your own proposals.
- **Do not invent canon** (plot, lore, characters, factions, locations, mechanics, endings, world rules). Missing information is **UNCONFIRMED** — ask or log it in `open-questions.md`.
- The Game Design Bible outranks the Visual Bible, prototype convenience and code architecture. If something conflicts, say so explicitly before proceeding.
- **Every design choice gets a decision-log entry before code builds on it.** New files that encode a choice (data, assets, specs) must cite the decision ID (`D-###`).
- Do not mark a decision Approved yourself. Do not mark work "done" unless implemented *and* verified; use the status ladder in the decision log.
- Protect scope: 10–15 hours. Flag scope growth and its cost before adding anything.
- Do not place placeholder lore, dialogue, characters, or art in `data/` or `assets/` without labelling it `PLACEHOLDER` in the filename and file header.
- Never identify the protagonist's home country, the destination country, or tie the fictional language to a real language (D-003).
- The game is built in Claude Code, **not Lovable** (P-006). Ignore Lovable references in `docs/source/` and the `starter-prompt.md` files; they are historical.
- This repo is separate from every other project (P-007). Never mix in code or files from other repos.
- Engine: **Babylon.js (WebGL)**, chosen by the owner (P-010). Do not switch engines or add frameworks without owner approval.

## Workflow per feature
Design reference (Bible § + D-###) → acceptance criteria → implementation plan → change → tests/build → owner review → decision-log update.

## Keep the Bible artifact in sync
The visual "Exchange Worlds Bible" artifact is generated from these docs. After changing the decision log, open questions, Game Design Bible or `docs/00-index.md`, run `python3 tools/build-bible-data.py <output.json>` and republish the artifact's data file. The repo docs are the source of truth; the artifact is a view of them.

## Where things go
| Kind | Location |
|---|---|
| Original source material (never edit) | `docs/source/` |
| Authored game content as data (no hard-coding) | `data/<domain>/` |
| Art / audio / UI assets | `assets/` |
| Game code | `src/` (Babylon.js, P-010) |
| Tests | `tests/` |
| Tools / generators | `tools/` |
