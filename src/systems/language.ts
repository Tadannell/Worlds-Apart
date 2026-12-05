// Language progress (D-007 five stages, D-036 permanent, D-037 several growth sources). Pure functions over the saved number.
// progress is a float: its floor is the stage 0..maxLevel. Hidden from the player in the real game (D-024).
export const Language = {
  level(progress: number, maxLevel: number): number { return Math.min(maxLevel, Math.floor(progress)); },
  /** Progress never goes down (D-036): negative amounts are ignored. */
  add(progress: number, amount: number, maxLevel: number): number { return Math.min(maxLevel + 0.999, progress + Math.max(0, amount)); },
};
