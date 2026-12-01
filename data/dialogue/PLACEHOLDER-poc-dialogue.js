// PLACEHOLDER — proof-of-concept dialogue. Not canon. No real characters or story.
// `emo` on a node = the NPC's emotion for that line; `emo` on a choice = the emotion the protagonist FEELS when choosing it (D-057, D-058). Placeholder values.
// Token display rule (D-035), given the protagonist's language level L:
//   L >= token.lv      -> readable text
//   L == token.lv - 1  -> "..." (almost understood), only when token.lv >= 2
//   otherwise          -> unreadable glyphs
// Choices (D-006, D-038): choices needing more language than the player has show as "..." and cannot be picked;
// non-verbal choices (minLang 0) are always available, so staying limited is a legitimate route.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.dialogue = {
  speaker: "PLACEHOLDER STUDENT",
  nodes: {
    invite: {
      emo: "excited",
      cue: "(They smile, wave you over, and point down the hall.)",
      tokens: [
        { g: "△□",  t: "Hello!",         lv: 1 },
        { g: "○△□", t: "Do you want",    lv: 3 },
        { g: "◇○",  t: "to come to the", lv: 3 },
        { g: "□□△", t: "club",           lv: 2 },
        { g: "△◇",  t: "after class?",   lv: 3 }
      ],
      choices: ["nod", "yes", "full", "ask", "shake"]
    },
    ask_reply: {
      emo: "content",
      cue: "(They laugh and make a small circle with their hands.)",
      tokens: [
        { g: "◇△",  t: "It's hard",        lv: 2 },
        { g: "□○△", t: "to explain.",      lv: 3 },
        { g: "△△□", t: "Come and see!",    lv: 2 }
      ],
      choices: ["nod", "yes", "full", "shake"]
    },
    accept_gesture: {
      emo: "joy",
      cue: "(They beam and gesture toward the door on the far wall.)",
      tokens: [
        { g: "□△○", t: "Great!",                       lv: 1 },
        { g: "◇◇△", t: "This way",                     lv: 2 },
        { g: "○□",  t: "- the club room is down there.", lv: 3 }
      ],
      effects: ["acceptInvite"], end: true
    },
    accept_verbal: {
      emo: "joy",
      cue: "(They beam and gesture toward the door on the far wall.)",
      tokens: [
        { g: "□△○", t: "Great!",                        lv: 1 },
        { g: "◇◇△", t: "I'm glad you understood.",      lv: 3 },
        { g: "○□",  t: "The club room is down there.",  lv: 3 }
      ],
      effects: ["acceptInvite"], end: true
    },
    shake_reply: {
      emo: "content",
      cue: "(They shrug kindly and wave.)",
      tokens: [
        { g: "△□",  t: "OK!",                           lv: 1 },
        { g: "○◇△", t: "Come find me",                  lv: 3 },
        { g: "□△△", t: "if you change your mind.",      lv: 3 }
      ],
      end: true
    },
    after_accept: {
      emo: "content",
      cue: "(They point at the door and give a thumbs-up.)",
      tokens: [
        { g: "◇□△", t: "The door is open now.",         lv: 3 },
        { g: "△○",  t: "Go on!",                        lv: 1 }
      ],
      end: true
    }
  },
  // What the protagonist can say/do. minLang gates expression (D-006).
  choices: {
    nod:   { minLang: 0, emo: "content",  label: "(Nod and smile.)",                     next: "accept_gesture" },
    yes:   { minLang: 2, emo: "excited",  label: "Yes. Club. Yes!",                      next: "accept_verbal" },
    full:  { minLang: 3, emo: "moved",    label: "Yes, I'd like to see the club!",       next: "accept_verbal" },
    ask:   { minLang: 3, emo: "curious",  label: "What do you do in the club?",          next: "ask_reply" },
    shake: { minLang: 0, emo: "worried",  label: "(Shake your head, unsure.)",           next: "shake_reply" }
  },
  narration: {
    orb: "PLACEHOLDER. A hobby world's puzzles, enemies and climax would live here (D-045, D-046).",
    lockedDoor: "(The door doesn't open.)",
    levelUp: "(Some of it is starting to make sense.)"
  }
};
