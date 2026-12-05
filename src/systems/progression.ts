// Growth (D-024, D-025 hypothesis, D-027, D-096; M7). Pure logic: hidden attributes gain points from events, and a thematic attribute raises a
// combat stat (Bible section 12: the two systems mirror each other). All numbers are PLACEHOLDER data. No DOM, no Babylon.
import type { ProgressionData, UnitDef } from '../content/types.ts';

/** Adds the named source's gains to the attributes, in place. Returns what was added (empty for an unknown source). */
export function gain(p: ProgressionData, attrs: Record<string, number>, source: string): Record<string, number> {
  const g = p.gains[source] ?? {};
  for (const [a, n] of Object.entries(g)) attrs[a] = (attrs[a] ?? 0) + n;
  return g;
}

/** A unit's stats with the mirrored attribute bonuses applied. */
export function withBonuses<T extends Omit<UnitDef, 'id'>>(p: ProgressionData, attrs: Record<string, number>, unit: T): T {
  const out = { ...unit };
  for (const [a, m] of Object.entries(p.mirror)) out[m.stat] = unit[m.stat] + Math.floor((attrs[a] ?? 0) * m.perPoint);
  return out;
}
