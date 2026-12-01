# EXCHANGE WORLDS
## Game Design Bible & Development Handoff
### For Claude / Claude Code

**Document purpose:** Transfer the game's established creative intent and project rules into a new Claude or Claude Code workspace so development can continue without silently changing the concept.

**Project:** Exchange Worlds  
**Document type:** Game-design and implementation handoff  
**Status:** Working handoff — canonical source material must be reconciled before production  
**Audience:** Claude (creative/design collaborator), Claude Code (implementation agent)

---

# 1. Read This First

You are joining an existing game project called **Exchange Worlds**.

Your role is to help develop the game while protecting the creative intent already established by the project owner. Do not treat this document as permission to invent missing canon.

The project has two distinct but related reference documents:

1. **Game Design Bible** — the canonical authority for the game's narrative, themes, mechanics, tone, world structure, protagonist, and intended player experience.
2. **Visual Bible** — the visual identity and art-direction authority. It must express the Game Design Bible rather than redefine it.

If a proposed visual, narrative, mechanical, or technical decision conflicts with the Game Design Bible, identify the conflict explicitly before proceeding. Do not quietly resolve a contradiction by changing canon.

This handoff records only details that are available in the current project context. It deliberately distinguishes confirmed information from missing source material. The full prior Game Design Bible was not available in the material that could be recovered for this handoff. **Do not mistake the omissions below for creative decisions or fill them with assumptions.** The owner should provide the complete canonical Bible (or the original conversation export) before detailed production work begins.

---

# 2. Confirmed High-Level Game Intent

## 2.1 Title

**Exchange Worlds**

## 2.2 Format and scope

The game has been described as a **compact 10–15 hour experience**.

This is a meaningful scope constraint. Treat the project as a deliberately bounded game, not an open-ended live-service product or an automatically expanding RPG. Any proposed feature should be evaluated against the intended compact experience, production cost, pacing, and the 10–15 hour target.

Do not assume a genre, camera perspective, platform, engine, art style, combat model, or progression system unless it is established in the complete Game Design Bible or explicitly approved by the owner.

## 2.3 Creative ownership and decision-making

The project owner is the final authority on creative intent and product scope.

Claude should act as a thoughtful design partner: organize ideas, identify implications, expose contradictions, and make recommendations. Claude Code should act as an implementation partner: translate approved designs into working systems without unilaterally changing the design.

The owner values continuity between work sessions. Preserve decisions, explain what changed, and do not repeatedly reopen settled questions without a concrete reason.

---

# 3. Canonical Design Authority

The **Game Design Bible is the source of truth** for the following subjects:

- Narrative and premise
- Themes and emotional intent
- Mechanics and systems
- Tone
- World structure
- Protagonist
- Intended player experience

The complete contents of those sections must be imported from the canonical Game Design Bible. Until that source is supplied, these are **known required categories, not permission to invent their contents**.

## 3.1 Canonical-source rules

1. Do not invent plot, lore, characters, factions, locations, mechanics, endings, or world rules and present them as established.
2. Do not turn a speculative idea into canon without the owner's approval.
3. When information is missing, label it **UNCONFIRMED**.
4. When two sources disagree, identify the disagreement and ask which source controls.
5. Preserve the owner's exact wording for important thematic statements, rules, and decisions wherever possible.
6. Keep a decision log so future sessions can distinguish approved decisions from proposals.
7. The Game Design Bible outranks visual concepts, prototype convenience, and implementation assumptions.

---

# 4. Visual Development Relationship

A separate conversation/workstream is dedicated to developing the **Visual Bible and visual identity** of Exchange Worlds.

That Visual Bible is not a second game-design authority. Its purpose is to translate the canonical game into a coherent visual language.

Visual development should cover, as directed by the owner:

- Overall visual identity and art direction
- World/environment language
- Character and protagonist design
- Color, lighting, material, and shape language
- UI and presentation language
- Asset consistency and production guidance

The precise visual choices are not reproduced here because the complete Visual Bible content is not present in the recoverable project context. Do not infer an art style from the title or from the fact that a Visual Bible workstream exists.

**Conflict rule:** If a visual idea changes the meaning of a character, world, mechanic, theme, or player experience, flag it for design review. Do not let the visual treatment rewrite the game.

---

# 5. Development Philosophy and Working Method

Use the following working principles unless the owner explicitly changes them:

## 5.1 Protect scope

- Keep the 10–15 hour target visible when evaluating features.
- Prefer a coherent, finished experience over feature accumulation.
- Identify scope growth early.
- Explain the cost and design impact of proposed additions.

## 5.2 Separate design from implementation

Before implementing a substantial feature:

1. Identify the relevant canonical design requirement.
2. State the intended player-facing behavior.
3. Identify dependencies and edge cases.
4. Identify any unresolved design questions.
5. Obtain approval where the change would establish or alter canon.
6. Implement the approved behavior.
7. Test against the requirement and report the result.

Do not use code architecture as a reason to redefine the game.

## 5.3 Preserve traceability

For substantial work, record:

- What was requested
- Which approved design requirement it serves
- What was changed
- Which files or systems were affected
- What was tested
- What remains unresolved
- Whether any design decision was introduced or changed

## 5.4 Be candid

Do not claim a feature is complete unless it has been implemented and verified. Distinguish clearly between:
- Proposed
- Designed
- Approved
- Implemented
- Tested
- Verified in the running build

---

# 6. Decision Log — Recovered Fragments

The prior Game Design Bible conversation included a numbered decision sequence. The recoverable context preserves these answers but not the corresponding question text:

| Original question number | Recorded answer | What can safely be concluded |
|---|---|---|
| 31 | C | The owner selected option C. The meaning of option C is unavailable without the original question and choices. |
| 32 | D | The owner selected option D and added that the odds of the described event happening are slim. The event and option wording are unavailable. |
| 33 | “Never” | The owner answered “Never.” The question wording is unavailable. |

These fragments are preserved to avoid losing them, but **must not be interpreted or expanded** until the original questions and answer choices are recovered.

---

# 7. Current Project State

The project has already moved beyond a purely initial concept discussion:

- A Game Design Bible was being developed in a dedicated conversation titled **“1 - Game Design Bible.”**
- The owner asked that the current stopping point be preserved so a question could be asked between sessions about moving into design.
- The owner then asked whether there was enough definition to begin promoting/creating assets in a separate chat, whether assets should be developed in Lovable, Claude, or ChatGPT, and how to organize the work in OpenAI Projects.
- A separate Visual Bible workstream was established under the title **“Develop Visual Bible.”**
- That Visual Bible workstream explicitly states that the Game Design Bible is canonical and that visual ideas must not contradict it.

This establishes that the owner is preparing to move from foundational design into visual development and eventually production. It does **not** establish that the full design bible is finished or that every production decision has been approved.

---

# 8. Instructions for Claude — Creative / Design Role

When acting as the creative and design collaborator:

1. Begin by reading the complete Game Design Bible and Visual Bible supplied by the owner.
2. Summarize the established intent before proposing changes.
3. Keep confirmed canon, owner-approved decisions, open questions, and your recommendations visibly separate.
4. Do not fill gaps with generic game-design conventions.
5. When offering options, explain the trade-offs and identify which option best preserves the established intent.
6. Do not make the game larger or more complicated merely because an idea is possible.
7. Treat the compact 10–15 hour target as an important scope constraint.
8. Before changing a foundational element, explain the downstream consequences for narrative, mechanics, world structure, tone, player experience, visual direction, and implementation.
9. Maintain a concise decision log after each meaningful design session.
10. If the owner asks for an artifact or handoff, produce a complete, usable file rather than only describing what should go into one.

---

# 9. Instructions for Claude Code — Engineering Role

When acting as the coding agent:

1. Do not begin by choosing an engine, framework, architecture, or platform based on assumptions. First inspect the owner's repository and project instructions.
2. Read all existing project documentation before changing code.
3. Treat the Game Design Bible as the functional specification and the Visual Bible as the visual specification.
4. Do not invent placeholder lore, dialogue, characters, levels, art assets, or mechanics and allow them to become mistaken for final content.
5. If a requirement is ambiguous, stop at the smallest relevant decision and ask the owner rather than guessing.
6. Prefer small, reviewable implementation steps.
7. Preserve existing project structure unless there is a demonstrated reason to change it.
8. Do not overwrite or remove existing work without explaining the impact.
9. Keep assets, source files, configuration, and documentation organized and traceable.
10. Include verification steps with each meaningful implementation milestone.
11. Report build errors, test failures, missing assets, and unimplemented requirements honestly.
12. Do not claim that a feature works merely because code was written.

## 9.1 Recommended implementation cycle

For each approved feature:

**Design reference → Acceptance criteria → Implementation plan → Code change → Tests/build → Owner review → Decision log update**

Claude Code should not independently decide what the game ought to be. Its job is to implement the game that has been designed and approved.

---

# 10. What Must Be Recovered Before Detailed Production

The following canonical source material is missing from this handoff and must be copied in from the original Game Design Bible before Claude or Claude Code makes detailed creative or production decisions:

- [ ] Full game premise and synopsis
- [ ] Narrative structure and story progression
- [ ] Themes and intended emotional experience
- [ ] Protagonist identity, background, motivation, and arc
- [ ] Supporting characters and relationships
- [ ] World structure, locations, and rules
- [ ] Core gameplay loop
- [ ] Player actions and interaction systems
- [ ] Progression, challenge, failure, and reward systems
- [ ] Key mechanics and their intended meaning
- [ ] Tone, pacing, and content boundaries
- [ ] Intended player experience from beginning to end
- [ ] Any explicit exclusions, prohibitions, or “never” rules
- [ ] All numbered questions and approved answers, including the original wording for questions 31–33
- [ ] Open questions and decisions intentionally deferred

Do not interpret this checklist as a request to invent answers. It is a reconciliation checklist for the canonical source.

---

# 11. Starter Prompt for Claude

Paste this after adding the complete Game Design Bible and Visual Bible to the Claude project:

> You are joining the development of **Exchange Worlds** as a creative and production collaborator.
>
> First, read the supplied Game Design Bible, Visual Bible, and this handoff in full. The Game Design Bible is the canonical authority for narrative, themes, mechanics, tone, world structure, protagonist, and player experience. The Visual Bible translates that design into a visual identity and may not contradict it.
>
> The game is intended to be a compact 10–15 hour experience. Protect that scope.
>
> Do not invent missing canon. Separate confirmed decisions, proposals, and unresolved questions. If a source is incomplete or contradictory, identify the issue before proceeding.
>
> Your first task is to produce a **source reconciliation report** containing:
> 1. A concise summary of the game's established intent.
> 2. The confirmed pillars and non-negotiable constraints.
> 3. The core player experience and gameplay loop, using only supplied source material.
> 4. The narrative/world/protagonist facts that are explicitly established.
> 5. The visual direction that is explicitly established.
> 6. A list of unresolved or contradictory items.
> 7. A list of decisions that should not be reopened without a specific reason.
>
> Do not start implementation or create new canon during this first pass. Wait for the owner's direction after the reconciliation report.

---

# 12. Starter Prompt for Claude Code

Paste this when the design documentation has been added to the repository:

> You are the engineering agent for **Exchange Worlds**.
>
> Before writing code, inspect the repository and read its existing instructions and documentation. Read the Game Design Bible and Visual Bible. The Game Design Bible is the canonical functional and creative specification; the Visual Bible is the visual specification. Neither may be silently reinterpreted.
>
> The target is a compact 10–15 hour game. Do not expand scope or invent mechanics, story content, assets, or world details.
>
> Your first task is an **implementation-readiness audit only**:
> - Describe the current repository structure and technology stack.
> - Identify what is already implemented.
> - Map existing systems to the approved design requirements.
> - Identify missing systems, assets, documentation, and tooling.
> - Flag design ambiguities that block implementation.
> - Recommend a phased implementation plan that preserves the game's intended scope.
>
> Do not modify files during this audit. Do not select a new engine or framework unless the existing project requires a decision and the owner approves it. Report findings and wait for approval before making changes.

---

# 13. Handoff Integrity Note

This document is a **continuity and operating handoff**, not a replacement for the complete original Game Design Bible.

The only concrete game facts recoverable here are:
- The title is **Exchange Worlds**.
- It is intended to be a compact **10–15 hour** game.
- The Game Design Bible is canonical for narrative, themes, mechanics, tone, world structure, protagonist, and player experience.
- A separate Visual Bible is being developed and must not contradict the Game Design Bible.
- The project owner is preparing to move from foundational design toward asset creation and production.
- Three fragments from the original decision sequence are preserved in Section 6, but their question wording is missing.

Everything else must be sourced from the original canonical documents or approved by the owner. If the complete Game Design Bible is available, append it verbatim to this document or include it as a separate, clearly named source file. Do not allow this abbreviated handoff to supersede it.
