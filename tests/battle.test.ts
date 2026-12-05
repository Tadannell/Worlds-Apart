// node tests/battle.test.ts — M6 battle (D-011, D-068, D-072, D-083, D-084). Same rules and numbers as the retired prototype, now in TypeScript.
import assert from 'node:assert/strict';
import { loadContent } from './helpers/load-data.ts';
import * as BT from '../src/systems/battle.ts';
import { Game } from '../src/core/game.ts';
import { memoryStorage } from '../src/core/save.ts';

const C = loadContent(), T = C.combat;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const B: any = BT; // the rules tests poke at units and call with deliberately bad input, so they use the untyped view
assert.deepEqual([T.flee.base, T.flee.perFail, T.maxParty], [0.5, 0.1, 3], 'D-072 values');
const P = (id: string): any => Object.assign({ id }, T.party[id]), E = (id: string): any => Object.assign({ id }, T.enemies[id]);
const seq = (...v: number[]) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };
let b: any = B.create({ party: [P('protagonist'), P('companion-music')], enemies: [E('placeholder-a'), E('placeholder-b')], tuning: T, rng: () => 0.5 });
assert.deepEqual(B.order(b.units).map((u: any) => u.id), ['placeholder-b', 'protagonist', 'companion-music', 'placeholder-a'], 'speed order: 9, 8, 7, 6');
assert.equal(B.current(b).id, 'placeholder-b', 'fastest acts first (speed 9)');
assert.throws(() => B.create({ party: [1, 2, 3, 4].map(() => P('protagonist')), enemies: [], tuning: T, rng: () => 0.5 }), /party must be/);
// damage = attack - floor(defense/2); spread 0 at rng 0.5; defend halves
let a0: any = { atk: 9 }, t0: any = { def: 5, defending: false }; assert.equal(B.damage(b, a0, t0), 7); t0.defending = true; assert.equal(B.damage(b, a0, t0), 3);
assert.equal(B.damage({ rng: () => 0, T }, a0, { def: 5 }), Math.round(7 * 0.9)); assert.equal(B.damage({ rng: () => 1, T }, a0, { def: 5 }), Math.round(7 * 1.1)); assert.equal(B.damage(b, { atk: 1 }, { def: 99 }), 1, 'minimum damage');
// enemies auto-act, then it is the party's turn; flee chance grows 50 -> 60 -> 70 and caps at 100
B.auto(b); assert.equal(B.current(b).side, 'party'); assert.equal(B.fleeChance(b), 0.5);
b = B.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: seq(0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9) });
const chances: number[] = []; for (let i = 0; i < 6; i++) { while (B.current(b).side !== 'party') B.auto(b); chances.push(B.fleeChance(b)); B.act(b, { type: 'flee' }); if (b.over) break; }
assert.deepEqual(chances.slice(0, 4).map((c) => Math.round(c * 100)), [50, 60, 70, 80]); assert(b.fleeFails >= 4);
b = B.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: seq(0.49) }); while (B.current(b).side !== 'party') B.auto(b);
B.act(b, { type: 'flee' }); assert.equal(b.over, 'fled'); assert.equal(B.current(b), null);
b = B.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); // flee roll 0.5 is not < 0.5, so it fails
while (B.current(b).side !== 'party') B.auto(b); B.act(b, { type: 'flee' }); assert.equal(b.over, null); assert.equal(b.fleeFails, 1); assert.equal(b.log[b.log.length - 1].ok, false);
assert.throws(() => B.act(b, { type: 'skill' }), /UNCONFIRMED/); assert.throws(() => B.act(b, { type: 'item' }), /UNCONFIRMED/);
// win and lose
b = B.create({ party: [P('protagonist'), P('companion-art')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); let g = 60;
while (!b.over && g--) { B.auto(b); if (b.over) break; B.act(b, { type: 'attack', target: B.targets(b, B.current(b))[0].idx }); }
assert.equal(b.over, 'win'); assert(b.units.filter((u: any) => u.side === 'enemy').every((u: any) => !u.alive));
b = B.create({ party: [Object.assign(P('protagonist'), { hp: 1, spd: 1, def: 0 })], enemies: [Object.assign(E('placeholder-b'), { hp: 999 })], tuning: T, rng: () => 0.5 }); B.auto(b); assert.equal(b.over, 'lose');
{ const bb = B.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); while (B.current(bb).side !== 'party') B.auto(bb); assert.throws(() => B.act(bb, { type: 'attack', target: 0 }), /bad target/, 'cannot attack your own side'); assert.throws(() => B.act(bb, { type: 'attack', target: 99 }), /bad target/); }
// dead units are skipped and a new round re-sorts
b = B.create({ party: [P('protagonist'), P('companion-art')], enemies: [E('placeholder-a'), E('placeholder-b')], tuning: T, rng: () => 0.5 }); const r0 = b.round; g = 40;
while (!b.over && g-- && b.round === r0) { B.auto(b); if (b.over || b.round !== r0) break; B.act(b, { type: 'defend' }); } assert.equal(b.round, r0 + 1, 'a new round starts after everyone acted');
// defeat (D-084): regular costs a week, boss allows a free retry or a reload
{ const mkLose = (boss: boolean) => { const x = B.create({ party: [Object.assign(P('protagonist'), { hp: 1, spd: 1, def: 0 })], enemies: [Object.assign(E('placeholder-b'), { hp: 999 })], tuning: T, rng: () => 0.5, boss }); B.auto(x); return x; };
  assert.deepEqual(B.defeat(mkLose(false)), { kind: 'regular', weeksLost: 1, retry: false, reload: false });
  assert.deepEqual(B.defeat(mkLose(true)), { kind: 'boss', weeksLost: 0, retry: true, reload: true });
  assert.equal(B.defeat(B.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 })), null, 'no defeat while the fight is on'); }
// through the Game facade (D-084): a win or a flee changes nothing else; a regular defeat costs a week and returns to the safe spot
const mk = () => { const g = new Game(C, memoryStorage(), { area: 'school' }); g.arrive('hobby', { x: 10, y: 9 }); return g; };
{
  const g = mk(), seen: string[] = [];
  g.events.on('battle', (e) => seen.push(e.open ? 'open' : String(e.outcome)));
  assert.equal(g.beginBattle('nope'), false);
  assert.equal(g.beginBattle('sample'), true); assert.equal(g.mode, 'battle'); assert.equal(g.beginBattle('sample'), false);
  assert.equal(g.saves.write(1, g.state, g.mode, 1).ok, false, 'no saving in battle');
  let guard = 80;
  while (!g.battle!.over && guard--) { g.battleEnemyStep(); if (g.battle!.over) break; const cur = BT.current(g.battle!)!; g.battleAct({ type: 'attack', target: BT.targets(g.battle!, cur)[0].idx }); }
  assert.equal(g.battle!.over, 'win'); g.endBattle();
  assert.equal(g.mode, 'explore'); assert.equal(g.state.world.pos.area, 'hobby'); assert.deepEqual(seen, ['open', 'win']);
}
{
  const g = mk(), week0 = `${g.state.calendar.month}:${g.state.calendar.week}`;
  g.beginBattle('sample'); g.battle!.units[0].hp = 1; g.battle!.units[0].def = 0; // a hopeless fight
  let guard = 80; while (!g.battle!.over && guard--) { g.battleEnemyStep(); if (g.battle!.over) break; g.battleAct({ type: 'defend' }); }
  assert.equal(g.battle!.over, 'lose'); g.endBattle();
  assert.deepEqual(g.state.world.pos, { area: 'school', x: 10, y: 9, dir: 'up' }, 'returned to the safe spot');
  assert.notEqual(`${g.state.calendar.month}:${g.state.calendar.week}`, week0, 'a week passed');
  assert.equal(g.mode, 'explore');
}

console.log('battle: ok');
