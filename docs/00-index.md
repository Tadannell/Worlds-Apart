# Document Index & Authority Order

When two documents disagree, the higher one wins. Flag the conflict; never silently resolve it.

1. `design/game-design-bible.md` — canonical (narrative, themes, mechanics, tone, world structure, protagonist, player experience)
2. `decisions/decision-log.md` — what is Approved / Hypothesis / Proposed
3. Domain documents (elaborate on the Bible, must not contradict it):
   - `visual/visual-bible.md` (02)
   - `world/world-bible.md` (03)
   - `characters/character-bible.md` (04)
   - `language/dialogue-language-bible.md` (05)
   - `architecture/technical-architecture.md` (06)
   - `playtest/playtest-plan.md` (07)
4. `decisions/open-questions.md` — everything UNCONFIRMED
5. `source/` — original material, kept verbatim, never edited

## Traceability
Content in `data/` and `assets/` should cite the decision IDs (`D-###`) it implements.
Each domain folder holds its `starter-prompt.md` (verbatim from the export) so the scope of that workstream is recorded.

## Status of each document
| Document | Status |
|---|---|
| Game Design Bible | Rounds 1–7, calendar, world count and boss routes established; open items remain |
| Visual Bible | Started — direction set: 2.5D pixel art (D-047); art pipeline details live in `design/emotion-construct.md`, `design/hand-drawn-asset-spec.md`, `design/battle-sprite-poses.md` |
| World Bible | Started — only the six world names and layout are recorded (D-076); everything else UNCONFIRMED |
| Character Bible | Started — only the six host roles (D-081) and all six as companions (D-082) are recorded; everything else UNCONFIRMED |
| Dialogue & Language Bible | Not started |
| Technical Architecture | Approved (D-070, D-071); M0 scaffold, M1 core and M2 walk built in the cloud session (D-086..D-088, Proposed); local build handoff kept (D-067) |
| Playtest Plan | Not started |
