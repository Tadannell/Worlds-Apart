// PLACEHOLDER growth numbers (D-096; the pairing idea is D-025, a HYPOTHESIS, illustrative only). Not canon, not final formulas.
// Attributes are hidden from the player (D-024); only the debug panel shows them. Gains happen once per event (D-027: growth via combat,
// hobby and relationships; only combat and puzzles exist so far). A thematic attribute mirrors a combat stat (Bible section 12).
// hub: where the player returns after completing a major opportunity (the calendar week advances and the game autosaves, D-069).
// The choice of "solving the sample puzzle" as that opportunity is a placeholder; what counts as a major opportunity is UNCONFIRMED.
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.progression = {
  attributes: { confidence: { kind: 'thematic' }, curiosity: { kind: 'thematic' } },
  mirror: { confidence: { stat: 'atk', perPoint: 0.5 }, curiosity: { stat: 'spd', perPoint: 0.25 } },
  gains: { puzzleSolved: { curiosity: 1 }, battleWon: { confidence: 1 } },
  hub: { area: 'school', x: 10, y: 9, dir: 'up' }
};
