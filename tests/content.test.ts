// node tests/content.test.ts — content loading (D-070): data validates, and the browser and test loaders read the same files.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_FILES, loadContent, loadPuzzles, loadRaw, loadScenes, PUZZLE_FILES, ROOT, SCENE_FILES } from './helpers/load-data.ts';
import { validateContent } from '../src/content/validate.ts';

const C = loadContent();
assert.equal(Object.keys(C.roster).length, 6);
assert(C.maps.school.start, 'the M2 area has a start');

const browser = fs.readFileSync(path.join(ROOT, 'src/content/browser-data.ts'), 'utf8');
const imported = [...browser.matchAll(/import '\.\.\/\.\.\/(data\/[^']+)'/g)].map((m) => m[1]);
assert.deepEqual(imported, DATA_FILES, 'src/content/browser-data.ts and tests/helpers/load-data.ts must list the same data files in the same order');
const json = [...browser.matchAll(/import \w+ from '\.\.\/\.\.\/(data\/[^']+\.json)'/g)].map((m) => m[1]);
assert.deepEqual(json, [...SCENE_FILES, ...PUZZLE_FILES], 'JSON imports in browser-data.ts must match SCENE_FILES then PUZZLE_FILES');

// validation catches broken data with a pointer to the file
const withScenes = () => ({ ...loadRaw(), scenes: loadScenes(), puzzles: loadPuzzles() }) as any;
const bad = withScenes(); bad.maps.school.rows[1] += '.';
assert.throws(() => validateContent(bad), /rows are not all/);
const noTune = withScenes(); delete noTune.explore;
assert.throws(() => validateContent(noTune), /PLACEHOLDER-explore-tuning/);
assert.throws(() => validateContent(undefined), /EW_DATA is missing/);

// no real month or country names in the new tuning data (D-003, D-043)
assert(!/january|february|april|japan/i.test(JSON.stringify(C.explore)));

// scene validation: broken references fail loudly (D-073)
const brokenNext = withScenes(); brokenNext.scenes['PLACEHOLDER-scene-invite'].choices.nod.next = 'nowhere';
assert.throws(() => validateContent(brokenNext), /unknown node "nowhere"/);
const noNpc = withScenes(); noNpc.scenes['PLACEHOLDER-scene-invite'].npc = 'ghost';
assert.throws(() => validateContent(noNpc), /in no map/);
const trapped = withScenes(); for (const c of Object.values<any>(trapped.scenes['PLACEHOLDER-scene-invite'].choices)) c.minLang = 1;
assert.throws(() => validateContent(trapped), /level 0 \(D-038\)/);
const badGrowth = withScenes(); badGrowth.scenes['PLACEHOLDER-scene-invite'].nodes.accept_gesture.effects[0].growth = 'bogus';
assert.throws(() => validateContent(badGrowth), /unknown growth/);
assert.throws(() => validateContent({ ...loadRaw() }), /scenes missing/);
const badDoor = withScenes(); badDoor.maps.school.portals['15,0'].to = 'nowhere';
assert.throws(() => validateContent(badDoor), /unknown area "nowhere"/);
const wallSpawn = withScenes(); wallSpawn.maps.school.portals['15,0'].spawn = { x: 0, y: 0 };
assert.throws(() => validateContent(wallSpawn), /spawns inside a solid tile/);
console.log('content: ok');
