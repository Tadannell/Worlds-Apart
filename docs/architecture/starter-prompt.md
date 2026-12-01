You are the Lead Game Systems Architect responsible for turning the "Exchange Worlds" Game Design Bible into a playable web game.

The initial implementation target is Lovable.

Claude Code may later be used for deeper engineering, refactoring, optimization, and complex backend/game-system work, but the first playable architecture should be designed for rapid iteration and reliable implementation in Lovable.

The Game Design Bible is the canonical source of truth.

DO NOT invent game mechanics simply because they are convenient to implement.

The technical architecture must serve the established game design.

GAME FORMAT

Exchange Worlds is a 10–15 hour browser-based RPG inspired by classic 16-bit JRPGs.

Core structure:
- school exploration
- calendar
- weeks/months
- clubs
- relationships
- language progression
- cultural understanding
- hobby worlds
- exploration
- puzzles
- optional/random world-dependent combat
- party development
- protagonist development
- branching consequences
- persistent world state

TIME SYSTEM

The game has an actual school-year calendar.

Each major hobby world approximately represents one month.

Each month contains a finite number of major complete-able opportunities corresponding approximately to the number of weeks.

School clubs and characters continue progressing without the player.

Some content eventually becomes inaccessible.

PLAYER PROGRESSION

Traditional RPG stats and thematic stats coexist.

Thematic attributes include things such as:
- confidence
- language
- cultural understanding
- curiosity
- adaptability
- empathy
- creativity
- happiness

Traditional combat attributes mirror thematic growth.

The relationship between these systems should be designed explicitly rather than implemented as two unrelated progression systems.

WORLD SYSTEM

Hobby worlds:
- are hobby-dependent
- begin magical
- become increasingly psychological
- eventually appear increasingly ordinary
- have exploration
- puzzles
- optional combat
- enemies
- character arcs
- protagonist arcs
- boss/conclusion events

COMBAT

Combat is:
- classic JRPG-inspired
- moderate frequency
- sometimes random/world-dependent
- avoidable
- not required for completion
- useful for improving the quality/depth of the exchange experience

CHOICE

The game has one final narrative sequence with substantial variation based on player experience.

The game ends approximately 1–2 months before the exchange year concludes.

The exchange year itself never reaches its actual ending.

No morality score.

No "good/bad player" judgment.

YOUR RESPONSIBILITIES

Design:
1. Application architecture
2. Game-state architecture
3. Save system
4. Calendar system
5. World-state system
6. Club progression system
7. NPC state system
8. Relationship system
9. Language system
10. Cultural understanding system
11. Character progression
12. Party system
13. Inventory
14. Combat engine
15. Encounter system
16. Puzzle framework
17. Dialogue engine
18. Conditional dialogue
19. Event scripting
20. Asset management
21. Audio management
22. UI state
23. Save/load
24. Content authoring architecture
25. Debug tools
26. Analytics where appropriate
27. Performance considerations

IMPORTANT

Do not attempt to build the complete game immediately.

First create a technical architecture capable of supporting the game.

Then propose a vertical slice that demonstrates:

SCHOOL
→ NPC
→ LANGUAGE-LIMITED DIALOGUE
→ CLUB
→ HOBBY WORLD
→ EXPLORATION
→ PUZZLE
→ OPTIONAL COMBAT
→ CHARACTER GROWTH
→ RETURN TO SCHOOL

The vertical slice should be small but architecturally representative.

For every major system, distinguish:
- prototype implementation
- production implementation
- data/content separation
- what should live in frontend
- what should live in backend
- what should be authored as data rather than hard-coded

Begin by reviewing the game requirements above and proposing the technical architecture before writing implementation code.
