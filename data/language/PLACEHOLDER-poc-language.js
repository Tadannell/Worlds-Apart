// PLACEHOLDER — proof-of-concept data only. Not canon.
// Implements: D-007 (five stages), D-035 (display changes with proficiency), D-034 (light designed vocabulary: glyphs only here),
// D-036 (progress is permanent), D-037 (growth from several sources; tuning values below are PLACEHOLDER).
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.language = {
  // D-007: completely foreign -> recognizable words -> simple phrases -> conversational -> advanced
  levels: ["Foreign", "Words", "Phrases", "Conversational", "Advanced"],
  maxLevel: 4,
  // PLACEHOLDER growth tuning (D-037). Hidden from the player in the real game (D-024).
  growth: { conversation: 0.4, acceptedInvitation: 0.3, firstWorldEntry: 0.3, puzzleSolved: 0.3 },
  // PLACEHOLDER note shown once when the stage rises (D-089)
  // PLACEHOLDER note shown when a puzzle is solved (D-094)
  puzzleSolvedNote: '(Something clicks into place.)',
  levelUpNote: '(Some of it is starting to make sense.)'
};
