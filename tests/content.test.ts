// node tests/content.test.ts — content loading (D-070): data validates, and the browser and test loaders read the same files.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_FILES, loadContent, loadRaw, ROOT } from './helpers/load-data.ts';
import { validateContent } from '../src/content/validate.ts';

const C = loadContent();
assert.equal(Object.keys(C.roster).length, 6);
assert(C.maps.school.start, 'the M2 area has a start');

const browser = fs.readFileSync(path.join(ROOT, 'src/content/browser-data.ts'), 'utf8');
const imported = [...browser.matchAll(/import '\.\.\/\.\.\/(data\/[^']+)'/g)].map((m) => m[1]);
assert.deepEqual(imported, DATA_FILES, 'src/content/browser-data.ts and tests/helpers/load-data.ts must list the same data files in the same order');

// validation catches broken data with a pointer to the file
const bad = loadRaw() as any; bad.maps.school.rows[1] += '.';
assert.throws(() => validateContent(bad), /rows are not all/);
const noTune = loadRaw() as any; delete noTune.explore;
assert.throws(() => validateContent(noTune), /PLACEHOLDER-explore-tuning/);
assert.throws(() => validateContent(undefined), /EW_DATA is missing/);

// no real month or country names in the new tuning data (D-003, D-043)
assert(!/january|february|april|japan/i.test(JSON.stringify(C.explore)));
console.log('content: ok');
