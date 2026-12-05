// node tests/core.test.ts — M1 core (D-070, D-087): calendar (D-076, D-080, D-083), world order, state, saves (D-069, D-073), game facade, rng.
// Matches the behaviour of the interim src/proto/systems.js, which tests/systems.test.js still covers.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadContent, ROOT } from './helpers/load-data.ts';
import { Calendar } from '../src/core/calendar.ts';
import { WorldOrder } from '../src/systems/world-order.ts';
import { createState, migrateState, STATE_VERSION } from '../src/core/state.ts';
import { canSave, createSaveStore, memoryStorage, parseRecord, SLOTS } from '../src/core/save.ts';
import { Game } from '../src/core/game.ts';
import { EventBus } from '../src/core/events.ts';
import { createRng } from '../src/core/rng.ts';

const C = loadContent(), L = C.calendar;

// --- calendar: 10 months x 4 weeks, never past the end ---
{
  const cal = Calendar.create(); let n = 0, months = 0;
  while (!Calendar.isOver(L, cal)) { const r = Calendar.advance(L, cal); n++; if (r.monthChanged) months++; }
  assert.equal(n, 40); assert.equal(months, 10); assert.equal(cal.done, 40);
  assert.deepEqual(Calendar.advance(L, cal), { over: true, monthChanged: false, weekChanged: false }); assert.equal(cal.done, 40);
  assert.equal(Calendar.season(L, { month: 6, week: 1, done: 0 }), 'warm'); assert.equal(Calendar.season(L, { month: 7, week: 1, done: 0 }), 'cold');
  assert.equal(Calendar.termLabel(L, { month: 4, week: 1, done: 0 }), 'Summer break');
}

// --- parity with the interim prototype (D-083): same answers week by week ---
{
  const require = createRequire(import.meta.url);
  const P = require(ROOT + '/src/proto/systems.js');
  const a = Calendar.create(), b = P.Calendar.create();
  while (!Calendar.isOver(L, a)) { assert.deepEqual(Calendar.advance(L, a), P.Calendar.advance(L, b)); assert.deepEqual({ ...a }, { ...b }); }
}

// --- world order: player picks inside each block; the last of a block is forced ---
function play(pick: (c: string[]) => string): string[] {
  const c = Calendar.create(), w = WorldOrder.create(), order: string[] = [];
  while (!Calendar.isOver(L, c)) {
    if (WorldOrder.needsChoice(L, c, w)) { const ch = WorldOrder.choices(L, c, w); WorldOrder.choose(L, c, w, ch.length === 1 ? ch[0] : pick(ch)); order.push(WorldOrder.current(c, w)!); }
    for (let i = 0; i < 4; i++) Calendar.advance(L, c);
  }
  return order;
}
{
  const o1 = play((c) => c[0]), o2 = play((c) => c[c.length - 1]);
  assert.equal(new Set(o1).size, 6); assert.deepEqual(o1.slice(0, 2).sort(), ['cooking', 'language-culture']);
  assert.notDeepEqual(o1, o2, "order is the player's choice");
  const c = Calendar.create(), w = WorldOrder.create();
  assert.equal(WorldOrder.needsChoice(L, c, w), false, 'month 1 has no world');
  for (let i = 0; i < 4; i++) Calendar.advance(L, c);
  assert.throws(() => WorldOrder.choose(L, c, w, 'music'), /not available/);
  WorldOrder.choose(L, c, w, 'cooking'); for (let i = 0; i < 4; i++) Calendar.advance(L, c);
  assert.equal(WorldOrder.ensure(L, c, w), 'language-culture');
}

// --- state and migrations ---
{
  const s = createState('school', { x: 10, y: 9 });
  assert.equal(s.version, STATE_VERSION); assert.deepEqual(s.world.pos, { area: 'school', x: 10, y: 9, dir: 'down' });
  assert.deepEqual(s.attributes, {}, 'no attribute formulas invented (D-025 is a hypothesis)');
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'state is plain JSON');
  assert.equal(migrateState({ ...s, version: STATE_VERSION + 1 }), null, 'a newer save is refused, not misread');
  assert.equal(migrateState({ version: 0 }), null); assert.equal(migrateState('x'), null);
}

// --- saves: 10 slots + autosave, blocked in battle, cutscenes and transitions ---
{
  assert.equal(SLOTS, 10);
  for (const m of ['explore', 'dialog', 'menu'] as const) assert(canSave(m));
  for (const m of ['battle', 'cutscene', 'transition'] as const) assert(!canSave(m));
  const store = createSaveStore(memoryStorage()), s = createState('school', { x: 1, y: 1 });
  assert.deepEqual(store.write(1, s, 'explore', 111, 'one'), { ok: true });
  s.language.progress = 9; assert.equal(store.read(1)!.state.language.progress, 0, 'saved state is a copy');
  assert.equal(store.read(1)!.label, 'one'); assert.equal(store.read(1)!.savedAt, 111);
  assert.equal(store.write(2, s, 'battle', 1).ok, false); assert.equal(store.read(2), null);
  assert.throws(() => store.write(0, s, 'explore', 1)); assert.throws(() => store.write(11, s, 'explore', 1)); assert.throws(() => store.read(1.5));
  assert.equal(store.list().length, 10); assert.equal(store.list().filter(Boolean).length, 1);
  store.autosave(s, 5); assert.equal(store.readAuto()!.state.language.progress, 9);
  const file = store.exportSlot(1)!; assert.deepEqual(store.importSlot(3, file), { ok: true }); assert.equal(store.read(3)!.label, 'one');
  assert.equal(store.importSlot(4, '{"nope":1}').ok, false); assert.equal(parseRecord('not json'), null);
  store.clear(1); assert.equal(store.read(1), null);
}

// --- game facade: week advance autosaves (D-069); load restores ---
{
  let t = 1000; const st = memoryStorage();
  const g = new Game(C, st, { area: 'school', now: () => t++ });
  const seen: string[] = []; g.events.on('week', (e) => seen.push(`${e.month}.${e.week}`)); g.events.on('saved', (e) => seen.push('saved:' + e.slot));
  g.advanceWeek(); assert.deepEqual(seen, ['1.2', 'saved:auto']); assert.equal(g.saves.readAuto()!.state.calendar.done, 1);
  g.setPosition(3, 4, 'left'); assert.equal(g.save(2, 'here').ok, true);
  g.mode = 'battle'; assert.equal(g.save(3).ok, false, 'no saving mid-battle'); g.mode = 'explore';
  g.setPosition(5, 5, 'up'); assert.equal(g.load(2), true); assert.deepEqual(g.state.world.pos, { area: 'school', x: 3, y: 4, dir: 'left' });
  assert.equal(g.load(9), false, 'empty slot');
  for (let i = 0; i < 3; i++) g.advanceWeek(); assert.equal(g.state.calendar.month, 2);
  for (let i = 0; i < 4; i++) g.advanceWeek(); assert.equal(g.state.calendar.month, 3);
  assert.equal(g.state.world.order.picked[2], undefined, 'month 2 still waits for the player');
}

// --- event bus and rng ---
{
  const bus = new EventBus<{ a: number }>(); let sum = 0; const off = bus.on('a', (n) => { sum += n; });
  bus.emit('a', 2); off(); bus.emit('a', 5); assert.equal(sum, 2);
  const r1 = createRng(42), r2 = createRng(42), xs = Array.from({ length: 5 }, () => r1.next());
  assert.deepEqual(xs, Array.from({ length: 5 }, () => r2.next()), 'same seed, same sequence');
  assert(xs.every((x) => x >= 0 && x < 1)); assert.notDeepEqual(xs, Array.from({ length: 5 }, () => createRng(43).next()));
}
// travel through a door (M4): input and saves pause during the transition, then the player is in the new area
{
  const g = new Game(C, memoryStorage(), { area: 'school' }), seen: string[] = [];
  g.events.on('area', (e) => seen.push(`${e.from}>${e.to}`));
  assert.equal(g.beginTravel(), true); assert.equal(g.mode, 'transition');
  assert.equal(canSave(g.mode), false, 'no saving mid-transition');
  assert.equal(g.beginTravel(), false, 'cannot start a second transition');
  assert.equal(g.arrive('nowhere', { x: 1, y: 1 }), false, 'unknown area refused');
  assert.equal(g.arrive('hobby', { x: 10, y: 9, dir: 'up' }), true);
  assert.deepEqual(g.state.world.pos, { area: 'hobby', x: 10, y: 9, dir: 'up' });
  assert.equal(g.mode, 'explore'); assert.equal(g.state.world.entered.hobby, true); assert.deepEqual(seen, ['school>hobby']);
}
console.log('core: ok');
