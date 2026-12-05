# Open Questions

Anything listed here is **UNCONFIRMED**. Do not treat as canon, do not implement, do not assume an answer.
When answered: record in `decision-log.md`, amend the relevant document, then move the item to "Resolved" below.

## A. Round 7 — Language & Cultural Understanding (all answered — see Resolved)


## B. Gaps and tensions found in reconciliation (2026-12-01)

- **Q31–33 fragments:** recorded answers "C", "D", "Never" exist but the question text and choices are lost. Possible link: Q32 ("odds slim") ↔ Bible §10 poor exchange year. *Inference only — owner to confirm.* See D-FRAG-31..33.
- **Month map (D-045, D-076):** layout chosen. First block chosen (Language and Culture Exchange, Cooking, D-080); Music, Athletics, Art and Drama fill months 5–8. Still open: what fills the festival and relationship months, and how weeks/opportunities are counted across breaks. The block reading and D-077 are confirmed.
- **Non-combat boss routes (D-046, D-079):** form chosen (a puzzle combining language and hobby clues). Still open: the puzzle for each world and the puzzle types.
- **Protagonist:** name and exact appearance not set. Player chooses between a young man and a young woman (D-051); they differ only in looks (D-097).
- **Stat pairings (§12):** illustrative only; exact mappings/formulas undesigned.
- **Gift context:** the game is being made for the owner's wife; this is not yet in either source doc. Owner to say whether it should shape tone/content and be recorded as canon.
- **⚠ Sprites from the wedding photos (D-049..D-053):** Decided: player chooses a young man or young woman (D-051); D-003/D-004 kept, so sprites are stylised with no national cues (D-052); likeness art stays out of the public repo (D-053). Still open: (1) **reference photos shared in chat** (2-3 clear full-length or three-quarter shots of each person; large Drive files are not readable by me); (2) whether the two protagonists differ only visually or also in story, dialogue and portraits (scope cost); (3) names, ages and outfit (school uniform?) for each; (4) ~~sprite resolution and proportions~~ now proposed in D-056; (5) **dialogue portraits (D-055):** which expressions, how many per character, final resolution, and whether the cost is accepted.
- **⚠ Art direction (mostly direction, few details):** 2.5D pixel art with tilted camera/diorama depth, dynamic lighting and bloom, tilt-shift depth of field and layered parallax is decided (D-047, D-048). Final Fantasy reference is named (D-050: Final Fantasy Resonance). Still open: sprite resolution and character proportions, portraits, palette, school vs hobby-world look (D-009), and anything to avoid. The proof of concept's flat top-down look is a stand-in and does not match.
- **⚠ 2.5D consequences (D-047, D-048, P-010):** (1) ~~Babylon.js could not be installed here~~ npm now works in the cloud session; the Babylon.js build runs and is checked in headless Chromium with software WebGL (D-086..D-088). Still unverified: a real GPU, real phones, frame rate. (2) The Canvas PoC's dialogue/language logic (D-035) stays valid; its visuals and engine are superseded. (3) Production cost rises (lit 3D-style environments, sprite pipeline) against the 10–15 hour scope. (4) Browser and phone performance of depth-of-field, bloom and lighting must be tested early. (5) The Visual Bible starter prompt still says 16-bit; it is historical. (6) **Interim Three.js prototype (P-011):** its rendering has not been seen by the builder; owner feedback on how it looks (camera angle, blur strength, lighting, sprite size) is needed, and screenshots of it would let me tune it.
- **Babylon M2 feel (D-088):** owner feedback needed on the Babylon walk prototype: camera distance and angle, blur strength, lighting, walk and run speed, sprite size and lean (0.35 avoids heads entering the back wall; more lean looks less sheared at the screen edges). Also: should the public play-test site (D-085) switch from the static prototypes to the Vite build of the Babylon game?
- **Dialogue slice (D-089):** owner to confirm the first slice. The dialogue box stays at the bottom (D-090). Owner to confirm that "no portrait mode" means no layout for upright phone screens (D-090). The growth amounts (talking 0.4, accepting 0.3) are still placeholders (D-037).
- **Visual Bible:** started; direction is 2.5D pixel art (D-047); every other visual detail is undecided.
- **Content boundaries / audience rating:** "accessible to younger players" and "meaningful to adults" are stated; no explicit content limits recorded.

- **From the PoC:** (1) Dialogue authoring cost — each line needs per-word `lv` unlock levels and glyph strings (D-035); decide an authoring format/tooling before writing real dialogue. (2) Growth tuning values are placeholders; real language growth design (D-037) is open. (3) Pixel font, UI frame and palette belong to the Visual Bible. (4) Is a non-verbal route needed for *every* scene and puzzle (D-038)? Defines authoring requirements for each world.

- **⚠ Emotion construct and portraits (D-057..D-059, Approved 2026-12-01):** Emotion list, language levels and staging are approved. Still open: how many speaking NPCs are planned (each needs a face, hair and outfit definition); whether side and back views are wanted (first version is front view only); whether hand-painted portraits should replace the rig for key story characters; protagonist names, ages and outfits (still UNCONFIRMED).

- **⚠ Hand-drawn art (D-060..D-062):** Open: how a consistent layered, head-locked set is guaranteed from an outside image tool (D-074 chose that route); the combat design the approved pose list (D-064) depends on (turn system, party size, weapons,  non-combat boss route); the week the season turns for the school uniforms (rules written, D-080); the abilities each of the six hobbies needs, and the skill-sheet frame count (D-066, D-078); the subjects of key-moment illustrations (none budgeted, D-074); when dialogue should switch to the side view (the stage supports it per line, but no scene uses it); which characters beyond the protagonists are key and how many outfits each.

- **Engine build (D-067..D-070):** The architecture (D-070) and tooling (D-071) are approved. Still to decide: how the finished game is shared (play-testing is decided, D-085; whether to make the repo public, buy private Pages, or use a separate public repo for the built site is the owner's call). Resolved 2026-12-01 (D-072..D-075): party size, turn order, flee chances, failed flee, stats, save slots, dialogue format, audio, UI. Still open: puzzle types, names, looks and history for the hosts, when each companion joins, how the party swap works, the week the season turns, and the abilities for each hobby. The World, Character, Dialogue & Language, Visual and Playtest bibles are empty or nearly empty.

- **Battle rewards (D-097, D-098):** shape chosen (full HP refill after each battle; money buys healing items at one shop; simple levels with a low cap; only the active party earns XP). Still open: the item list and healing amounts, prices, money per win, the XP curve and exact cap, per-level stat gains, where the shop is, how this meets the hidden attributes (D-096), and companion XP once companions exist.
- **Major opportunities (D-097):** a completed hobby-world activity advances the week. Open: what the activity is in each world, and what fills the festival and relationship months.
- **Non-verbal route (D-097):** every puzzle and scene must work at language stage 0. Open: how this applies to the combat route and to the winter finale.

## Resolved
- **Protagonist story difference** → D-097 (looks only)
- **What counts as a major opportunity** → D-097 (a completed hobby-world activity; activities themselves open)
- **Stage 0 solvability of puzzles** → D-097 (always)
- **Number of hobby worlds** → D-045 (6)
- **Bosses / finale and combat** → D-046 (two routes; finale never combat)
- **Calendar vs unidentified setting** → D-043 (structure only, nothing named)
- **Exchange start / finale timing** → D-044 (April arrival, Jan–Feb finale)
- **Q41** Staying limited is a legitimate playthrough → D-038
- **Q42** Cultural understanding hidden → D-039
- **Q43** Misunderstandings mutual and warm → D-040
- **Q44** Teach from home at a few key moments → D-041
- **Q37** Light designed vocabulary → D-034
- **Q38** Display changes with proficiency → D-035
- **Q39** Language progress permanent → D-036
- **Q40** All sources, different benefits → D-037
- **Party size, turn order, flee, stats** → D-072
- **Save slots, dialogue format** → D-073
- **Art maker, art folder, CG count** → D-074
- **Audio, UI style** → D-075
- **Where the engine is built** → D-067 (owner's computer)
- **Combat turn system** → D-068 (classic turn-based)
- **Save model** → D-069 (save anywhere plus weekly autosave)
- **Tooling roles / Repo vs Lovable layout** — Resolved 2026-12-01: build in Claude Code, not Lovable; separate dedicated repo (P-006, P-007). Engine/framework choice within Claude Code remains open.
