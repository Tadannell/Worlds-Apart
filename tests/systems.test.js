// node tests/systems.test.js — prototype systems (D-083): calendar and world order (D-076, D-080), saves (D-069, D-073), battle (D-068, D-072).
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['data/calendar/PLACEHOLDER-calendar-layout.js', 'data/worlds/world-roster.js', 'data/enemies/PLACEHOLDER-combat-tuning.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const S = require(path.join(root, 'src/proto/systems.js')), D = JSON.parse(JSON.stringify(ctx.window.EW_DATA)), { Calendar, Worlds, Save, Battle } = S;

// --- layout matches D-076 / D-080 ---
const L = D.calendar, slots = L.months.map((m) => m.slot);
assert.strictEqual(L.months.length, 10); assert.strictEqual(slots[0], 'settling'); assert.strictEqual(slots.filter((s) => s === 'world').length, 6);
assert.deepStrictEqual(L.months.filter((m) => m.block === 'A').map((m) => m.n), [2, 3]); assert.deepStrictEqual(L.months.filter((m) => m.block === 'B').map((m) => m.n), [5, 6, 7, 8]);
assert.strictEqual(slots[3], 'festival'); assert.strictEqual(slots[9], 'finale');
const all = L.blocks.A.concat(L.blocks.B).sort(); assert.deepStrictEqual(all, Object.keys(D.roster).sort(), 'six worlds, each in exactly one block');
assert.deepStrictEqual(L.blocks.A.slice().sort(), ['cooking', 'language-culture'], 'first block per D-080');
assert(Object.keys(D.roster).every((id) => D.roster[id].block === (L.blocks.A.includes(id) ? 'A' : 'B')));
assert(!/january|february|april|japan/i.test(JSON.stringify(L)), 'no real month or country names (D-043, D-003)');

// --- calendar: 4 weeks per month, one opportunity = one week ---
let cal = Calendar.create(), n = 0, monthChanges = 0; while (!Calendar.isOver(L, cal)) { const r = Calendar.advance(L, cal); n++; if (r.monthChanged) monthChanges++; }
assert.strictEqual(n, 40); assert.strictEqual(monthChanges, 10); assert.strictEqual(cal.done, 40); assert.strictEqual(Calendar.advance(L, cal).over, true); assert.strictEqual(cal.done, 40, 'no advance past the end');
cal = Calendar.create(); for (let i = 0; i < 3; i++) Calendar.advance(L, cal); assert.deepStrictEqual([cal.month, cal.week], [1, 4]); Calendar.advance(L, cal); assert.deepStrictEqual([cal.month, cal.week], [2, 1]);
assert.strictEqual(Calendar.season(L, { month: 6, week: 1 }), 'warm'); assert.strictEqual(Calendar.season(L, { month: 7, week: 1 }), 'cold'); assert.strictEqual(Calendar.termLabel(L, { month: 4, week: 1 }), 'Summer break');

// --- worlds: player picks the order inside each block; every world is used once ---
function play(pick) { // pick(choices) -> id; returns picked order
  const c = Calendar.create(), w = Worlds.create(), order = [];
  while (!Calendar.isOver(L, c)) { if (Worlds.needsChoice(L, c, w)) { const ch = Worlds.choices(L, c, w); Worlds.choose(L, c, w, ch.length === 1 ? ch[0] : pick(ch)); order.push(Worlds.current(c, w)); } for (let i = 0; i < 4; i++) Calendar.advance(L, c); }
  return order;
}
const o1 = play((ch) => ch[0]), o2 = play((ch) => ch[ch.length - 1]);
assert.strictEqual(o1.length, 6); assert.strictEqual(new Set(o1).size, 6); assert.deepStrictEqual(o1.slice(0, 2).sort(), ['cooking', 'language-culture']); assert.deepStrictEqual(o1.slice(2).sort(), ['art', 'athletics', 'drama', 'music']);
assert.notDeepStrictEqual(o1, o2, 'order is the player\'s choice');
{ const c = Calendar.create(), w = Worlds.create(); assert.strictEqual(Worlds.needsChoice(L, c, w), false, 'month 1 has no world'); assert.throws(() => Worlds.choose(L, c, w, 'cooking'));
  for (let i = 0; i < 4; i++) Calendar.advance(L, c); assert.deepStrictEqual(Worlds.choices(L, c, w).sort(), ['cooking', 'language-culture']); assert.throws(() => Worlds.choose(L, c, w, 'music'), /not available/);
  Worlds.choose(L, c, w, 'cooking'); assert.strictEqual(Worlds.needsChoice(L, c, w), false); for (let i = 0; i < 4; i++) Calendar.advance(L, c); assert.strictEqual(Worlds.ensure(L, c, w), 'language-culture', 'the last world of a block is forced'); }

// --- saves: 10 slots plus autosave, blocked in battle and cutscenes ---
assert.strictEqual(Save.SLOTS, 10); assert(Save.canSave('explore') && Save.canSave('dialog') && Save.canSave('menu')); assert(!Save.canSave('battle') && !Save.canSave('cutscene'));
const st = Save.memoryStorage(), sv = Save.create(st), snap = { cal: { month: 3, week: 2, done: 9 }, lang: 1.5, flags: { x: true } };
assert.strictEqual(sv.write(1, snap, 'explore', 111).ok, true); snap.lang = 9; assert.strictEqual(sv.read(1).state.lang, 1.5, 'snapshot is copied, not shared');
assert.strictEqual(sv.write(2, snap, 'battle', 112).ok, false); assert.strictEqual(sv.read(2), null);
assert.throws(() => sv.write(0, snap, 'explore', 1)); assert.throws(() => sv.write(11, snap, 'explore', 1)); assert.throws(() => sv.read(1.5));
sv.autosave(snap, 200); assert.strictEqual(sv.readAuto().savedAt, 200); assert.strictEqual(sv.read(1).savedAt, 111, 'autosave never overwrites a slot'); assert.strictEqual(sv.list().length, 10);
st.setItem('ew-proto-save:slot3', '{bad json'); assert.strictEqual(sv.read(3), null, 'corrupt save reads as empty'); st.setItem('ew-proto-save:slot4', JSON.stringify({ version: 99, state: {} })); assert.strictEqual(sv.read(4), null, 'unknown version is rejected');
sv.clear(1); assert.strictEqual(sv.read(1), null);

// --- battle ---
const T = D.combat; assert.deepStrictEqual([T.flee.base, T.flee.perFail, T.maxParty], [0.5, 0.1, 3], 'D-072 values');
const P = (id) => Object.assign({ id }, T.party[id]), E = (id) => Object.assign({ id }, T.enemies[id]);
const seq = (...v) => { let i = 0; return () => v[Math.min(i++, v.length - 1)]; };
let b = Battle.create({ party: [P('protagonist'), P('companion-music')], enemies: [E('placeholder-a'), E('placeholder-b')], tuning: T, rng: () => 0.5 });
assert.deepStrictEqual(Battle.order(b.units).map((u) => u.id), ['placeholder-b', 'protagonist', 'companion-music', 'placeholder-a'], 'speed order: 9, 8, 7, 6');
assert.strictEqual(Battle.current(b).id, 'placeholder-b', 'fastest acts first (speed 9)');
assert.throws(() => Battle.create({ party: [1, 2, 3, 4].map((i) => P('protagonist')), enemies: [], tuning: T }), /party must be/);
// damage = attack - floor(defense/2); spread 0 at rng 0.5; defend halves
let a0 = { atk: 9 }, t0 = { def: 5, defending: false }; assert.strictEqual(Battle.damage(b, a0, t0), 7); t0.defending = true; assert.strictEqual(Battle.damage(b, a0, t0), 3);
assert.strictEqual(Battle.damage({ rng: () => 0, T }, a0, { def: 5 }), Math.round(7 * 0.9)); assert.strictEqual(Battle.damage({ rng: () => 1, T }, a0, { def: 5 }), Math.round(7 * 1.1)); assert.strictEqual(Battle.damage(b, { atk: 1 }, { def: 99 }), 1, 'minimum damage');
// enemies auto-act, then it is the party's turn; flee chance grows 50 -> 60 -> 70 and caps at 100
Battle.auto(b); assert.strictEqual(Battle.current(b).side, 'party'); assert.strictEqual(Battle.fleeChance(b), 0.5);
b = Battle.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: seq(0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 0.9) });
const chances = []; for (let i = 0; i < 6; i++) { while (Battle.current(b).side !== 'party') Battle.auto(b); chances.push(Battle.fleeChance(b)); Battle.act(b, { type: 'flee' }); if (b.over) break; }
assert.deepStrictEqual(chances.slice(0, 4).map((c) => Math.round(c * 100)), [50, 60, 70, 80]); assert(b.fleeFails >= 4);
b = Battle.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: seq(0.49) }); while (Battle.current(b).side !== 'party') Battle.auto(b);
Battle.act(b, { type: 'flee' }); assert.strictEqual(b.over, 'fled'); assert.strictEqual(Battle.current(b), null);
b = Battle.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); // flee roll 0.5 is not < 0.5, so it fails
while (Battle.current(b).side !== 'party') Battle.auto(b); Battle.act(b, { type: 'flee' }); assert.strictEqual(b.over, null); assert.strictEqual(b.fleeFails, 1); assert.strictEqual(b.log[b.log.length - 1].ok, false);
assert.throws(() => Battle.act(b, { type: 'skill' }), /UNCONFIRMED/); assert.throws(() => Battle.act(b, { type: 'item' }), /UNCONFIRMED/);
// win and lose
b = Battle.create({ party: [P('protagonist'), P('companion-art')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); let g = 60;
while (!b.over && g--) { Battle.auto(b); if (b.over) break; Battle.act(b, { type: 'attack', target: Battle.targets(b, Battle.current(b))[0].idx }); }
assert.strictEqual(b.over, 'win'); assert(b.units.filter((u) => u.side === 'enemy').every((u) => !u.alive));
b = Battle.create({ party: [Object.assign(P('protagonist'), { hp: 1, spd: 1, def: 0 })], enemies: [Object.assign(E('placeholder-b'), { hp: 999 })], tuning: T, rng: () => 0.5 }); Battle.auto(b); assert.strictEqual(b.over, 'lose');
{ const bb = Battle.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 }); while (Battle.current(bb).side !== 'party') Battle.auto(bb); assert.throws(() => Battle.act(bb, { type: 'attack', target: 0 }), /bad target/, 'cannot attack your own side'); assert.throws(() => Battle.act(bb, { type: 'attack', target: 99 }), /bad target/); }
// dead units are skipped and a new round re-sorts
b = Battle.create({ party: [P('protagonist'), P('companion-art')], enemies: [E('placeholder-a'), E('placeholder-b')], tuning: T, rng: () => 0.5 }); const r0 = b.round; g = 40;
while (!b.over && g-- && b.round === r0) { Battle.auto(b); if (b.over || b.round !== r0) break; Battle.act(b, { type: 'defend' }); } assert.strictEqual(b.round, r0 + 1, 'a new round starts after everyone acted');
// defeat (D-084): regular costs a week, boss allows a free retry or a reload
{ const mkLose = (boss) => { const x = Battle.create({ party: [Object.assign(P('protagonist'), { hp: 1, spd: 1, def: 0 })], enemies: [Object.assign(E('placeholder-b'), { hp: 999 })], tuning: T, rng: () => 0.5, boss }); Battle.auto(x); return x; };
  assert.deepStrictEqual(Battle.defeat(mkLose(false)), { kind: 'regular', weeksLost: 1, retry: false, reload: false });
  assert.deepStrictEqual(Battle.defeat(mkLose(true)), { kind: 'boss', weeksLost: 0, retry: true, reload: true });
  assert.strictEqual(Battle.defeat(Battle.create({ party: [P('protagonist')], enemies: [E('placeholder-a')], tuning: T, rng: () => 0.5 })), null, 'no defeat while the fight is on'); }
console.log('systems checks passed');
