# Battle sprite pose list (D-064)

Status: the pose list is **Approved by the owner** (D-064, 2026-12-01). The owner has since approved points in D-065 and D-066. D-065: flee and entrance poses are wanted, battles use a side-view camera, and a battle uses the outfit worn when it starts. D-066: outfits change with the story, hobby abilities get their own poses, and fleeing is a percentage chance per attempt. Frame size, facing and frame counts are still proposals. Nothing here is canon.

## What is decided and what is not
Decided (Bible §7 and D-011, D-012, D-027, D-046): classic-to-moderate JRPG combat; encounters are avoidable; party members grow through combat; enemies can be creatures, hobby complications or symbolic fears; each world's culminating event has a combat route and a non-combat route; the finale is never combat.

**Not decided:** turn system, party size, who fights, weapons or equipment visuals, how abilities look, the flee percentages and modifiers (fleeing is a percentage chance per attempt, D-066), and how the non-combat boss route is shown. The list below only uses what a classic JRPG needs and marks the dependent poses.

## Format (tier 1, flat 2D pixel art, D-055)
- Frame 128x128, feet baseline y=120, centre x=64. One sheet per outfit, one row per pose, up to 8 columns. 13 rows x 128 px, so the sheet is **1024 x 1664 px**, 58 frames.
- Side-view camera (D-065): party on the right facing left toward the enemies. Drawn facing **left**; the engine mirrors it if the party stands on the other side.
- **Outfit rule (D-065):** the sheet used is the one for the outfit the character wears when the battle starts. Every outfit a character can wear in the game needs its own battle sheet.
- Pixel rules follow D-054 (nearest-neighbour, upper-left light, warm rim, no pure black). "Flat" here means no real-time lighting on the battle sprite, as in D-055.
- Default 10 frames per second; non-looping poses hold their last frame.

## Poses
| # | Pose | Frames | Loop | Notes |
|---|---|---|---|---|
| 1 | ready | 4 | yes | battle idle |
| 2 | advance | 4 | yes | step or run to a target; the return trip is the same frames reversed |
| 3 | attack | 6 | no | basic action; per-weapon variants UNCONFIRMED |
| 4 | skill | 6 | no | ability use, 3 wind-up plus 3 release; hobby-specific variants UNCONFIRMED |
| 5 | item | 4 | no | use an item |
| 6 | defend | 3 | no | brace; last frame held |
| 7 | hit | 2 | no | damage reaction |
| 8 | weak | 4 | yes | low-health idle |
| 9 | down | 5 | no | knocked out; last frame held |
| 10 | revive | 4 | no | getting back up |
| 11 | victory | 6 | last 2 | battle won |
| 12 | flee | 6 | yes | running away from a battle (wanted by the owner; the flee mechanic is UNCONFIRMED) |
| 13 | entrance | 4 | no | battle-start pose (wanted by the owner) |

## Not covered yet
- Non-combat boss route poses (D-046): how that route is presented is UNCONFIRMED. Candidates would be listening, offering or gesturing poses, but nothing is proposed until the route design exists.
- **Hobby ability poses (D-066):** every hobby ability needs its own poses. Hobbies are not all decided, so nothing is specified. Plan: one extra sheet per hobby and outfit (`skill_<hobby>.png`, 128x128 frames) so the main sheet never changes. Abilities per hobby and frames per ability are UNCONFIRMED. D-045 sets six worlds; the hobby count may differ.
- **Failed flee (proposal, not in the template):** because fleeing succeeds by chance, a failed attempt needs something to show. Options: reuse `advance` reversed then `ready` (no new art), or add a 3-frame `flee_fail` row. Owner to choose.
- Per-weapon variants.
- Enemy sprites (separate list; enemy art is not in this pass).

## Cost
58 frames per outfit. Outfits follow the story's settings and seasons (D-066), so the count is open. With the two stand-in outfits (street, school) it is 116 frames per protagonist (232 in all); every further outfit adds 58 per protagonist. Hobby ability sheets multiply as hobbies x abilities x frames x outfits. No time estimate.

## Questions for the owner
What are the outfits and which settings or seasons select them? Which hobbies exist and how many abilities does each need? What are the flee chances, and does a failed flee need its own pose?
