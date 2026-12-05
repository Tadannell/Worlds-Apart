// PLACEHOLDER combat tuning. Owner-approved rules (D-072): party up to 3, speed order each round, flee 50% base +10% per failed attempt in the same battle,
// simple stats (HP, MP, Attack, Defense, Speed), damage = attack minus half defense with a small random spread. All numbers below are data and tunable.
// Defeat rules are owner-approved (D-084): a regular defeat costs 1 week and returns to a safe spot; a boss defeat allows a free retry or a reload.
// PLACEHOLDER (D-083, approved by the owner as placeholders): every stat value, the 10% spread, the defend rule (damage x0.5 until that unit's next turn), the encounter, and
// the identical companion stats (so no host is implied to be stronger). Skills and items are UNCONFIRMED. Nothing here is canon.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.combat = {
  flee: { base: 0.5, perFail: 0.1, max: 1 },
  damage: { spread: 0.1, min: 1, defendFactor: 0.5 },
  maxParty: 3,
  party: {
    protagonist: { name: 'Protagonist', hp: 40, mp: 10, atk: 9, def: 6, spd: 8 },
    'companion-cooking': { name: 'Cooking host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 },
    'companion-language-culture': { name: 'Language and Culture host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 },
    'companion-music': { name: 'Music host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 },
    'companion-athletics': { name: 'Athletics host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 },
    'companion-art': { name: 'Art host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 },
    'companion-drama': { name: 'Drama host', hp: 32, mp: 8, atk: 8, def: 5, spd: 7 }
  },
  enemies: {
    'placeholder-a': { name: 'Placeholder enemy A', hp: 28, atk: 8, def: 4, spd: 6 },
    'placeholder-b': { name: 'Placeholder enemy B', hp: 24, atk: 9, def: 3, spd: 9 }
  },
  // The single placeholder encounter (D-083) is now one named group so a map marker can start it (M6, D-095).
  safeSpot: { area: 'school', x: 10, y: 9, dir: 'up' },
  defeat: { regular: { weeksLost: 1 }, boss: { retryFree: true, reload: true } },
  // sample is winnable by the protagonist alone; pair is a harder two-enemy group (the party has no companions yet)
  encounters: { sample: ['placeholder-a'], pair: ['placeholder-a', 'placeholder-b'] }
};
