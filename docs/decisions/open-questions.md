# Open Questions

Anything listed here is **UNCONFIRMED**. Do not treat as canon, do not implement, do not assume an answer.
When answered: record in `decision-log.md`, amend the relevant document, then move the item to "Resolved" below.

## A. Round 7 — Language & Cultural Understanding (all answered — see Resolved)


## B. Gaps and tensions found in reconciliation (2026-12-01)

- **Q31–33 fragments:** recorded answers "C", "D", "Never" exist but the question text and choices are lost. Possible link: Q32 ("odds slim") ↔ Bible §10 poor exchange year. *Inference only — owner to confirm.* See D-FRAG-31..33.
- **Month map (D-045):** which of the ~10 months hold the 6 worlds, and what fills the other ~4 (festival, break, relationship, consequence months)? How are weeks/opportunities counted across breaks?
- **Non-combat boss routes (D-046):** what does a non-combat resolution look like per world? (Design per world; none specified.)
- **Protagonist:** name and exact appearance not set. Player chooses between a young man and a young woman (D-051); whether story or dialogue differs is open.
- **Stat pairings (§12):** illustrative only; exact mappings/formulas undesigned.
- **Gift context:** the game is being made for the owner's wife; this is not yet in either source doc. Owner to say whether it should shape tone/content and be recorded as canon.
- **⚠ Sprites from the wedding photos (D-049..D-053):** Decided: player chooses a young man or young woman (D-051); D-003/D-004 kept, so sprites are stylised with no national cues (D-052); likeness art stays out of the public repo (D-053). Still open: (1) **reference photos shared in chat** (2-3 clear full-length or three-quarter shots of each person; large Drive files are not readable by me); (2) whether the two protagonists differ only visually or also in story, dialogue and portraits (scope cost); (3) names, ages and outfit (school uniform?) for each; (4) ~~sprite resolution and proportions~~ now proposed in D-056; (5) **dialogue portraits (D-055):** which expressions, how many per character, final resolution, and whether the cost is accepted.
- **⚠ Art direction (mostly direction, few details):** 2.5D pixel art with tilted camera/diorama depth, dynamic lighting and bloom, tilt-shift depth of field and layered parallax is decided (D-047, D-048). Final Fantasy reference is named (D-050: Final Fantasy Resonance). Still open: sprite resolution and character proportions, portraits, palette, school vs hobby-world look (D-009), and anything to avoid. The proof of concept's flat top-down look is a stand-in and does not match.
- **⚠ 2.5D consequences (D-047, D-048, P-010):** (1) **Babylon.js is chosen (P-010), but this build workspace cannot install packages or reach CDNs, so I cannot run or verify a Babylon prototype here.** Options: allow package installs in network settings and start a new chat, or run Claude Code on the owner's computer. (2) The Canvas PoC's dialogue/language logic (D-035) stays valid; its visuals and engine are superseded. (3) Production cost rises (lit 3D-style environments, sprite pipeline) against the 10–15 hour scope. (4) Browser and phone performance of depth-of-field, bloom and lighting must be tested early. (5) The Visual Bible starter prompt still says 16-bit; it is historical. (6) **Interim Three.js prototype (P-011):** its rendering has not been seen by the builder; owner feedback on how it looks (camera angle, blur strength, lighting, sprite size) is needed, and screenshots of it would let me tune it.
- **Visual Bible:** started; direction is 2.5D pixel art (D-047); every other visual detail is undecided.
- **Content boundaries / audience rating:** "accessible to younger players" and "meaningful to adults" are stated; no explicit content limits recorded.

- **From the PoC:** (1) Dialogue authoring cost — each line needs per-word `lv` unlock levels and glyph strings (D-035); decide an authoring format/tooling before writing real dialogue. (2) Growth tuning values are placeholders; real language growth design (D-037) is open. (3) Pixel font, UI frame and palette belong to the Visual Bible. (4) Is a non-verbal route needed for *every* scene and puzzle (D-038)? Defines authoring requirements for each world.

- **⚠ Emotion construct and portraits (D-057..D-059, Recommended):** Owner to confirm or change the 18 emotions, the language level at which each becomes visible on the protagonist's face (D-058), and the portrait staging (D-059). Open: how many speaking NPCs are planned (each needs a face, hair and outfit definition); whether side and back views are wanted (first version is front view only); whether hand-painted portraits should replace the rig for key story characters; protagonist names, ages and outfits (still UNCONFIRMED).

- **⚠ Hand-drawn art (D-060..D-062):** Open: who produces the real art (an artist, or an outside image tool; this session cannot generate raster art) and how a consistent layered, head-locked set is guaranteed; whether the rest of the battle pose list (D-064) is right, and the combat design it depends on (turn system, party size, weapons,  non-combat boss route); the actual outfit list and which settings or seasons select each (the mechanism exists, D-066; each outfit adds 7 dialogue images, 60 field frames and 58 battle frames per protagonist); the hobby list and the abilities each needs, since each hobby ability needs its own battle poses (D-066); flee chance percentages and modifiers, and whether a failed flee needs its own pose (proposed, not in the template); the number and subjects of key-moment illustrations; when dialogue should switch to the side view (the stage supports it per line, but no scene uses it); which characters beyond the protagonists are key and how many outfits each; where the owner keeps the private art folder (D-053).

- **Engine build (D-067..D-070):** Tooling is approved (D-071). Owner to approve or change the rest of the architecture draft, and to decide how the finished game is shared (public Pages with placeholder art only, private file build, or other). Still open: party size, combat turn order rule, stat formulas and damage, save slot count and when saving is blocked, the dialogue authoring format, puzzle types, month map, UI frame/font/palette, audio. The World, Character, Dialogue & Language, Visual and Playtest bibles are empty or nearly empty.

## Resolved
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
- **Where the engine is built** → D-067 (owner's computer)
- **Combat turn system** → D-068 (classic turn-based)
- **Save model** → D-069 (save anywhere plus weekly autosave)
- **Tooling roles / Repo vs Lovable layout** — Resolved 2026-12-01: build in Claude Code, not Lovable; separate dedicated repo (P-006, P-007). Engine/framework choice within Claude Code remains open.
