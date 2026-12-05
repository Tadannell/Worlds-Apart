// node tests/progression.test.ts — M7 growth and return (D-024, D-025 hypothesis, D-027, D-069, D-096): hidden attribute gains, mirrored combat stats,
// completing the placeholder major opportunity returns to the hub, advances the week and autosaves.
import assert from 'node:assert/strict';
import { loadContent, loadPuzzles, loadRaw, loadScenes } from './helpers/load-data.ts';
import { validateContent } from '../src/content/validate.ts';
import { gain, withBonuses } from '../src/systems/progression.ts';
import { Game } from '../src/core/game.ts';
import { memoryStorage } from '../src/core/save.ts';
import * as B from '../src/systems/battle.ts';

const C = loadContent(), P = C.progression;

// pure: gains add up, unknown sources add nothing, mirrored stats round down
const attrs: Record<string, number> = {};
assert.deepEqual(gain(P, attrs, 'battleWon'), { confidence: 1 }); gain(P, attrs, 'battleWon'); gain(P, attrs, 'nonsense');
assert.deepEqual(attrs, { confidence: 2 });
const base = C.combat.party.protagonist;
assert.equal(withBonuses(P, attrs, base).atk, base.atk + 1, '2 points x 0.5');
assert.equal(withBonuses(P, { confidence: 1 }, base).atk, base.atk, '1 point x 0.5 rounds down');
assert.equal(withBonuses(P, {}, base).spd, base.spd);

// through the Game: a first puzzle solve gains curiosity; returning to the hub advances the week once and autosaves
const g = new Game(C, memoryStorage(), { area: 'school' }), seen: string[] = [];
g.events.on('returned', (e) => seen.push(`${e.month}:${e.week}`));
g.arrive('hobby', { x: 10, y: 9 });
const week0 = g.state.calendar.week, puzzleId = Object.values(C.puzzles)[0].id;
assert.equal(g.beginPuzzle(puzzleId), true);
g.puzzle!.sel = g.puzzle!.puzzle.order.indexOf(g.puzzle!.puzzle.answer);
assert.equal(g.puzzleConfirm(), 'correct'); assert.equal(g.state.attributes.curiosity, 1);
let first: boolean | undefined; g.events.on('puzzle', (e) => { if (!e.open) first = e.first; });
assert.equal(g.puzzleConfirm(), 'leave'); assert.equal(first, true, 'the first solve counts as a completed opportunity');
assert.equal(g.beginTravel(), true); g.returnToHub();
assert.deepEqual(g.state.world.pos, { area: 'school', x: 10, y: 9, dir: 'up' }); assert.equal(g.mode, 'explore');
assert.equal(g.state.calendar.week, week0 + 1, 'the week advanced'); assert.equal(seen.length, 1);
assert(g.saves.readAuto(), 'the weekly autosave exists (D-069)');
// solving again gains nothing and does not count again
g.arrive('hobby', { x: 10, y: 9 }); g.beginPuzzle(puzzleId); g.puzzle!.sel = g.puzzle!.puzzle.order.indexOf(g.puzzle!.puzzle.answer);
g.puzzleConfirm(); assert.equal(g.state.attributes.curiosity, 1, 'no second gain'); g.puzzleConfirm(); assert.equal(first, false);

// a battle win gives confidence, and the next battle starts with the mirrored attack bonus
const h = new Game(C, memoryStorage(), { area: 'school' });
const winSample = (): void => {
  h.beginBattle('sample');
  for (let n = 80; n-- && !h.battle!.over;) { h.battleEnemyStep(); if (h.battle!.over) break; h.battleAct({ type: 'attack', target: B.targets(h.battle!, B.current(h.battle!)!)[0].idx }); }
  h.endBattle();
};
winSample(); assert.equal(h.state.attributes.confidence, 1);
winSample(); assert.equal(h.state.attributes.confidence, 1, 'a repeat win of the same encounter gains nothing (owner choice, D-096)');
h.state.attributes.confidence = 2; h.beginBattle('sample'); assert.equal(h.battle!.units[0].atk, base.atk + 1, 'mirrored attack bonus');

// validation
const raw = () => ({ ...loadRaw(), scenes: loadScenes(), puzzles: loadPuzzles() }) as any;
const badGain = raw(); badGain.progression.gains.battleWon = { bravery: 1 };
assert.throws(() => validateContent(badGain), /unknown attribute "bravery"/);
const badHub = raw(); badHub.progression.hub = { area: 'school', x: 0, y: 0 };
assert.throws(() => validateContent(badHub), /hub is not open floor/);
const badMirror = raw(); badMirror.progression.mirror.confidence.stat = 'luck';
assert.throws(() => validateContent(badMirror), /mirror "confidence" is malformed/);
console.log('progression: ok');
