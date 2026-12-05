// node tests/puzzle.test.ts — M5 puzzle (D-014, D-079, D-094): language gating of clues, right and wrong picks, effects once.
import assert from 'node:assert/strict';
import { loadContent, loadPuzzles, loadRaw, loadScenes } from './helpers/load-data.ts';
import { validateContent } from '../src/content/validate.ts';
import { Game } from '../src/core/game.ts';
import { memoryStorage } from '../src/core/save.ts';
import { begin, clueViews, confirm, entries, LEAVE, move, remaining } from '../src/systems/puzzle.ts';

const C = loadContent(), P = Object.values(C.puzzles)[0];

// clues: hobby always readable; the language clue is glyphs at stage 0, partly read at 1 and 2, full at 2+
assert.equal(clueViews(P, 0)[0].views[0].kind, 'text', 'hobby clue readable at stage 0');
assert(clueViews(P, 0)[2].views.every((v) => v.kind !== 'text'), 'language clue unreadable at stage 0');
assert(clueViews(P, 2)[2].views.every((v) => v.kind === 'text'), 'language clue readable at stage 2');
// D-097: hobby clues alone already leave only the answer, so stage 0 can solve it
assert.deepEqual(remaining(P, 0), ['rod']);
assert.deepEqual(remaining(P, 2), ['rod']);

// picking: wrong costs nothing and is remembered; right sets the flag and grows language once; leaving is always possible
const flags: Record<string, boolean> = {}; let grown = 0;
const host = { level: () => 0, flags, grow: () => { grown++; } };
const s = begin(P);
assert.equal(entries(s).at(-1), LEAVE);
s.sel = P.order.indexOf('block'); assert.equal(confirm(s, host), 'wrong'); assert.deepEqual(s.wrong, ['block']);
assert.equal(confirm(s, host), 'none', 'a wrong pick is not offered twice');
move(s, 1); move(s, -1); s.sel = P.order.indexOf('rod'); assert.equal(confirm(s, host), 'correct');
assert(s.solved && flags[P.effects!.setFlag] && grown === 1);
assert.equal(confirm(s, host), 'leave');
const again = begin(P); again.sel = P.order.indexOf('rod'); confirm(again, host); assert.equal(grown, 1, 'effects fire once');
s.sel = 0; move(s, -1); assert.equal(entries(s)[s.sel], LEAVE, 'the cursor wraps to the leave entry');

// through the Game facade: opening needs explore mode; saving still works in a puzzle; leaving returns to explore
const g = new Game(C, memoryStorage(), { area: 'school' }), seen: boolean[] = [];
g.arrive('hobby', { x: 10, y: 9 });
g.events.on('puzzle', (e) => seen.push(e.open));
assert.equal(g.beginPuzzle('nope'), false);
assert.equal(g.beginPuzzle(P.id), true); assert.equal(g.mode, 'puzzle'); assert.equal(g.beginPuzzle(P.id), false);
g.puzzle!.sel = P.order.indexOf('rod'); assert.equal(g.puzzleConfirm(), 'correct');
assert.equal(g.state.world.flags[P.effects!.setFlag], true);
assert.equal(g.puzzleConfirm(), 'leave'); assert.equal(g.mode, 'explore'); assert.deepEqual(seen, [true, false]);

// validation catches unsolvable or language-free puzzles
const raw = () => ({ ...loadRaw(), scenes: loadScenes(), puzzles: JSON.parse(JSON.stringify(loadPuzzles())) }) as any;
const key = Object.keys(loadPuzzles())[0];
const open = raw(); for (const c of open.puzzles[key].clues) c.rulesOut = [];
assert.throws(() => validateContent(open), /leave exactly the answer/);
const needsLang = raw(); needsLang.puzzles[key].clues[1].rulesOut = [];
assert.throws(() => validateContent(needsLang), /hobby clues alone must leave exactly the answer/);
const killsAnswer = raw(); killsAnswer.puzzles[key].clues[0].rulesOut = ['rod'];
assert.throws(() => validateContent(killsAnswer), /rules out the answer/);
const badMarker = raw(); badMarker.maps.hobby.markers['9,6'].puzzle = 'ghost';
assert.throws(() => validateContent(badMarker), /unknown puzzle "ghost"/);
console.log('puzzle: ok');
