# Decision Log

Every choice on story, gameplay, visual design, language, architecture and process gets a row here **before** it is built on.

**Status ladder** (from the operating handoff §5.4): Proposed → Designed → Approved → Implemented → Tested → Verified in running build.
**Rule:** Only the owner moves a decision to *Approved*. Claude/Claude Code may propose; neither may promote their own proposal.
**Hypothesis** = discussed but explicitly not locked.
**Bible ref** = section number in `../design/game-design-bible.md`.

## How to add an entry
1. Next free ID (`D-###`).
2. One row, owner's wording where possible.
3. Fill *Affects* (which docs, data folders or code need to change).
4. If it changes an earlier decision, mark the old one `Superseded by D-###` — never delete it.

## Decisions (D-001–033 recovered from Rounds 1–6; D-034–041 decided in Round 7; D-042–048; all Approved by owner unless marked)

| ID | Area | Decision | Bible ref | Status | Affects |
|---|---|---|---|---|---|
| D-001 | Scope | Compact browser-based RPG; pixel art; ~~inspired by classic 16-bit Japanese RPGs~~ (visual style superseded by D-047); 10–15 hours maximum | 0 | Approved (visual style amended by D-047) | all |
| D-002 | Premise | Protagonist is a high-school exchange student who *voluntarily* leaves home | 0, 3 | Approved | story, characters |
| D-003 | Setting | Home country, destination country and local language are never identified; language not tied to a real-world language | 2 | Approved | world, language, visual |
| D-004 | Setting | Subtle indications the setting differs from the protagonist's home; avoid explicit cultural markers; no stereotypes; no culture declared morally superior | 2, 10 | Approved | world, language, visual, dialogue |
| D-005 | Tone | Whimsical but surprisingly deep; fun for young players, resonant for adults; character-driven; never preachy | 1 | Approved | all |
| D-006 | Protagonist | Starts quiet, language-limited, culturally uncertain, excited, willing; expression grows with language/confidence; not a conventional silent protagonist | 3 | Approved | characters, language, dialogue |
| D-007 | Language | Language progression is both presentation and mechanic: unfamiliar → recognizable words → simple phrases → conversational → complex. Affects dialogue choices, expression, relationships, puzzles, jokes, arguments, internal monologue | 4 | Approved | language, dialogue, puzzles |
| D-008 | Worlds | Hobbies/clubs become distinct "worlds"; shaped by hobby, students, emotion, skill, relationships, conflicts and protagonist's interpretation | 5 | Approved | world |
| D-009 | Worlds | Tonal progression **Magical → Psychological → Ordinary**; the game never definitively explains what the worlds were | 5 | Approved | world, visual |
| D-010 | Narrative | Two-arc principle: every major world tells the local student's story and the protagonist's story; connection, not rescue | 6 | Approved | world, characters |
| D-011 | Combat | Classic-to-moderate JRPG; encounters avoidable; combat not required to finish; avoiding engagement generally reduces richness | 7 | Approved | architecture, enemies |
| D-012 | Combat | Enemies may be world creatures, hobby complications or symbolic fears; symbolism never explained (example: "The Off-Key") | 7 | Approved | data/enemies |
| D-013 | Loop | School = social/exploration RPG; hobby worlds = adventure RPG | 8 | Approved | architecture, world |
| D-014 | Loop | Talking grows in possibility/length with language; language and culture are part of puzzles alongside hobby knowledge | 8 | Approved | puzzles, dialogue |
| D-015 | Loop | Easter eggs supported by architecture, implemented later | 8 | Approved | architecture |
| D-016 | Exploration | Moderately rewarding, with real tradeoffs (time, energy, missed opportunities, danger, social cost); never universally optimal | 9 | Approved | design, calendar |
| D-017 | Failure | Social/non-combat failure produces a different outcome, not game over; a genuinely poor exchange year is possible but odds slim | 10 | Approved | design, architecture |
| D-018 | Failure | No morality system; no judgment of player choices | 10 | Approved | all |
| D-019 | Calendar | Real school-year calendar (months, weeks, weekends, breaks, holidays, events); time advances via meaningful activities, not minute simulation | 11 | Approved | calendar, architecture |
| D-020 | Calendar | Each major hobby world ≈ one month; a month offers as many major completable opportunities as it has weeks | 11 | Approved | calendar, world |
| D-021 | Calendar | Not every month is a new hobby world (festivals, holidays, relationships, development, consequences) | 11 | Approved | calendar, world |
| D-022 | Calendar | **6–8 major hobby worlds** | 11 | Superseded by D-045 | world, calendar |
| D-023 | Progression | Two interlocking tracks: traditional RPG attributes and thematic attributes; they mirror each other | 12 | Approved | architecture, characters |
| D-024 | Progression | Thematic systems mostly invisible/natural feedback, not spreadsheet management | 12 | Approved | UI, architecture |
| D-025 | Progression | Specific pairings (Strength↔Confidence etc.) and formulas | 12 | **Hypothesis — illustrative only** | architecture |
| D-026 | Hobbies | Protagonist can adopt hobbies from others; need not be good at everything | 13 | Approved | characters |
| D-027 | Party | Party members grow via combat, hobby and relationships | 13 | Approved | characters |
| D-028 | World | Clubs and school progress without the player; ignored clubs develop independently; some opportunities become inaccessible; player won't see everything missed | 14 | Approved | architecture, world |
| D-029 | Tracking | Internally track exchange quality (connection, language, cultural understanding, adventure, growth, happiness) — never shown as a score | 15 | Approved | architecture, UI |
| D-030 | Ending | Game ends ~1–2 months before the exchange ends; no airport, no return home, no definitive goodbye; anticipation, not closure | 16 | Approved | story |
| D-031 | Ending | One final narrative sequence with substantial internal variation, not separate named endings | 16 | Approved | story, architecture |
| D-032 | Identity | Different players can build fundamentally different protagonists; no single optimal build | 17 | Approved | design |
| D-033 | Arc | Protagonist arc combines "I became a different person" / "I discovered who I already was" / "I became someone who could exist in both worlds" | 17 | Approved | story |
| D-034 | Language | Fictional language gets a **light designed vocabulary**: a small set of recurring invented words and greetings plus glyphs, no full grammar. Must not resemble any real language (D-003) | 18 | Approved (Q37) | language, dialogue, visual |
| D-035 | Language | Presentation of unintelligible speech **changes with language proficiency** (option D): unreadable symbols early → mixed words and symbols → full readable text, e.g. `△□□ ○△△` → `△□□ ... club?` → `Do you want to come to the club?` | 18 | Approved (Q38) | dialogue, UI, language |
| D-036 | Language | Language progress is **permanent**; ability never regresses | 18 | Approved (Q39) | architecture, language |
| D-037 | Language | Language growth comes from **all sources with different benefits** (talking, time in the culture, handling situations, formal learning); exact benefit split still to be designed | 18 | Approved (Q40) — split undesigned | language, architecture, puzzles |
| D-038 | Language | A player may **deliberately stay linguistically limited** (gestures, context, friends, shared hobbies) and still have a fully legitimate full playthrough — a different route, not a lesser one | 18 | Approved (Q41) | puzzles, dialogue, world — requires non-verbal paths |
| D-039 | Culture | Cultural understanding is **hidden**, shown through feedback (NPC reactions, new dialogue options, fewer misreads); no visible number or meter | 18 | Approved (Q42) | UI, architecture, dialogue |
| D-040 | Culture | Cultural misunderstandings are sometimes funny — **mutual and warm**; locals misread the protagonist too; never stereotyping | 18 | Approved (Q43) | dialogue, characters |
| D-041 | Story | The protagonist can teach locals things from home at **a few key moments**, moving from only learning to also contributing; shared things must not identify the home culture (D-003) | 18 | Approved (Q44) | story, world, characters |
| D-042 | Calendar | The school calendar is **modeled after the Japan school calendar**: three terms separated by breaks — first term April to ~July 20; summer break ~40 days (late July–Aug 31); second term early Sept–late Dec; winter break ~10 days (late Dec–early Jan); third term early Jan–mid/late March; spring break ~10 days (late March–early April) | 19 | Approved (owner, 2026-12-01); tension with D-003/D-004 resolved by D-043 | calendar, world, architecture, visual |
| D-043 | Calendar | The calendar appears in-game as **structure only, nothing named**: three terms and breaks called generically ("First Term" etc.); **no real month names, country name or real holidays** in game content. D-003 stands unchanged | 19 | Approved (owner, 2026-12-01) | calendar, dialogue, visual, UI, data |
| D-044 | Calendar | The protagonist **arrives in April** (start of first term); the finale falls in **January–February** (1–2 months before the exchange ends, D-030). About 10 playable months including summer and winter breaks | 19 | Approved (owner, 2026-12-01) | calendar, world, architecture |
| D-045 | Worlds | The game has **6 major hobby worlds** (one month each, D-020), leaving ~4 of the ~10 playable months for festivals, breaks, relationships and consequences | 20 | Approved (owner, 2026-12-01) | world, calendar |
| D-046 | Combat | Each world's culminating event ("boss") has **two routes**: combat or a non-combat route. The **finale is never combat** | 20 | Approved (owner, 2026-12-01) | world, architecture, enemies |
| D-047 | Art | Visual design follows **2.5D pixel art**, straying from the earlier 16-bit idea. Target: the visual mechanics of 2.5D in the Final Fantasy resonance and the Octopath Traveler series (owner's wording: "same visual mechanics of 2.5D in final fantasy resonance and the octopath traveler series"). Which specific mechanics: not yet defined | 21 | **Approved** (owner, 2026-12-01) — details open | visual, architecture, world, assets, PoC |
| D-048 | Art | The 2.5D look includes all four mechanics: **tilted camera with diorama depth**, **dynamic lighting and bloom**, **tilt-shift depth-of-field blur**, and **layered parallax** (owner picked all four). Reference: "Octopath Traveler" plus a specific Final Fantasy game (named in D-050) | 21 | **Approved** (owner, 2026-12-01) | visual, architecture, assets |
| D-049 | Art | Player-character sprites and palettes are **our own originals**, designed to match the idea of **a young man or a young woman** drawn from the owner's wedding photos (a Japanese woman and an American man, per owner). Likeness is for the owner's private gift. **Open: which one is the protagonist, whether the player can choose, and how this squares with D-003/D-004 (see open questions). Photos are never committed to the repo** | 21 | **Approved** (owner, 2026-12-01) — direction only, details open | visual, characters, assets |
| D-050 | Art | The Final Fantasy reference is **Final Fantasy Resonance** (Square Enix / Lancarse; per Wikipedia, the first HD-2D Final Fantasy). "HD-2D" is the working name for the target look alongside Octopath Traveler. Resolves the open title in D-048 | 21 | **Approved** (owner, 2026-12-01) | visual, architecture |
| D-051 | Characters | **The player chooses the protagonist** at the start: a young man or a young woman, both fully playable. The Bible stays gender-neutral ("they"), so no conflict. **Scope cost flagged:** two sprite sets, and any gendered dialogue, portraits or story variants double; owner to confirm whether the difference is purely visual or also affects story | 3, 17 | **Approved** (owner, 2026-12-01) — scope impact open | characters, visual, dialogue, assets |
| D-052 | Art | **D-003/D-004 stay in force.** Sprites are **stylised**: recognisable to the owner and his wife through hair, build, outfit shapes and colour palette, but with **no national or cultural cues**. Resolves the conflict flagged under D-049 without amending D-003/D-004. Note: "recognisable" (owner's choice) is limited by this rule; I will judge by owner feedback on the first pass | 2, 10, 21 | **Approved** (owner, 2026-12-01) | visual, characters |
| D-053 | Repo | **Likeness sprites and palettes stay out of the public repo.** The repo holds only placeholders (labelled PLACEHOLDER); finished likeness art lives in chat artifacts and local files the owner keeps. No wedding photos in the repo, ever | P-007 | **Approved** (owner, 2026-12-01) | assets, visual |
| D-054 | Art | **Sprite rendering convention (HD-2D style).** Taller, denser field sprites (56x80 working size, up from 32x48); curves drawn at 4x then pixelised so edges are smooth stair-steps; crisp unfiltered pixels (nearest-neighbour); 4-tone hue-shifted ramps (highlights warm, shadows cool or rose, no pure black); one light direction (upper-left) with a 1px warm rim on the lit edge; selective outline in a darkened, cooled version of the neighbouring colour (darker on the shadow side); half-alpha corner pixels to round diagonals; each sprite is an upright lit billboard with its own cast shadow in the engine. Basis: general HD-2D conventions plus Unreal Engine and Nintendo Life articles. No numeric specs for Octopath Traveler were found, so this is an inference, not a measured copy | D-047, D-048, D-050, D-052, D-053 | **Approved** (owner, 2026-12-01) | visual, assets |
| D-055 | Art | **Character art spans three tiers, following the reference:** flat 2D pixel sprites, lit 2.5D sprites in the world, and full anime illustration (dialogue portraits). Both protagonists follow suit in every tier. Owner direction in chat. **Cost not yet estimated:** portraits add per-character, per-expression illustration work | D-047, D-048, D-050 | **Approved** (owner, 2026-12-01) | visual, characters |
| D-056 | Art | **Field sprite spec v3 (recommended by Claude, not approved).** 78x112 sprites (replaces the 56x80 working size in D-054); anime-style faces (large glossy 6x6 eyes, tiny nose and mouth, shaded hair locks); 8-frame walk and 8-frame run cycles (two-bone IK keeps planted feet planted; body bob, forward lean when running, skirt and hair flutter); Shift or B to run; walk 0.2 s per tile and run 0.11 s per tile (walk was a fixed 0.16 s); animation phase advances with distance travelled. All timings are tunable constants | D-054, D-055 | Recommended — confirm | visual, assets, mechanics |
| D-057 | Art | **Shared emotion construct (recommended by Claude, not approved).** One table of 18 emotions (neutral, content, curious, confused, surprised, nervous, excited, joy, embarrassed, worried, sad, tired, thoughtful, determined, frustrated, angry, moved, bittersweet), each a set of numeric face and body parameters plus a gesture and an emote-balloon id. Used by every speaking character, protagonists and NPCs alike. A character supplies only its own face, hair, body and outfit data; it never redraws expressions. Both protagonists have complete sets. Data: `data/characters/PLACEHOLDER-emotions.js`; renderer: `src/portrait/rig.js` | D-055, D-049..D-053 | Recommended — confirm | visual, characters, data |
| D-058 | Language | **Felt versus shown emotion (recommended by Claude, not approved).** Each emotion has a language level (D-007 stages 0-4) at which the protagonist's face can show it. Below that level the face falls back to a simpler emotion and the true feeling appears only in an "inner voice" frame. Proposed levels: 0 neutral, content, curious, confused, surprised, nervous, excited, joy, embarrassed; 1 worried, sad, tired; 2 thoughtful, determined; 3 frustrated, angry, moved; 4 bittersweet. NPCs are not gated. Applies D-006 (expression grows with language). The level table is a starting point for the owner to change | D-006, D-007, D-057 | Recommended — confirm | characters, language, dialogue |
| D-059 | Art | **Dialogue staging (recommended by Claude, not approved).** Conversations show full-body anime art that alternates: the speaker slides inward and stays bright, the listener dims. Idle breathing, blinking, mouth movement while text types, and a short emotion transition. A bust close-up panel for the speaker is optional. Front view only in the first version. Code: `src/portrait/stage.js`. **Cost flagged:** the rig makes every expression free per character, but each new speaking character still needs a face, hair and outfit definition, and original hair and face design remains hand work | D-055, D-057, D-058 | Recommended — confirm | visual, dialogue, assets |

## Process decisions (recovered from export §2, §5, §8 — *recommended*, owner to confirm)

| ID | Area | Decision | Status |
|---|---|---|---|
| P-001 | Process | Documents, not chats, are the source of truth | Recommended — confirm |
| P-002 | Process | Game Design Bible outranks all other docs; conflicts must be flagged, never silently resolved | Recommended — confirm |
| P-003 | Build | Build a small vertical slice first (School → NPC → language-limited dialogue → club → hobby world → exploration → puzzle → optional combat → growth → return to school), not the whole game in one pass | Recommended — confirm |
| P-004 | Build | ~~Initial implementation target Lovable; Claude Code later~~ **Superseded by P-006** | Superseded by P-006 |
| P-006 | Build | The game is built in **Claude Code, not Lovable**. Engine/framework within Claude Code is still undecided | **Approved** (owner, 2026-12-01) |
| P-007 | Repo | Exchange Worlds lives in its **own dedicated GitHub repo**, kept completely separate from the pocketkakeibo repo | **Approved** (owner, 2026-12-01) |
| P-008 | Build | The proof of concept uses **dependency-free HTML5 Canvas + vanilla JS** (package installs unavailable in the build session). Production engine/framework is still undecided | **Approved** (owner, 2026-12-01) |
| P-009 | Build | PoC scope: **language-limited dialogue + one school area + one portal** to a placeholder hobby space. All PoC content labelled PLACEHOLDER; no real story, characters or art | **Approved** (owner, 2026-12-01) |
| P-010 | Build | **Babylon.js (WebGL)** is the engine, starting with the next 2.5D prototype. Replaces the Canvas-only approach of P-008 for anything visual; P-009 scope (language-limited dialogue, one school area, one portal) is unchanged in intent | **Approved** (owner, 2026-12-01) |
| P-011 | Build | **Interim Three.js (r128) 2.5D prototype** in `src/poc3d/`, for viewing the D-047/D-048 look inside this workspace/chat only. **Babylon.js stays the production engine (P-010).** Owner asked for it ("run it as three.js on here while we know Babylon will look better"). Implementation status: **Implemented, rendering unverified** — game logic and shader compile verified headlessly; Three.js could not be loaded here, so the actual 3D image has not been seen by me | **Approved** (owner, 2026-12-01) |
| P-005 | Art | Establish visual language through a few prototypes before generating any large asset library | Recommended — confirm |

## Uninterpreted fragments (do NOT expand)

| ID | Original Q# | Recorded answer | Note |
|---|---|---|---|
| D-FRAG-31 | 31 | C | Question and choices lost |
| D-FRAG-32 | 32 | D (+ "odds of the described event happening are slim") | Question lost; possibly relates to D-017 — unconfirmed |
| D-FRAG-33 | 33 | "Never" | Question lost |

## Session log

| Date | What changed |
|---|---|
| 2026-12-01 | Repo scaffolded; Rounds 1–6 transcribed from export into this log; reconciliation gaps recorded in `open-questions.md`. No new canon added. |
| 2026-12-01 | Owner decided: build in Claude Code, not Lovable (P-006); separate repo from pocketkakeibo (P-007). Resolves the "tooling roles" and "repo vs Lovable layout" open questions. |
| 2026-12-01 | Round 7 Q37–40 answered (D-034–037); Bible §18 added. Q41–44 remain open. |
| 2026-12-01 | Round 7 Q41–44 answered (D-038–041); Bible §18 extended. **Round 7 complete.** |
| 2026-12-01 | Owner specified calendar model (D-042). Flagged tension with D-003/D-004 (unidentified country; no explicit cultural markers). Bible §19 added. |
| 2026-12-01 | Calendar shown structure-only (D-043); April arrival, Jan–Feb finale (D-044). Tension with D-003 resolved without amending it. D-022 (6–8 worlds) remains a hypothesis; ~10 months fits 6–7 comfortably, 8 is tight. |
| 2026-12-01 | Owner decided 6 worlds (D-045, supersedes D-022) and two-route bosses / non-combat finale (D-046). PoC approach and scope approved (P-008, P-009). |
| 2026-12-01 | PoC built and verified in headless browser (`src/poc/`). Implements D-006, D-007, D-009, D-035, D-036, D-038 at placeholder level. |
| 2026-12-01 | Owner flagged that the PoC art does not match their vision. Confirmed no art style is decided; PoC visuals are placeholders. Visual direction awaiting owner references. |
| 2026-12-01 | Owner set visual direction: 2.5D pixel art, not 16-bit (D-047); amends D-001. Consequences (WebGL/3D rendering, engine decision, PoC visuals superseded, production cost) logged as open questions. |
| 2026-12-01 | Owner chose all four 2.5D mechanics (D-048) and Babylon.js as the engine (P-010). FF reference title still to be named. |
| 2026-12-01 | Owner asked for an interim Three.js version (P-011). Built `src/poc3d/` (tilted camera, lit sprites, bloom, tilt-shift, parallax layers, particles). Verified: logic smoke test with stubbed THREE, GLSL compile in raw WebGL, sprite art preview. NOT verified: actual rendering. Published as artifact "Exchange Worlds 2.5D". |
| 2026-12-01 | Owner named the FF reference: Final Fantasy Resonance (D-050), an HD-2D title. Owner wants original sprites/palettes matching a young man or woman from their wedding photos (D-049). Flagged: tension with D-003/D-004, protagonist details UNCONFIRMED, public repo (no photos committed). |
| 2026-12-01 | Owner answered sprite questions: player chooses protagonist (D-051); keep D-003/D-004 and stylise (D-052); recognisable likeness within that limit; likeness art stays out of the public repo (D-053). Still needed: reference photos in chat. |
| 2026-12-01 | Owner shared reference photos in chat. First-pass original sprites for both protagonists drawn (32x48, 4 directions x 3 walk frames) and kept **outside the repo** per D-053. Outfits are PLACEHOLDER palette studies; no cultural cues (D-052). Awaiting owner feedback. |
| 2026-12-01 | Owner asked for Octopath-style sprite shading, anti-aliasing and pixel structure. Researched; found no numeric specs. Proposed convention D-054 and re-rendered both protagonists (v3, private per D-053). Awaiting owner feedback. |
| 2026-12-01 | Owner approved D-054. Added a generic external-sprite hook to `src/poc3d/game3d.js` (`window.__EW_SPRITES`); the repo ships no likeness art (D-053). Private build with the protagonist sprites injected published as a private artifact. Not verified: actual WebGL rendering of the sprites. |
| 2026-12-01 | Owner said the faces were generic and asked for realistic walk and run animation, and for characters to follow the flat 2D / 2.5D / full anime mix (D-055). Rebuilt sprites at 78x112 with anime-style faces and 8-frame walk and run cycles (D-056, Proposed). Prototype gained Shift-to-run and distance-driven animation. Message was cut off after "hair display,". Not verified: actual WebGL rendering. |
| 2026-12-01 | Owner asked for a full-scope emotion construct for both protagonists that other speaking characters can reuse, covering facial features, hair, portrait display and alternating full-body art. Built a portrait rig, 18-emotion table, felt-versus-shown gating and a dialogue stage (D-057, D-058, D-059, all Recommended). A generic placeholder mannequin shows reuse. Protagonist likeness definitions stay private (D-053). Not verified: real-device rendering; only headless Chromium checks. |
