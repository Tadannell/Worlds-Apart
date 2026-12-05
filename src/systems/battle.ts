// Battle (D-011, D-068, D-072, D-083, D-084; M6). Classic turn-based: every round each living unit acts once, fastest first (speed order),
// choosing attack, defend or flee. Skills and items are UNCONFIRMED and refused. Pure logic: no DOM, no Babylon.
// Ported from the interim src/proto/systems.js with the same rules and numbers (all tunable data, PLACEHOLDER).
import type { CombatData, UnitDef } from '../content/types.ts';

export type Side = 'party' | 'enemy';
export interface Unit extends UnitDef { side: Side; idx: number; hpMax: number; alive: boolean; defending: boolean; mp: number }
export type Action = { type: 'attack'; target: number } | { type: 'defend' } | { type: 'flee' } | { type: 'skill' | 'item' };
export type LogEntry =
  | { t: 'attack'; actor: number; target: number; dmg: number; down: boolean }
  | { t: 'defend'; actor: number }
  | { t: 'flee'; actor: number; ok: boolean; chance: number };
export type Outcome = 'win' | 'lose' | 'fled';

export interface Battle {
  units: Unit[];
  T: CombatData;
  boss: boolean;
  rng: () => number;
  round: number;
  queue: Unit[];
  at: number;
  fleeFails: number;
  over: Outcome | null;
  log: LogEntry[];
}

export function create(o: { party: UnitDef[]; enemies: UnitDef[]; tuning: CombatData; rng: () => number; boss?: boolean }): Battle {
  const T = o.tuning;
  if (o.party.length < 1 || o.party.length > T.maxParty) throw new Error('party must be 1..' + T.maxParty);
  const mk = (u: UnitDef, side: Side, idx: number): Unit => ({ mp: 0, ...u, side, idx, hpMax: u.hp, alive: true, defending: false });
  const units = [...o.party.map((u, i) => mk(u, 'party', i)), ...o.enemies.map((u, i) => mk(u, 'enemy', o.party.length + i))];
  const b: Battle = { units, T, boss: !!o.boss, rng: o.rng, round: 0, queue: [], at: 0, fleeFails: 0, over: null, log: [] };
  newRound(b);
  return b;
}

/** Living units, fastest first; ties go to the party, then to the earlier unit. */
export const order = (units: Unit[]): Unit[] =>
  units.filter((u) => u.alive).sort((a, c) => (c.spd - a.spd) || (a.side === c.side ? 0 : a.side === 'party' ? -1 : 1) || (a.idx - c.idx));

function newRound(b: Battle): void { b.round++; b.queue = order(b.units); b.at = 0; arm(b); }
function arm(b: Battle): void { const u = b.queue[b.at]; if (u) u.defending = false; }

export const current = (b: Battle): Unit | null => (b.over ? null : b.queue[b.at] ?? null);
export const fleeChance = (b: Battle): number => Math.min(b.T.flee.max, b.T.flee.base + b.T.flee.perFail * b.fleeFails);
export const targets = (b: Battle, actor: Unit): Unit[] => b.units.filter((u) => u.alive && u.side !== actor.side);

/** Attack minus half the target's defense, a small random spread, a minimum, halved against a defender (D-072). */
export function damage(b: Pick<Battle, 'rng' | 'T'>, a: { atk: number }, t: { def: number; defending?: boolean }): number {
  const base = Math.max(0, a.atk - Math.floor(t.def / 2)), s = 1 + (b.rng() * 2 - 1) * b.T.damage.spread;
  let d = Math.max(b.T.damage.min, Math.round(base * s));
  if (t.defending) d = Math.max(b.T.damage.min, Math.floor(d * b.T.damage.defendFactor));
  return d;
}

export function act(b: Battle, action: Action): Battle {
  if (b.over) return b;
  const a = current(b);
  if (!a) return b;
  if (action.type === 'attack') {
    const t = b.units.find((u) => u.idx === action.target);
    if (!t || !t.alive || t.side === a.side) throw new Error('bad target');
    const d = damage(b, a, t);
    t.hp = Math.max(0, t.hp - d);
    if (t.hp === 0) t.alive = false;
    b.log.push({ t: 'attack', actor: a.idx, target: t.idx, dmg: d, down: !t.alive });
  } else if (action.type === 'defend') {
    a.defending = true; b.log.push({ t: 'defend', actor: a.idx });
  } else if (action.type === 'flee') {
    if (a.side !== 'party') throw new Error('only the party can flee');
    const c = fleeChance(b), ok = b.rng() < c;
    b.log.push({ t: 'flee', actor: a.idx, ok, chance: c });
    if (ok) { b.over = 'fled'; return b; }
    b.fleeFails++;
  } else throw new Error('UNCONFIRMED action: ' + action.type + ' (skills and items are not designed yet)');
  if (!b.units.some((u) => u.side === 'enemy' && u.alive)) { b.over = 'win'; return b; }
  if (!b.units.some((u) => u.side === 'party' && u.alive)) { b.over = 'lose'; return b; }
  do { b.at++; } while (b.at < b.queue.length && !b.queue[b.at].alive);
  if (b.at >= b.queue.length) newRound(b); else arm(b);
  return b;
}

/** D-084: what a lost battle means depends on whether it was a boss fight. null while the fight is on or not lost. */
export function defeat(b: Battle): { kind: 'regular' | 'boss'; weeksLost: number; retry: boolean; reload: boolean } | null {
  if (b.over !== 'lose') return null;
  return b.boss
    ? { kind: 'boss', weeksLost: 0, retry: !!b.T.defeat.boss.retryFree, reload: !!b.T.defeat.boss.reload }
    : { kind: 'regular', weeksLost: b.T.defeat.regular.weeksLost, retry: false, reload: false };
}

/** The enemy acts once if it is an enemy's turn (the UI calls this on a short timer so the log can be read). Returns true if it acted. */
export function enemyStep(b: Battle): boolean {
  const a = current(b);
  if (!a || a.side !== 'enemy') return false;
  const ts = targets(b, a);
  act(b, { type: 'attack', target: ts[Math.floor(b.rng() * ts.length)].idx });
  return true;
}

/** Lets enemies act until it is a party member's turn or the fight is over. */
export function auto(b: Battle): Battle {
  for (let guard = 50; guard > 0 && enemyStep(b); guard--) { /* each step is one enemy action */ }
  return b;
}
