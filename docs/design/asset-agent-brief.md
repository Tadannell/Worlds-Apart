# Brief for the art agent or artist (D-060, D-061)

You are producing hand-drawn art for **Exchange Worlds**, a browser 2.5D pixel-art RPG about a voluntary high-school exchange student. This is a gift from the owner to his wife. Read `docs/design/hand-drawn-asset-spec.md` first; it is the source for sizes, layers, names and counts. The owner is the final authority.

## Hard rules
1. **No canon.** Do not invent names, ages, backstories, factions, places or story. Anything missing is UNCONFIRMED: ask the owner.
2. **Never identify** the protagonist's home country, the destination country, or tie the fictional language to a real one (D-003). No flags, national dress, scripts or landmarks (D-052).
3. **Protagonist art is private** (D-053): never put it in the public repo or share it outside the owner's private store. Original fictional characters may go in `assets/art/characters/<id>/`.
4. Use reference images only as examples of style. Do **not** copy any existing game's sprites, characters or art.
5. Label anything provisional `PLACEHOLDER` in the filename. Do not mark anything approved; only the owner does.

## Style (from D-047, D-048, D-054, D-055, D-056)
Three tiers that must read as one character: flat 2D pixel sprite, lit 2.5D pixel sprite, full anime illustration. Anime-style faces with large glossy eyes. Pixel work: nearest-neighbour, light from the upper left, warm rim light, hue-shifted shadows, no pure black.

## First-pass scope (D-062)
Protagonists only (man and woman), Extended tier, four outfits each: street, school_summer, school_winter, hobby_world (D-078). Side-view dialogue art (no back view), flat 2D battle sprites (proposed list in `battle-sprite-poses.md`) and key-moment illustrations (list not yet defined) are also in scope. Code-drawn PLACEHOLDER stand-ins fill every dialogue slot except the side view; there are no battle stand-ins. Replace them slot by slot.

## Outfits and hobby abilities (D-066)
Outfits change with the story, so expect more than the two stand-in outfits; the owner will supply the list. Each outfit needs its own bodies, front hair, side view, field sheet and battle sheet. Expressions are shared. Hobby ability poses come later, one sheet per hobby and outfit, once hobbies are decided.

## Deliverables per character
1. **Dialogue art, Core**: `body_base` per outfit and `expr_<emotion>` for all 18 emotions, on one 1024x1536 transparent canvas, head locked, registered across files.
2. **Dialogue art, Extended** (requested for the protagonists): `body_pose_b`, `body_pose_c`, `hairfront_<pose>`, `_blink` and `_talk` for each expression, and `body_base_side` (one baked image facing right, face drawn in; no back view).
3. **Battle sheet** per outfit (when asked): 128x128 frames, 13 poses, drawn facing left, 1024 x 1664 PNG plus JSON; see `battle-sprite-poses.md`.
4. **Field sheet** per outfit: 78x112 frames, down/up/side, idle 4, walk 8, run 8, 8 columns, PNG plus JSON.
5. The layered source files.

## Emotion ids and what each should look like
neutral, content, curious, confused, surprised, nervous, excited, joy, embarrassed, worried, sad, tired, thoughtful, determined, frustrated, angry, moved, bittersweet. A reference sheet from the code-drawn rig is available from the owner (private). Each id keeps its meaning even if the drawing is quite different.

## Delivery check (before you hand over)
- Every file is on the 1024x1536 canvas; flicking between overlays does not move the head.
- Names match the manifest exactly (`data/assets/PLACEHOLDER-asset-manifest.json`).
- Drop the files into the asset panel and play the sample exchange: no jumps, no gaps, no face features baked into `body_*`.
- List anything missing or uncertain; do not fill gaps with invented content.

## Ask the owner before starting
Which characters are key; how many outfits each; what the character looks like (private references); whether side views are wanted; whether battle sprites are in scope.
