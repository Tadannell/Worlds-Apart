# Hand-drawn character assets (D-060, D-061)

Status: D-060 (key characters use hand-drawn art) and D-062 (first-pass scope) D-063 (side views, no back views) D-065 (side view used in scenes when needed; battle rules) and D-066 (story-driven outfits, hobby ability poses, percent-based fleeing) are the owner's decisions. D-061 (the slot layout, sizes and pipeline below) is **Recommended by Claude, not approved**. Sizes and counts are proposals.

## Principle
Key story characters get hand-drawn art. The code-drawn rig (`src/ui/portrait/rig.ts`, D-057) is kept only for placeholders, the generic mannequin, tooling and as a stand-in until drawn art arrives. The emotion table and language gating (D-057, D-058) and the dialogue staging (D-059) still apply: drawn art is selected by the same emotion ids.

First pass (D-062): the two protagonists only, Extended tier, four outfits each (D-078: street, school_summer, school_winter, hobby_world). Other key characters are **UNCONFIRMED** (see `open-questions.md`); `data/assets/PLACEHOLDER-key-characters.json` keeps a template row so the pipeline can be tested.

## Three kinds of art per key character
| Kind | Used for | Format |
|---|---|---|
| Dialogue art (tier 3, D-055) | full-body alternating dialogue, bust crops | layered PNGs on one 1024x1536 canvas |
| Field sprite sheet (tier 2) | 2.5D world, lit sprites | pixel art sheet, 78x112 frames |
| Flat 2D battle sprites (tier 1) | battle views | 128x128 frames, 13 poses, 58 frames per outfit: **proposed in D-064; side-view camera, flee and entrance poses, and the outfit rule approved in D-065**, see `battle-sprite-poses.md` |
| Key-moment illustrations | story scenes | **in scope (D-062), not yet specified**: 1920x1080, count depends on the story |

## Dialogue art: layers and rules
Bottom to top: `body_<pose>` then `expr_<emotion>[_blink|_talk]` then `hairfront_<pose>`.
- One canvas size for every dialogue PNG: **1024x1536**, transparent, 32-bit PNG, sRGB. Feet baseline y=1500, centre x=512, face box (392, 100, 240, 330), a guide that fits both stand-in protagonists. No per-layer offsets.
- **Head locked**: head and face sit in the same place in every pose and overlay. Only the body and arms change between poses.
- `body_<pose>`: whole figure with **no** brows, eyes, mouth, blush or tears.
- `expr_<emotion>`: only the brows, eyes, mouth, blush, tears, sweat and small effects. 18 emotions, ids from `data/characters/PLACEHOLDER-emotions.js`.
- `hairfront_<pose>`: optional strands that must sit in front of the face overlay (fringe over the brows).
- Bust close-ups are cropped from the same art by the engine, so they cost no extra drawing.
- **Side view (D-063)**: one baked image per outfit, base pose only, face drawn in, no expression overlays, named `body_base_side`, drawn facing **right**. The stage mirrors it for a figure on the right and falls back to the front view until the art exists. Authors choose when a scene uses it (D-065): `view: 'side'` on a line, or `views: { idA: 'side', idB: 'side' }` to turn two figures to face each other. **No back view for dialogue** (D-063).

Tiers
- **Core** (required): 1 body per outfit (`base`) + 18 expressions. 19 images for one outfit.
- **Extended** (optional, adds polish): 3 poses per outfit, a front-hair layer per pose, and a `_blink` and a `_talk` version of every expression. Without them the engine skips blinking and uses a 2 px head bob while text types.
- Missing expression: the engine falls back along the table's fallback chain, then to neutral. Missing pose: falls back to `base`.

## Field sprite sheets
78x112 frames, directions down, up and side (left is the side view flipped by the engine), animations idle 4, walk 8, run 8 frames. That is 60 frames per outfit, laid out one row per direction and animation, 8 columns. Pixel art rules follow D-054 and D-056: nearest-neighbour, one light from the upper left, 1 px warm rim light, no pure black. Delivered as PNG plus a JSON frame list (Aseprite export works). The prototype already loads sheets of this shape through `window.__EW_SPRITES`.

## Outfits (D-066)
The game switches a character's outfit as the story moves through settings, seasons and so on. The four outfit ids are approved in D-078 (`street`, `school_summer`, `school_winter`, `hobby_world`); which setting or season selects each is not yet decided. `src/portrait/outfit.js` picks the outfit from story state using rules in data (`data/characters/PLACEHOLDER-outfit-schedule.json`, rules empty until you decide them). The chosen id selects the dialogue body layers, the field sheet and the battle sheet.
Cost per outfit, per protagonist: 7 dialogue images (3 bodies, 3 front-hair layers, 1 side view), 60 field frames, 58 battle frames. Expression overlays are shared by every outfit because the head is locked, so they do not multiply. Hobby ability battle sheets multiply further (see `battle-sprite-poses.md`).

## Stand-ins (D-062)
Until real art arrives, code-drawn **PLACEHOLDER** layers fill the same slots so layout, staging and the panel can be tested. The rig exports them in the art format (`EWPortrait.render(..., {layer: 'body'|'expr'|'hairfront'})`, head locked, 1024x1536) and the sprite engine supplies field sheets. They exist for both protagonists, both outfits, three poses and all expression variants. Not covered: side views and battle sheets (the rig is front only and has no battle poses). Idle rows repeat one static frame because the sprite engine has no idle cycle. Stand-ins are likeness-derived, so they stay private (D-053). They are never marked approved, and real art replaces them slot by slot.

## Where files live
- Public characters (original fiction): `assets/art/characters/<id>/...`
- Protagonists (likeness): **never in the repo** (D-053). They live in a private art root kept by the owner and are loaded through the same slots at run time.
- Paths: `dialogue/expr/<emotion>[_blink|_talk].png`, `dialogue/<outfit>/body_<pose>.png`, `dialogue/<outfit>/hairfront_<pose>.png`, `field/<outfit>/sheet.png` and `sheet.json`.
- `python3 tools/build-asset-manifest.py` generates `data/assets/PLACEHOLDER-asset-manifest.json`, a slot list with status per slot: empty, placeholder, received, reviewed, approved. Only the owner sets approved.

## Counts (from the generator)
| Character | Dialogue PNGs (all) | Required | Field sheets | Frames per sheet |
|---|---|---|---|---|
| Protagonist (man), 4 outfits, extended | 82 | 22 | 4 | 60 |
| Protagonist (woman), 4 outfits, extended | 82 | 22 | 4 | 60 |
| Template key character, 1 outfit, core | 19 | 19 | 1 | 60 |
Each protagonist also has 4 battle sheets of 58 frames (approved, D-064, D-078).
Counts only. No time or money estimate has been made.

## Suggested tools (Recommended, not decided)
- Portraits: any layered painting tool that exports PNG layers at 1024x1536 (Krita, Clip Studio, Procreate, Photoshop). Keep the layered source files.
- Pixel sheets: Aseprite or similar, exporting PNG plus JSON.
- Checking: the asset panel (private artifact) lets files be dropped into slots and previewed on the dialogue stage.

## Honest limits
- Layered overlays only work if every file is registered to the same canvas. This is easy for an artist working in layers. It is **hard for image generators**, which do not keep a head perfectly in place across dozens of images. Expect manual cleanup or a layered workflow.
- Front view only for dialogue art in the first version.
- Nothing here has been tested with real hand-drawn files yet, only with synthetic layers and the code-drawn stand-ins.
- Scope grew with D-062: battle sprites (list now proposed in D-064) and key-moment illustrations are in scope. Illustration count is unknown, so total art volume is still open.
