// The one serializable, versioned game state (D-070). Everything a save holds lives here; nothing else is saved.
// Shape follows docs/architecture/technical-architecture.md. Slots whose rules are UNCONFIRMED stay empty records:
// attribute pairings and formulas (D-025 is a hypothesis), exchange-quality measures (D-029), relationships, inventory.
import type { Dir, Spawn } from '../content/types.ts';
import { Calendar, type CalendarState } from './calendar.ts';
import { WorldOrder, type WorldOrderState } from '../systems/world-order.ts';

export const STATE_VERSION = 1;

export interface Position { area: string; x: number; y: number; dir: Dir }

export interface GameState {
  version: number;
  /** Which protagonist (D-051) and outfit key. Unset until a selection screen exists. */
  player: { protagonist: string | null; outfit: string | null };
  /** Permanent progress (D-036): overall stage 0..4 plus per-word unlock levels (D-034, D-035). */
  language: { progress: number; words: Record<string, number> };
  calendar: CalendarState;
  /** Hidden from the player (D-024). Named slots only; no formulas yet. */
  attributes: Record<string, number>;
  /** Hidden exchange-quality measures (D-029). UNCONFIRMED. */
  exchange: Record<string, number>;
  world: { flags: Record<string, boolean>; entered: Record<string, boolean>; order: WorldOrderState; pos: Position };
  /** Companion ids in the active party, max 3 with the protagonist (D-072, D-082). */
  party: string[];
  inventory: Record<string, number>;
  relationships: Record<string, number>;
  /** Seedable random source state (core/rng.ts). */
  rngSeed: number;
}

export function createState(area: string, start: Spawn, seed = 1): GameState {
  return {
    version: STATE_VERSION,
    player: { protagonist: null, outfit: null },
    language: { progress: 0, words: {} },
    calendar: Calendar.create(),
    attributes: {},
    exchange: {},
    world: { flags: {}, entered: {}, order: WorldOrder.create(), pos: { area, x: start.x, y: start.y, dir: start.dir ?? 'down' } },
    party: [],
    inventory: {},
    relationships: {},
    rngSeed: seed >>> 0,
  };
}

/** Upgrades an older saved state to STATE_VERSION, one step at a time. Returns null for unknown or newer versions. */
type Migration = (s: Record<string, unknown>) => Record<string, unknown>;
const MIGRATIONS: Record<number, Migration> = {
  // 1: (s) => ({ ...s, version: 2, newField: default }),   // add one entry per version bump
};

export function migrateState(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null;
  let s = raw as Record<string, unknown>;
  if (typeof s.version !== 'number') return null;
  let v: number = s.version;
  if (v > STATE_VERSION || v < 1) return null;
  while (v < STATE_VERSION) {
    const step = MIGRATIONS[v];
    if (!step) return null;
    s = step(s);
    v = s.version as number;
  }
  return s as unknown as GameState;
}
