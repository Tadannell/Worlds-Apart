# Battle sprite pose list (D-064)

Status: **Proposed by Claude, not approved.** The owner asked for a pose list (2026-12-01). Frame size, facing and frame counts are proposals. Nothing here is canon.

## What is decided and what is not
Decided (Bible §7 and D-011, D-012, D-027, D-046): classic-to-moderate JRPG combat; encounters are avoidable; party members grow through combat; enemies can be creatures, hobby complications or symbolic fears; each world's culminating event has a combat route and a non-combat route; the finale is never combat.

**Not decided:** turn system, camera (side or front view), party size, who fights, weapons or equipment visuals, how abilities look, whether fleeing exists, and how the non-combat boss route is shown. The list below only uses what a classic JRPG needs and marks the dependent poses.

## Format (tier 1, flat 2D pixel art, D-055)
- Frame 128x128, feet baseline y=120, centre x=64. One sheet per outfit, one row per pose, up to 8 columns. 13 rows x 128 px, so the sheet is **1024 x 1664 px**, 58 frames.
- Drawn facing **left** (toward the enemies). The engine mirrors it if the party stands on the other side.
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
| 12 | flee | 6 | yes | only if escaping a battle is a mechanic (UNCONFIRMED) |
| 13 | entrance | 4 | no | optional battle-start pose |

Poses 12 and 13 are optional; without them a sheet has 48 frames over 11 rows.

## Not covered yet
- Non-combat boss route poses (D-046): how that route is presented is UNCONFIRMED. Candidates would be listening, offering or gesturing poses, but nothing is proposed until the route design exists.
- Per-weapon, per-ability and per-hobby variants.
- Enemy sprites (separate list; enemy art is not in this pass).

## Cost
58 frames per outfit. Protagonists have two outfits each, so 116 frames per protagonist (232 in all), unless battle sprites use one outfit. No time estimate. More party members multiply it.

## Questions for the owner
Are fleeing and battle-start poses wanted? Does the protagonist wear both outfits in battle? Is the camera side view? Which hobby abilities need their own skill poses?
