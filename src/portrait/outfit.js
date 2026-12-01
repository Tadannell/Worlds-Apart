// Story-driven outfit selection (D-066). The game switches a character's outfit as the story moves through settings, seasons and so on.
// This file holds only the MECHANISM. Which settings, seasons or story states exist, and which outfits they select, are UNCONFIRMED
// design content and live in data (see data/characters/PLACEHOLDER-outfit-schedule.json). State keys are arbitrary strings chosen by the game.
//
//   EWOutfit.resolve({ default:'street', rules:[{ outfit:'school', when:{ setting:'school' } }] }, { setting:'school', month:4 }, ['street','school'])  -> 'school'
//   when: every key must match. A value may be a scalar (equals), an array (any of), or { from, to } (inclusive numeric range).
//   The first matching rule wins. A rule naming an outfit not in `known` is skipped. No match -> schedule.default.
// The same id selects the dialogue body layers, the field sheet and the battle sheet (battle uses the outfit worn when the battle starts).
(function (root) {
  function match(want, have) {
    if (have === undefined) return false;
    if (Array.isArray(want)) return want.indexOf(have) >= 0;
    if (want && typeof want === 'object') return typeof have === 'number' && (want.from === undefined || have >= want.from) && (want.to === undefined || have <= want.to);
    return want === have;
  }
  function resolve(schedule, state, known) {
    state = state || {};
    const rules = (schedule && schedule.rules) || [];
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i]; if (known && known.indexOf(r.outfit) < 0) continue;
      const keys = Object.keys(r.when || {}); if (keys.length && keys.every((k) => match(r.when[k], state[k]))) return r.outfit;
    }
    return schedule && schedule.default;
  }
  root.EWOutfit = { resolve };
})(typeof window !== 'undefined' ? window : globalThis);
