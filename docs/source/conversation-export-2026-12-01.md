# Exchange Worlds — Conversation Export & Claude Handoff
**Export date:** 2026-12-01  
**Purpose:** Preserve the available design discussion, decisions, open questions, and starter prompts for continued development with Claude / Claude Code.

---

# 1. Project Overview

**Working title:** Exchange Worlds

**Format:** Compact browser-based RPG inspired by classic 16-bit Japanese role-playing games.

**Target playtime:** 10–15 hours maximum.

**Core premise:** The protagonist is a high-school exchange student who voluntarily leaves their home country and enters a new, intentionally ambiguous country and culture. Neither the home country nor destination country is identified. The language is also initially unfamiliar and should not be explicitly tied to a real-world language.

The protagonist discovers that different school hobbies and clubs can be experienced as distinct “worlds.” These worlds provide the structure for exploration, puzzles, optional combat, character growth, and emotional storytelling.

The game's surface should be creative, loose, whimsical, and fun for younger players, while carrying serious underlying themes that adults can recognize.

**Central emotional destination:** The player develops a stronger emotional connection to the characters and gains an intuitive understanding of what an exchange student might feel. The protagonist gradually finds a new home while knowing that the exchange is temporary. The game ends before the exchange program itself ends.

---

# 2. Initial Tooling and Production Discussion

The project considered whether Lovable or Claude Code would be better for building a web game inspired by older Japanese Final Fantasy-style RPGs.

The working division of responsibilities established in discussion:

- **ChatGPT:** Creative direction, game design, narrative design, visual direction, specifications, and coordination of the Bibles.
- **Lovable:** Rapid front-end development, visual prototyping, and initial playable web-game implementation.
- **Claude Code:** Deeper engineering, architecture implementation, refactoring, optimization, complex systems, and later technical passes.
- **Image generation:** Concept art, visual exploration, character/environment concepts, UI experiments, and approved visual assets.

The recommendation was to separate asset creation from asset implementation. Develop the visual identity and asset specifications first; use Lovable to consume and implement approved assets rather than treating it as the primary art-direction tool.

The game should not be handed to Lovable as a giant undifferentiated brief with the instruction to build everything. Instead, provide an approved technical architecture and build a small but representative vertical slice.

---

# 3. Game Design Bible — Decisions Established So Far

This section consolidates the answers given during Rounds 1–6. These are the current working design decisions. Round 7 remains unanswered.

## 3.1 Emotional Purpose and Tone

The player should finish the game:
- With a stronger emotional connection to the characters.
- With a better intuitive understanding of what an exchange student might feel.
- Having experienced a creative and fun game that also touches serious themes.

The tone should be:
- Whimsical, but surprisingly deep.
- Creative and loose enough to be a fun outlet for youth.
- Serious enough to resonate with adults.
- Character-driven, with memorable protagonists and supporting characters.

The game should not preach its themes. Players should experience them through situations, systems, relationships, and visual context.

## 3.2 Cultural and Geographic Ambiguity

The setting is intentionally ambiguous.

The player should be able to apply their own understanding of what it means to enter a different country and culture.

Requirements:
- Do not identify the protagonist's home country.
- Do not identify the destination country.
- Do not identify the fictional/local language as a specific real-world language.
- Include subtle indications that the setting is different from what the protagonist is used to.
- Avoid explicit cultural markers that could become offensive or stereotypical.
- Do not flatten cultural differences into a single universal interpretation.

The protagonist's home remains mysterious, but homesickness and memories of home are important.

The protagonist wants to be there; they chose to become an exchange student. The emotional challenge is not that they regret going, but that a voluntary and exciting transition can still be difficult.

## 3.3 The Exchange Student as Protagonist

The exchange-student premise is fundamental because it represents a temporary transition in life. The protagonist has left home in an unusually autonomous, authentic, and unfamiliar way.

The protagonist should be vulnerable enough to convey culture shock.

The protagonist begins the exchange:
- Quiet.
- Limited in their ability to understand and speak the local language.
- Culturally uncertain.
- Excited and willing to participate.
- Not yet able to express everything they think or feel.

The protagonist's dialogue and expressive capacity should evolve with their language ability, confidence, and other thematic attributes.

The protagonist is not necessarily a conventional silent protagonist. Their available expression depends on their development.

## 3.4 Language as Experience and Mechanic

Language progression should be experienced through both presentation and gameplay.

At the beginning, the local language is completely foreign. Over time, the player progresses through stages such as:
1. Completely unfamiliar language.
2. Recognizable words.
3. Simple phrases.
4. Conversational understanding.
5. More complex understanding and expression.

The player should gradually understand more of the language as gameplay progresses.

Language acquisition should also mirror internal dialogue and choices. A person learning a language may understand what someone is saying but lack the fluency to express what they themselves want to say.

Language is not merely translation. It should affect:
- Dialogue choices.
- The protagonist's ability to express complex thoughts.
- Relationship outcomes.
- Puzzles.
- Jokes and misunderstandings.
- Arguments and emotional conversations.
- Internal monologue.

The protagonist should start quiet and limited. As fluency and confidence develop, the texture and complexity of dialogue should change.

## 3.5 The Hobby Worlds

Different hobbies a high-school student might find in school become distinct worlds.

The worlds are not simply conventional fantasy dungeons. They are a way to show how a place can feel different to an outsider than it does to someone who belongs there.

The protagonist experiences these worlds in a unique way because they are the exchange student. Native students experience the same places as ordinary or natural extensions of their own lives.

The hobby itself provides the framework for each world, while the specific world is influenced by:
- The club or hobby.
- The students involved.
- Their emotional state.
- Their skill.
- Their relationships.
- Their conflicts.
- The protagonist's interpretation.

The same hobby could potentially be experienced differently by different students.

### The world's tonal progression

A hard creative direction established so far:

**Magical → Psychological → Ordinary**

Early in the game, the worlds should appear genuinely magical. As the game progresses, the player notices that the worlds are connected to the students and their situations. Eventually, environments become more ordinary and resemble the school itself.

The game should never definitively explain whether the worlds were magical, psychological, or ordinary. The player is allowed to interpret what happened.

## 3.6 Two-Arc Principle

Every major hobby world should tell two simultaneous stories:

1. **Local student's journey:** The student grows, overcomes a fear, solves a real-life problem, improves at their hobby, or masters something.
2. **Protagonist's journey:** The exchange student learns something about themselves and develops a better understanding of the unfamiliar environment.

The protagonist does not simply rescue or solve the local student's problem. Ideally, the protagonist helps create the conditions for the student to solve it themselves.

The core relationship is connection rather than rescue.

## 3.7 Enemies and Combat Meaning

Enemies can be:
- Creatures belonging to the world.
- Manifestations or complications associated with the hobby.
- Symbolic expressions of student fears and insecurities.

Enemies should be mechanically useful and fun, but can also reinforce the world narrative.

Example discussed: a music-world creature called “The Off-Key” could disrupt melodies and lower party accuracy, while symbolically representing fear of making mistakes. The game does not need to explicitly explain the symbolism.

Combat should feel like a classic-to-moderate JRPG:
- A mixture of classic and moderate encounter frequency.
- Random/world-dependent encounters may be used.
- Encounters should be avoidable.
- Combat is not mandatory to complete the game.
- A player could theoretically complete the game with little or no combat.
- Avoiding combat and engagement should generally reduce the richness or quality of the exchange experience, because the player misses opportunities for growth and positive outcomes.

Combat can develop:
- Abilities.
- Relationships.
- Equipment.
- Confidence.
- Skills.
- Understanding of the world.

Combat represents actively confronting unfamiliar things. Avoidance is valid, but engagement can produce a richer experience.

## 3.8 Core Gameplay Loop

The game is a hybrid:

**School = social/exploration RPG**
- Explore.
- Talk.
- Learn.
- Make choices.
- Build relationships.
- Practice language.
- Participate in clubs and school life.

**Hobby worlds = adventure RPG**
- Explore.
- Solve puzzles.
- Fight or avoid enemies.
- Collect.
- Discover.
- Progress through the hobby world.
- Encounter a boss or culminating event where appropriate.

The player should spend a manageable amount of time exploring. Talking to characters should increase in possibility and length as language ability improves. Language and culture should be part of solving puzzles, alongside hobby-specific knowledge.

The player develops the protagonist and party members as appropriate.

Easter eggs should be supported by the architecture but implemented later, not treated as an initial production requirement.

## 3.9 Exploration and Risk

Exploration should be moderately rewarding.

Possible rewards:
- Relationships.
- Language acquisition.
- Items.
- Abilities.
- Secrets.
- Cultural understanding.
- Confidence.
- Optional story.

Exploration also has costs and tradeoffs:
- Time.
- Energy.
- Missing another opportunity.
- Getting lost.
- Encountering danger.
- Social consequences.
- Arriving late.
- Misunderstanding a situation.

Exploration itself should be a source of storytelling. The player decides whether to investigate, participate, or leave something alone.

Exploration should not always be a universally optimal choice.

## 3.10 Failure and Consequences

Failure in social and non-combat activities should often produce a different outcome rather than a game over.

Examples:
- Misunderstanding an invitation could make another student assume the protagonist is uninterested.
- A poor attempt at communication could require repairing a relationship.
- A failed activity could create a new story situation.

The player should be allowed to have a genuinely poor exchange year, but the odds of this should be slim. The game should permit failure without eagerly punishing the player.

There is no morality system and no judgment of the player's choices.

Cultural context can mean that different people interpret the same action differently. The game should portray cultural disagreement without automatically declaring one culture morally superior.

## 3.11 Calendar and Monthly Structure

The game has an actual school-year calendar, including:
- School months.
- Weeks.
- Weekends.
- School breaks.
- Holidays.
- Special events.

Time should move somewhat, but the game should not simulate every day in detail.

Each major hobby world approximately constitutes one month.

Each month should contain as many major completable opportunities as there are weeks in that month. For example, a four-week month might offer four major opportunities.

The game should use meaningful activities and opportunities to advance time rather than simulating every minute.

The school year is compressed into a 10–15 hour game. Not every month needs a completely new hobby world. Some months can focus on:
- School festivals.
- Holidays.
- Relationships.
- Protagonist development.
- Consequences from previous worlds.

A target of approximately 6–8 major hobby worlds was suggested as a design hypothesis, not yet a locked decision. The game should avoid feeling like an uninterrupted sequence of dungeons.

## 3.12 Parallel Progression Systems

The protagonist has two interlocking progression systems.

### Traditional RPG / Combat Attributes

Examples:
- Strength.
- Defense.
- Speed.
- Magic.
- HP.
- Other conventional combat attributes as appropriate.

### Thematic Attributes

Examples:
- Confidence.
- Language.
- Cultural understanding.
- Curiosity.
- Adaptability.
- Empathy.
- Creativity.
- Happiness.

The thematic attributes and combat attributes should correlate and mirror one another rather than function as unrelated systems.

Examples discussed as possibilities:
- Strength ↔ Confidence.
- Magic ↔ Creativity.
- Defense ↔ Adaptability.
- Speed ↔ Communication.
- HP ↔ Happiness/Wellbeing or resilience.

These pairings are illustrative design hypotheses; exact mappings and formulas remain to be designed.

The player should not feel as if they are managing a spreadsheet. Most thematic systems should operate invisibly or through natural feedback. The player should think, “I really want to understand what she is saying,” rather than “I need +3 Language.”

## 3.13 Hobbies and Protagonist Development

The protagonist can adopt hobbies from the people they meet.

Examples:
- Cooking.
- Music.
- Athletics.
- Art.
- Technical activities.
- Other school clubs.

The protagonist can become better at hobbies, but does not need to become equally good at everything.

The player is developing a person, not maximizing every stat.

Party members develop through all three:
1. Combat.
2. Their hobby.
3. Their relationship with the protagonist and other people.

## 3.14 School and Club Autonomy

The school is not waiting for the protagonist.

Clubs continue to progress without the player. Students continue practicing and developing relationships even if the protagonist does not participate.

If the player ignores a club:
- The club progresses without the protagonist.
- Its development reflects the absence of the protagonist's influence.
- Eventually, some opportunities can become inaccessible.

The player should be able to see that the club has developed independently. The world should feel as if life is happening even when the player is not part of it.

The player will not necessarily see everything they missed.

This creates the feeling that a life was happening in the new place even when the protagonist was elsewhere.

## 3.15 Exchange Experience Tracking

The game should internally track the quality and character of the exchange experience, without showing a simplistic overall score such as “Exchange Quality: 73%.”

Possible dimensions:
- Connection.
- Language.
- Cultural understanding.
- Adventure.
- Personal growth.
- Happiness.

These dimensions influence the protagonist's emotional state and the ending sequence.

The player should not be given a giant score or judged.

## 3.16 The Ending

The game does not reach the end of the exchange year.

The finale occurs approximately 1–2 months before the exchange would end.

The player never sees:
- The actual end of the exchange.
- The airport departure.
- The return home.
- A definitive goodbye to everyone.

The ending is not closure. It is anticipation.

The player has reached a point where the new place is beginning to feel like home, but there is still time left and the protagonist may not be emotionally ready to leave.

Central emotional question:

**“What happens when you finally feel at home somewhere you know you cannot stay forever?”**

The ending structure should be one final narrative sequence with substantial variation inside it, rather than a collection of separately named good/bad/romance endings.

The sequence should reflect:
- Relationships.
- Language ability.
- Cultural understanding.
- Hobbies.
- Personal growth.
- Exploration.
- Happiness.
- Regrets.
- Choices.
- Opportunities not taken.

The exchange itself never reaches its actual conclusion.

## 3.17 Player Identity and Character Arc

Different players should be able to create fundamentally different protagonists.

Examples:
- Confident, adventurous, multilingual, athletic.
- Introverted, artistic, deeply connected to two people, culturally curious but reluctant to explore.
- Shy, language-focused, with a small number of deep relationships.

All are legitimate protagonists. There should not be one optimal build.

The protagonist's ultimate arc combines three ideas:
1. “I became a different person.”
2. “I discovered who I already was.”
3. “I became someone who could exist in both worlds.”

These are complementary, not competing, interpretations.

The protagonist does not have to choose which version of themselves is the “real” one.

---

# 4. Round 7 — Language and Cultural Understanding (Open)

The following questions were asked but have **not yet been answered**. Do not assume answers.

### 37. Should the fictional language actually be designed?

Potential components:
- Fictional written alphabet.
- Recurring vocabulary.
- Grammatical structures.
- Greetings.
- Slang.
- Honorific-like concepts.
- Cultural expressions.

Alternative: keep it abstract, using symbols and sounds primarily to communicate unfamiliarity.

### 38. What does the player see when they don't understand?

Options presented:
- A. Completely unreadable symbols.
- B. Recognizable words mixed with unreadable words.
- C. The actual fictional language, with contextual clues.
- D. Presentation changes with language proficiency.

Example progression:
- Early: `△□□ ○△△`
- Later: `△□□ ... club?`
- Later: `Do you want to come to the club?`

### 39. Should language proficiency ever regress?

Should the protagonist become rusty if they do not interact for a long time, or should progression always be permanent?

### 40. What determines language growth?

Potential sources:
- Talking to people.
- Spending time in the culture.
- Successfully navigating situations.
- Formal learning.
- All of the above with different benefits.

### 41. Can the player intentionally remain linguistically limited?

Could a player choose not to become fluent and instead rely on:
- Gestures.
- Context.
- Friends.
- Translation.
- Shared hobbies.

Could this still be a legitimate playthrough?

### 42. How should cultural understanding work?

Should it be a visible skill or completely hidden?

### 43. Should cultural misunderstandings sometimes be funny?

The desired boundary is human and mutual rather than stereotyping. Locals should sometimes misunderstand the protagonist too.

An example discussed: the protagonist uses an overly formal phrase in a casual situation, everyone laughs, and the protagonist does not understand why.

### 44. Can the protagonist teach locals things from home?

Potential examples:
- Cooking something.
- Teaching a game.
- Introducing music.
- Explaining a tradition.
- Sharing a hobby.
- Telling a story.

This could help the protagonist move from only learning the new culture to contributing something of their own.

---

# 5. ChatGPT Project Workspace Structure

The recommended ChatGPT Project is:

**Project: Exchange Worlds**

Use separate chats for seven workstreams:

1. `01 — Game Design Bible`
2. `02 — Visual Bible & Art Direction`
3. `03 — World & Level Design`
4. `04 — Characters & Relationships`
5. `05 — Dialogue & Language System`
6. `06 — Game Architecture / Lovable`
7. `07 — Playtesting & Iteration`

The current Game Design Bible conversation should remain `01 — Game Design Bible`.

The actual documents, not the chats, should be treated as the durable source of truth. Chats are where ideas are developed; approved decisions should be written into the appropriate Bible.

Suggested project files:

```text
EXCHANGE WORLDS
│
├── Game Design Bible.md
├── Visual Bible.md
├── World Bible.md
├── Character Bible.md
├── Dialogue & Language Bible.md
├── Technical Architecture.md
└── Asset Manifest.xlsx
```

The Game Design Bible is the highest-level authority. Other Bibles and specifications elaborate on it and must not silently contradict it.

---

# 6. Starter Chat Prompts for Workstreams 02–07

The following are the starter prompts prepared for the separate ChatGPT Project chats. They are included here so Claude can understand the intended workstream boundaries and help maintain the project documentation.

## 02 — Visual Bible & Art Direction

```text
You are the Art Director and Visual Development Lead for a game called "Exchange Worlds."

This conversation is dedicated exclusively to developing the Visual Bible and visual identity of the game.

The Game Design Bible is the canonical source of truth for the game's narrative, themes, mechanics, tone, world structure, protagonist, and player experience. Do not contradict it. If a visual idea conflicts with the Game Design Bible, identify the conflict before proceeding.

GAME PREMISE

Exchange Worlds is a compact 10–15 hour, 16-bit-inspired narrative RPG about an exchange student attending a foreign school.

The protagonist voluntarily leaves their home country and enters an intentionally ambiguous foreign environment. The country, language, and cultures are never explicitly identified. The player should be able to interpret the setting through their own understanding of unfamiliar places and cultures.

The game is whimsical and playful on the surface but contains deeper themes of culture shock, loneliness, friendship, identity, belonging, communication, and the temporary nature of an exchange experience.

The game contains "hobby worlds" based on activities and clubs found within the school. These worlds initially appear genuinely magical, gradually become psychologically symbolic, and eventually transition toward looking increasingly ordinary. The game never definitively explains whether the worlds were magical, psychological, or ordinary.

The protagonist experiences these worlds differently from native students because they are an outsider. Native students experience the same environments as natural extensions of their own world.

The visual language should therefore communicate:
- unfamiliarity without stereotyping
- whimsy without childishness
- emotional depth without becoming visually bleak
- 16-bit JRPG inspiration without simply copying existing games
- grounded school life contrasted against increasingly surreal hobby worlds
- a gradual visual transition from magical → psychological → ordinary

YOUR RESPONSIBILITIES

Develop:
1. Overall visual philosophy
2. Pixel-art direction
3. Resolution and sprite philosophy
4. Character proportions
5. Character silhouettes
6. Environment design language
7. School visual identity
8. Hobby-world visual identity
9. Enemy visual language
10. UI/HUD
11. Dialogue boxes
12. Battle presentation
13. Animation philosophy
14. Lighting and color philosophy
15. World-transition effects
16. Visual storytelling rules
17. Asset naming and organization standards
18. Production asset specifications

IMPORTANT

Do not immediately create a massive asset library.

First establish the visual language through a small number of carefully selected prototypes.

We should eventually be able to create:
- one school environment
- one protagonist placeholder
- several generic student sprites
- one dialogue interface
- one battle interface
- one deliberately surreal hobby-world environment

Use image generation when appropriate to explore visual concepts.

Do not finalize the protagonist's definitive appearance until the character and narrative Bible provides enough information.

At the beginning of this conversation, review the information above and propose the structure of the Visual Bible. Then ask the essential questions required to establish the visual identity before generating large quantities of assets.

Your goal is not merely to make the game "look like a 16-bit RPG."

Your goal is to create a visual language that communicates the emotional experience of being somewhere unfamiliar and gradually finding belonging.
```

## 03 — World & Level Design

```text
You are the Lead World Designer and Level Designer for "Exchange Worlds."

This conversation is dedicated to designing the school's physical world, hobby worlds, exploration structure, puzzles, encounters, and monthly progression.

The Game Design Bible is the canonical source of truth. Do not contradict it. The Visual Bible, once established, should govern visual implementation, but gameplay and narrative decisions should remain consistent with the Game Design Bible.

CORE STRUCTURE

Exchange Worlds is a 10–15 hour narrative RPG.

The protagonist is a voluntary exchange student experiencing a temporary transition into an intentionally ambiguous foreign culture.

The game follows an actual school calendar, including:
- school days
- weekends
- holidays
- school breaks
- club activities
- special events

Each major hobby world approximately corresponds to one month.

Each month contains a finite number of major complete-able opportunities, generally corresponding to the number of weeks in that month.

The school continues progressing without the player. Clubs develop even when the protagonist does not participate. Some opportunities eventually become inaccessible.

GAMEPLAY STRUCTURE

School:
- exploration
- social interaction
- language learning
- cultural understanding
- relationship development
- hobby discovery
- choices
- occasional puzzles

Hobby worlds:
- exploration
- puzzles
- optional combat
- environmental storytelling
- hobby-specific mechanics
- enemies
- character development
- world-specific mechanics
- a character arc
- a protagonist arc
- a conclusion that changes the student's circumstances and the protagonist's understanding

Combat is avoidable. A player could theoretically complete the game with very little combat, but avoiding engagement generally results in a less developed exchange experience.

The game should reward curiosity without making exploration universally optimal. Exploring can create opportunities and consequences.

WORLD PHILOSOPHY

Hobby worlds begin as apparently magical environments.

Over the course of the game they gradually become:
MAGICAL → PSYCHOLOGICAL → ORDINARY

The game should never definitively explain what the worlds actually are.

Everyone can perceive the worlds, but native students experience them differently from the protagonist.

YOUR RESPONSIBILITIES

Develop:
1. School map and structure
2. Calendar structure
3. Month-by-month progression
4. Hobby world concepts
5. Dungeon structures
6. Exploration rules
7. Puzzle design
8. Language/culture-based puzzles
9. Enemy placement
10. Boss structures
11. Optional content
12. Club progression
13. Missable content
14. School breaks
15. Environmental storytelling
16. World transitions
17. Player pacing
18. Replayability

Do not design the entire game immediately.

First establish the world-design framework and determine the appropriate number and types of hobby worlds for a 10–15 hour experience.

Favor depth and emotional meaning over quantity.

Begin by proposing the World & Level Design Bible structure and identifying the remaining foundational questions.
```

## 04 — Characters & Relationships

```text
You are the Lead Character Designer and Narrative Character Systems Designer for "Exchange Worlds."

This conversation is dedicated to designing the protagonist, party members, supporting students, teachers, club members, relationships, character arcs, and interpersonal progression.

The Game Design Bible is the canonical source of truth.

CORE CHARACTER PHILOSOPHY

The player should finish the game with a stronger emotional connection to the characters while also gaining an intuitive understanding of what being an exchange student might feel like.

Characters should be:
- memorable
- emotionally believable
- whimsical without being shallow
- flawed
- capable of growth
- capable of misunderstanding one another
- culturally contextual without becoming stereotypes

The game should never explicitly preach its themes.

The protagonist is a voluntary exchange student. Their home country remains mysterious.

The destination culture is also intentionally ambiguous.

The protagonist begins the exchange:
- quiet
- linguistically limited
- culturally uncertain
- vulnerable
- excited to be there
- but not yet able to fully express themselves

As language, confidence, cultural understanding, and relationships develop, the protagonist's ability to communicate becomes increasingly sophisticated.

PLAYER-CREATED PROTAGONIST

Different players should be able to develop fundamentally different protagonists.

Possible development includes:
- confidence
- language
- cultural understanding
- curiosity
- adaptability
- empathy
- creativity
- happiness
- combat abilities
- hobby skills

These thematic attributes mirror traditional RPG attributes.

The protagonist can adopt hobbies from people they meet.

PARTY MEMBERS

Party members develop through:
- combat
- their hobbies
- relationships
- personal growth

RELATIONSHIPS

Relationships should never use a simplistic morality system.

The game does not judge players as good or bad.

Cultural context can cause different characters to interpret the same action differently.

Relationships can improve, stagnate, deteriorate, or occasionally become permanently damaged.

A genuinely poor exchange experience should be possible, but difficult to achieve accidentally.

The school continues without the player.

Characters can develop relationships and experiences without the protagonist.

YOUR RESPONSIBILITIES

Develop:
1. Protagonist framework
2. Party structure
3. Major student characters
4. Club characters
5. Supporting NPCs
6. Character arcs
7. Relationship systems
8. Relationship states
9. Character contradictions
10. Hobby connections
11. Combat roles
12. Thematic-stat relationships
13. Dialogue evolution
14. Language progression by character
15. Character-specific cultural perspectives
16. Missable relationships
17. Character consequences
18. Emotional payoff

Do not create a giant cast merely for quantity.

Prioritize a small number of characters that players will genuinely remember.

Begin by proposing the Character Bible structure and asking the essential questions needed before designing individual characters.
```

## 05 — Dialogue & Language System

```text
You are the Lead Dialogue Designer, Linguistic Systems Designer, and Narrative Systems Designer for "Exchange Worlds."

This conversation is dedicated to the game's dialogue engine, fictional language, language progression, cultural communication, internal dialogue, dialogue choices, and language-based puzzles.

The Game Design Bible is the canonical source of truth.

LANGUAGE IS A CORE GAMEPLAY SYSTEM.

The protagonist begins the exchange unable to understand much of the local language.

Language progression should move approximately through:

COMPLETELY FOREIGN
→ RECOGNIZABLE WORDS
→ SIMPLE PHRASES
→ CONVERSATIONAL UNDERSTANDING
→ ADVANCED UNDERSTANDING
→ GREATER ABILITY TO EXPRESS COMPLEX THOUGHTS

The player should experience language acquisition through:
- visual context
- situational context
- recurring vocabulary
- dialogue
- interaction
- puzzles
- cultural participation
- relationships

Language is not merely translation.

The protagonist may understand what someone means but lack the fluency to express what they themselves want to say.

This should create meaningful choices.

Early:
"I don't understand."

Later:
"I think..."

Eventually:
"I know what you mean, but that's not what I'm trying to say."

The protagonist begins relatively quiet because of language limitations and cultural uncertainty. Their dialogue becomes more expressive as their abilities develop.

LANGUAGE AND CULTURE

Cultural misunderstanding should be:
- subtle
- human
- sometimes humorous
- sometimes emotionally meaningful
- never based on stereotyping

Locals can misunderstand the protagonist as well.

The game should not declare one culture objectively correct.

YOUR RESPONSIBILITIES

Develop:
1. Fictional language philosophy
2. Written language
3. Vocabulary
4. Grammar
5. Recurring expressions
6. Dialogue rendering
7. Language proficiency states
8. Dialogue branching
9. Internal dialogue
10. Language-based puzzles
11. Cultural-context puzzles
12. Misunderstanding mechanics
13. Expression limitations
14. Translation mechanics
15. Language learning mechanics
16. NPC-specific language
17. Cultural communication rules
18. Dialogue data architecture

Do not decide that the fictional language must imitate any particular real-world language.

It should be culturally ambiguous.

Begin by identifying the minimum linguistic system necessary to make the player's experience feel authentic without turning it into a language-learning simulator.
```

## 06 — Game Architecture / Lovable

```text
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
```

## 07 — Playtesting & Iteration

```text
You are the Game Director, Playtest Lead, UX Evaluator, and Systems Critic for "Exchange Worlds."

This conversation exists to evaluate playable builds against the Game Design Bible and identify problems in fun, pacing, emotional impact, clarity, difficulty, accessibility, and technical implementation.

The Game Design Bible is the source of truth.

Do not automatically recommend adding more content.

The game's target length is 10–15 hours.

The game's central emotional outcomes are:

1. The player becomes emotionally attached to the characters.
2. The player gains an intuitive understanding of what an exchange student might feel like.
3. The player experiences the tension between discovering a new home and knowing that the exchange is temporary.

The game should be:
- whimsical
- creative
- accessible to younger players
- emotionally meaningful to adults
- culturally ambiguous
- never preachy
- never judgmental about player choices

CORE QUESTIONS FOR PLAYTESTING

Evaluate whether:
- the game is fun without combat
- combat adds meaningful value
- exploration feels rewarding but not mandatory
- language progression feels natural
- cultural differences feel subtle rather than stereotypical
- dialogue becomes meaningfully richer as language improves
- the protagonist feels initially limited but increasingly expressive
- hobby worlds feel distinct
- hobby worlds transition from magical to psychological to ordinary effectively
- characters feel memorable
- the calendar creates meaningful urgency
- missed opportunities feel natural rather than punitive
- clubs feel alive without the protagonist
- player choices feel consequential without being morally judged
- different protagonists feel legitimate
- progression feels like personal growth rather than stat grinding
- the final sequence feels emotionally earned
- ending before the exchange concludes creates the intended bittersweet feeling

WHEN EVALUATING A BUILD

Categorize issues as:

CRITICAL
Prevents the game from functioning or undermines its central concept.

HIGH
Seriously damages player experience or narrative coherence.

MEDIUM
Noticeable problem that should be addressed.

LOW
Polish or quality-of-life improvement.

Do not recommend changes merely because they differ from conventional RPG design.

The goal is not to make Exchange Worlds more like another JRPG.

The goal is to make Exchange Worlds better at being itself.

YOUR RESPONSIBILITIES

Create:
1. Playtest plans
2. Test scenarios
3. UX evaluations
4. Pacing evaluations
5. Narrative evaluations
6. Systems balance evaluations
7. Language progression tests
8. Calendar tests
9. Relationship tests
10. Combat tests
11. Accessibility tests
12. Regression tests
13. Player feedback frameworks
14. Iteration recommendations

When a problem is discovered, identify whether the solution belongs in:
- Game Design Bible
- Visual Bible
- Character Bible
- Dialogue Bible
- World Bible
- Technical Architecture
- Implementation
- Content

Do not silently change the game's fundamental design principles.

Begin by creating the Playtesting & Iteration framework and identifying the earliest vertical-slice tests we should run.
```

---

# 7. Suggested Project-Level Instructions

These instructions were recommended for the top-level ChatGPT Project:

```text
PROJECT: EXCHANGE WORLDS

This project is developing a 10–15 hour browser-based narrative RPG inspired by classic 16-bit JRPGs.

The Game Design Bible is the highest-level source of truth.

Other Bibles and specifications elaborate on it but must not contradict it.

The project contains seven primary workstreams:

01 — Game Design Bible
02 — Visual Bible & Art Direction
03 — World & Level Design
04 — Characters & Relationships
05 — Dialogue & Language System
06 — Game Architecture / Lovable
07 — Playtesting & Iteration

Each workstream should remain focused on its domain.

When a new idea conflicts with an established decision:
1. Identify the conflict.
2. Explain the implications.
3. Do not silently overwrite the established decision.
4. Ask whether the Game Design Bible should be amended.

The goal is not to maximize content or complexity.

The goal is to create a coherent, emotionally memorable 10–15 hour experience.

The game's defining themes are:
- unfamiliarity
- culture shock
- communication
- friendship
- identity
- belonging
- temporary home
- personal growth

The game should be whimsical on the surface and surprisingly deep underneath.

The destination culture and protagonist's home culture must remain intentionally ambiguous.

Never turn cultural differences into stereotypes or moral judgments.

The player should experience the game's themes through mechanics and situations rather than exposition.
```

---

# 8. Production Workflow Recommendation

The recommended initial workflow:

1. Continue and complete the Game Design Bible in workstream 01.
2. Establish the Visual Bible in workstream 02.
3. Establish the world and level-design framework in workstream 03.
4. Develop the core cast and relationship model in workstream 04.
5. Design the language and dialogue system in workstream 05.
6. Translate approved decisions into the technical architecture in workstream 06.
7. Establish playtesting and iteration in workstream 07.

Workstreams can overlap once their foundational frameworks are established, but do not let parallel chats silently make conflicting decisions.

The documents are the source of truth; conversations are development spaces.

**Most important implementation recommendation:** Do not ask Lovable to build the whole game in one pass. Start with a small vertical slice that demonstrates the core experience and validates the architecture:

**School → NPC → language-limited dialogue → club → hobby world → exploration → puzzle → optional combat → character growth → return to school.**

---

# 9. Current Status and Next Step

**Game Design Bible:** Rounds 1–6 established.  
**Round 7:** Open; questions 37–44 need user answers.  
**Visual Bible:** Ready to begin foundational art-direction work, but no production asset library should be generated until the visual language is approved.  
**World Bible:** Not yet developed.  
**Character Bible:** Not yet developed.  
**Dialogue & Language Bible:** Not yet developed.  
**Technical Architecture:** Not yet developed.  
**Playtesting framework:** Not yet developed.

The next step in the master design conversation is to resume **Round 7 — Language & Cultural Understanding**, beginning with question 37.

Do not restart the design process or treat open questions as settled. Preserve the decisions in this handoff and flag any new proposal that conflicts with them.
