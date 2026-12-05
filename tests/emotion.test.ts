// node tests/emotion.test.ts — felt versus shown (D-006, D-058).
import assert from 'node:assert/strict';
import { loadContent } from './helpers/load-data.ts';
import { hasInnerVoice, shownEmotion } from '../src/systems/emotion.ts';

const E = loadContent().emotions;
assert.equal(shownEmotion(E, 'angry', 0, false), 'angry', 'NPCs show what they feel');
assert.equal(shownEmotion(E, 'joy', 0, true), 'joy', 'joy is shown from stage 0');
assert.equal(shownEmotion(E, 'frustrated', 2, true), 'confused', 'frustrated (3) falls back to confused');
assert.equal(shownEmotion(E, 'sad', 0, true), 'nervous', 'sad -> worried -> nervous');
assert.equal(shownEmotion(E, 'sad', 1, true), 'sad');
assert.equal(shownEmotion(E, 'bittersweet', 3, true), 'content', 'bittersweet (4) falls back to content');
assert.equal(shownEmotion(E, 'bittersweet', 4, true), 'bittersweet');
assert.equal(shownEmotion(E, 'nonsense', 4, true), 'neutral');
assert(hasInnerVoice(E, 'angry', 1) && !hasInnerVoice(E, 'angry', 3) && !hasInnerVoice(E, 'neutral', 0));
// every emotion is reachable by the protagonist at the top stage
for (const id of Object.keys(E.defs)) assert.equal(shownEmotion(E, id, E.levels - 1, true), id, id);
console.log('emotion: ok');
