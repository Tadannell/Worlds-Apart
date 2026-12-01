# Open Questions

Anything listed here is **UNCONFIRMED**. Do not treat as canon, do not implement, do not assume an answer.
When answered: record in `decision-log.md`, amend the relevant document, then move the item to "Resolved" below.

## A. Round 7 — Language & Cultural Understanding (all answered — see Resolved)


## B. Gaps and tensions found in reconciliation (2026-12-01)

- **Q31–33 fragments:** recorded answers "C", "D", "Never" exist but the question text and choices are lost. Possible link: Q32 ("odds slim") ↔ Bible §10 poor exchange year. *Inference only — owner to confirm.* See D-FRAG-31..33.
- **Month map (D-045):** which of the ~10 months hold the 6 worlds, and what fills the other ~4 (festival, break, relationship, consequence months)? How are weeks/opportunities counted across breaks?
- **Non-combat boss routes (D-046):** what does a non-combat resolution look like per world? (Design per world; none specified.)
- **Protagonist:** name, gender, appearance not set. Character creator, or does "different protagonists" (§17) mean different growth only?
- **Stat pairings (§12):** illustrative only; exact mappings/formulas undesigned.
- **Gift context:** the game is being made for the owner's wife; this is not yet in either source doc. Owner to say whether it should shape tone/content and be recorded as canon.
- **⚠ Art direction (partly decided):** 2.5D pixel art is decided (D-047); the 16-bit idea is dropped. Still open: what "the visual mechanics of 2.5D in Final Fantasy resonance and Octopath Traveler" covers in practice (e.g. fixed tilted camera, lit 3D-style environments with pixel-art sprites, depth-of-field blur, bloom/lighting), which titles are the reference, sprite resolution and character proportions, portraits, palette, school vs hobby-world look (D-009), and anything to avoid. The proof of concept's flat top-down look is a stand-in and does not match.
- **⚠ 2.5D consequences (D-047):** (1) A lit, depth-aware 2.5D look needs 3D/WebGL rendering; the Canvas 2D proof of concept (P-008) cannot show it, so the engine/framework decision (still unmade) can no longer be deferred and needs owner approval. (2) The PoC's dialogue and language logic (D-035) is still valid; its visuals and engine are superseded. (3) Production cost rises (3D-style environments, lighting, sprite pipeline) against the 10–15 hour scope (D-001). (4) Browser and phone performance must be checked early. (5) The Visual Bible starter prompt still says 16-bit; it is historical.
- **Visual Bible:** started; direction is 2.5D pixel art (D-047); every other visual detail is undecided.
- **Content boundaries / audience rating:** "accessible to younger players" and "meaningful to adults" are stated; no explicit content limits recorded.

- **From the PoC:** (1) Dialogue authoring cost — each line needs per-word `lv` unlock levels and glyph strings (D-035); decide an authoring format/tooling before writing real dialogue. (2) Growth tuning values are placeholders; real language growth design (D-037) is open. (3) Pixel font, UI frame and palette belong to the Visual Bible. (4) Is a non-verbal route needed for *every* scene and puzzle (D-038)? Defines authoring requirements for each world.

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
- **Tooling roles / Repo vs Lovable layout** — Resolved 2026-12-01: build in Claude Code, not Lovable; separate dedicated repo (P-006, P-007). Engine/framework choice within Claude Code remains open.
