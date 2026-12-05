// Saves (D-069, D-073): 10 manual slots plus an automatic save each time the week advances.
// Saving is blocked during battle, cutscenes and transitions (D-073, D-083). Format: versioned JSON with migrations (D-070).
// Storage is browser localStorage in the game and an in-memory store in tests; export/import gives the player a file copy.
import { migrateState, STATE_VERSION, type GameState } from './state.ts';

export interface KeyValueStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

/** Runtime mode of the session. Not saved. */
export type Mode = 'explore' | 'dialog' | 'menu' | 'battle' | 'cutscene' | 'transition' | 'puzzle';

export interface SaveRecord { format: number; savedAt: number; label: string; state: GameState }
export type WriteResult = { ok: true } | { ok: false; reason: string };

export const SLOTS = 10;
const FORMAT = 1; // version of the record envelope; the state carries its own version
const BLOCKED: readonly Mode[] = ['battle', 'cutscene', 'transition'];

export function canSave(mode: Mode): boolean { return !BLOCKED.includes(mode); }

export function memoryStorage(): KeyValueStorage {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
}

const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

/** Parses a record from JSON. Returns null if it is unreadable, from an unknown format, or its state cannot be migrated. */
export function parseRecord(json: string | null): SaveRecord | null {
  if (!json) return null;
  try {
    const r = JSON.parse(json);
    if (!r || r.format !== FORMAT) return null;
    const state = migrateState(r.state);
    return state ? { format: FORMAT, savedAt: Number(r.savedAt) || 0, label: String(r.label ?? ''), state } : null;
  } catch {
    return null;
  }
}

export function createSaveStore(storage: KeyValueStorage, key = 'ew-save') {
  const slotKey = (i: number) => {
    if (!Number.isInteger(i) || i < 1 || i > SLOTS) throw new Error('slot must be 1..' + SLOTS);
    return `${key}:slot${i}`;
  };
  const record = (state: GameState, now: number, label: string): string => {
    if (state.version !== STATE_VERSION) throw new Error('refusing to save a state of version ' + state.version);
    return JSON.stringify({ format: FORMAT, savedAt: now, label, state: clone(state) });
  };
  return {
    read: (i: number) => parseRecord(storage.getItem(slotKey(i))),
    readAuto: () => parseRecord(storage.getItem(`${key}:auto`)),
    list: () => Array.from({ length: SLOTS }, (_, i) => parseRecord(storage.getItem(slotKey(i + 1)))),
    write(i: number, state: GameState, mode: Mode, now: number, label = ''): WriteResult {
      const k = slotKey(i);
      if (!canSave(mode)) return { ok: false, reason: 'blocked in ' + mode };
      storage.setItem(k, record(state, now, label));
      return { ok: true };
    },
    /** The weekly autosave (D-069). Not subject to the mode block: the week only advances outside battle and cutscenes. */
    autosave(state: GameState, now: number, label = ''): WriteResult {
      storage.setItem(`${key}:auto`, record(state, now, label));
      return { ok: true };
    },
    clear: (i: number) => storage.removeItem(slotKey(i)),
    /** A copy the player can keep as a file. */
    exportSlot(i: number): string | null { return storage.getItem(slotKey(i)); },
    importSlot(i: number, json: string): WriteResult {
      const k = slotKey(i);
      const r = parseRecord(json);
      if (!r) return { ok: false, reason: 'not a readable save file' };
      storage.setItem(k, record(r.state, r.savedAt, r.label));
      return { ok: true };
    },
  };
}
export type SaveStore = ReturnType<typeof createSaveStore>;
