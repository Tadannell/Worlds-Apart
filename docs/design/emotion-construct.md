# Emotion construct (D-057, D-058, D-059)

Status: **Recommended by Claude, not approved.** Nothing here is canon. It is an art and systems proposal for how every speaking character shows feeling. The game design bible still outranks it.

## What it is
- One shared table of **18 emotions** (`data/characters/PLACEHOLDER-emotions.js`). Each is a numeric pose for the portrait rig (brows, lids, eye direction, mouth, blush, tears, sweat, head tilt), plus an arm gesture and an emote-balloon id for the 2.5D world.
- A **character definition** supplies only its own face shape, eyes, hair layers, body build and outfits. It never redraws expressions, so a new character gets all 18 for free.
- A **renderer** (`src/ui/portrait/rig.ts`) draws a cel-shaded anime figure from those two inputs, full body or bust.
- A **stage** (`src/portrait/stage.js`) shows conversations with alternating full-body art.

## The three art tiers (D-055) and where this fits
| Tier | Where | Source |
|---|---|---|
| Flat 2D pixel sprite | field, battle | sprite engine (private for likeness) |
| Lit 2.5D sprite | world exploration | `src/render/` |
| Full anime illustration | dialogue, key moments | this rig |

## Felt versus shown (D-058)
D-006 says the protagonist's expression grows with language. So each emotion has `minShown`, a language level 0-4 (D-007). Below it the face shows `fallback` (a simpler emotion) and the real feeling appears in a dashed **inner voice** frame. NPCs always show everything.

| Level | Emotions the protagonist's face can show |
|---|---|
| 0 | neutral, content, curious, confused, surprised, nervous, excited, joy, embarrassed |
| 1 | + worried, sad, tired |
| 2 | + thoughtful, determined |
| 3 | + frustrated, angry, moved |
| 4 | + bittersweet |

The table is a starting point. The owner should change it freely.

## Parameter schema (`EWPortrait.DEFAULTS`)
Eyes: `lid`, `lower`, `slope`, `iris`, `pupil`, `gx`, `gy`, `shine`, `happy`. Brows: `browY`, `browTilt`, `browCurve`, `browR`. Mouth: `mW`, `mCorner`, `mOpen`, `mTeeth`, `mTongue`, `mWave`, `mOff`. Face: `blush`, `sweat`, `tear`, `gloom`. Body: `tilt`, `headY`, `lean`. Omitted keys stay neutral. Gestures: down, chest, clasp, behindHead, fist, fistDown, wave, mouth, chin, scratch, handsUp, arms.

## Adding a character (checklist)
1. Copy `data/characters/PLACEHOLDER-npc-mannequin.js`, rename it, and give it its own `id`.
2. Set `build`, `skin`, `face` (width, jaw, eye size and gap, nose, mouth), `eye` colours, `brow`, `lip`.
3. Draw hair as layers: `back`, `front` (with `cast: true` pieces for the forehead shadow), and `behindBody` / `overBody` for long hair. Points are `[x, y, corner?]` in the 640x960 design space.
4. Add one or more `outfits` (top kind crew / blazer / knit; bottom trousers / skirt; shoes).
5. Render the 18-emotion sheet and fix anything that hides the face (fringe covering brows, hair over eyes).
6. Label placeholder data `PLACEHOLDER` and cite the decision ID. Likeness of real people stays out of the public repo (D-053).

## Staging (D-059)
Speaker slides inward and stays bright; listener dims. Breathing, blinking, mouth movement while text types, a 0.28 s emotion transition, optional bust close-up. Line fields a dialogue node needs: `speaker`, `emo` (the felt emotion id), `text`.

## Cost and limits
- Expressions are free per character. A new speaking character costs one definition (face, hair, outfit) and a review of its sheet.
- Hair silhouettes and face design are still hand-made. The rig does not invent a character.
- Front view only. No side or back view, no three-quarter view. Limbs are simple; hands are fists or flat shapes.
- Gesture changes switch at the midpoint of a transition rather than blending.
- Verified only in headless Chromium (canvas 2D). Not tested on real devices or inside the WebGL prototype.
- Likely questions for the owner: how many speaking characters, whether side views are wanted, whether key characters get hand-painted portraits instead.
