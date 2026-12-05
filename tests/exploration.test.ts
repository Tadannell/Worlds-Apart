// node tests/exploration.test.ts — M2 exploration (D-056, D-088): collision, tile movement, walk/run timing, animation by distance.
import assert from 'node:assert/strict';
import { loadContent } from './helpers/load-data.ts';
import { blocked, makeGrid, makeWalker, portalExit, portalOpen, stepWalker, walkerPos, walkFrame } from '../src/systems/exploration.ts';

const C = loadContent(), T = C.explore.movement, g = makeGrid('school', C.maps.school), noFlags = {};

// collision follows the map legend
assert.equal(blocked(g, 0, 5, noFlags), true, 'wall');
assert.equal(blocked(g, 3, 3, noFlags), true, 'bench');
assert.equal(blocked(g, 6, 5, noFlags), true, 'npc');
assert.equal(blocked(g, 10, 9, noFlags), false, 'floor');
assert.equal(blocked(g, -1, 0, noFlags), true, 'outside the map');
assert.equal(blocked(g, 15, 0, noFlags), true, 'closed portal'); assert.equal(portalOpen(g, 15, 0, { inviteAccepted: true }), true);
assert.equal(blocked(g, 15, 0, { inviteAccepted: true }), false, 'open portal');

// one tile takes walkSecsPerTile walking and runSecsPerTile running
const w = makeWalker(10, 9, 'up');
stepWalker(g, w, 0.001, { dir: 'up', run: false }, noFlags, T); assert.equal(w.moving, true);
stepWalker(g, w, T.walkSecsPerTile * 0.5, { dir: null, run: false }, noFlags, T);
assert(Math.abs(walkerPos(w).py - (9 - 0.5 - 0.001 / T.walkSecsPerTile)) < 1e-6, 'halfway');
const r = stepWalker(g, w, T.walkSecsPerTile, { dir: null, run: false }, noFlags, T);
assert.equal(r.arrived, true); assert.deepEqual([w.x, w.y, w.moving], [10, 8, false], 'a released key still finishes the tile');

const run = makeWalker(10, 9, 'left');
stepWalker(g, run, 0.0001, { dir: 'left', run: true }, noFlags, T); stepWalker(g, run, T.runSecsPerTile, { dir: 'left', run: true }, noFlags, T);
assert.equal(run.x, 9, 'running covers a tile in runSecsPerTile'); assert.equal(run.moving, true, 'held key keeps going without a pause');

// a long frame covers several tiles but stops at walls
const far = makeWalker(2, 1, 'left');
for (let i = 0; i < 20; i++) stepWalker(g, far, 0.1, { dir: 'left', run: false }, noFlags, T);
assert.equal(far.x, 1, 'stopped by the wall'); assert.equal(far.moving, false);

// turning toward a wall changes facing without moving
const t = makeWalker(1, 1, 'down'); const tr = stepWalker(g, t, 0.05, { dir: 'up', run: false }, noFlags, T);
assert.equal(tr.turned, true); assert.equal(t.dir, 'up'); assert.deepEqual([t.x, t.y], [1, 1]);

// animation phase advances with distance, so running does not look like fast walking (D-056)
const a = makeWalker(10, 9, 'up'), b = makeWalker(10, 9, 'up');
stepWalker(g, a, T.walkSecsPerTile * 0.999, { dir: 'up', run: false }, noFlags, T);
stepWalker(g, b, T.runSecsPerTile * 0.999, { dir: 'up', run: true }, noFlags, T);
assert(Math.abs(a.anim - T.stepsPerTileWalk * 0.999) < 1e-6 && Math.abs(b.anim - T.stepsPerTileRun * 0.999) < 1e-6);
assert.equal(walkFrame(makeWalker(0, 0, 'up'), 3), 0, 'standing frame');
assert([1, 2].includes(walkFrame(a, 3)));
// doors (M4): shut until the invitation is accepted, then they name the destination; the way back always opens
assert.equal(portalExit(g, 15, 0, {}), null, 'club door shut before the invitation');
assert.deepEqual(portalExit(g, 15, 0, { inviteAccepted: true })?.to, 'hobby');
const hobby = makeGrid('hobby', C.maps.hobby);
assert.equal(portalExit(hobby, 9, 10, {})?.to, 'school', 'return door');
assert.equal(portalExit(g, 3, 3, {}), null, 'a plain tile is no door');
// every door lands on open floor
for (const [id, a] of Object.entries(C.maps)) for (const p of Object.values(a.portals ?? {})) assert.equal(blocked(makeGrid(p.to, C.maps[p.to]), p.spawn.x, p.spawn.y, {}), false, `${id} door spawn`);

console.log('exploration: ok');
