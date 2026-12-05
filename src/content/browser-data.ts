// Loads the data/ scripts in the browser. Each one assigns onto window.EW_DATA; ES module imports run in this order.
// Tests load the same files with Node's vm instead (tests/helpers/load-data.ts).
import '../../data/calendar/PLACEHOLDER-calendar-layout.js';
import '../../data/worlds/world-roster.js';
import '../../data/worlds/PLACEHOLDER-poc-maps.js';
import '../../data/worlds/PLACEHOLDER-explore-tuning.js';
import '../../data/language/PLACEHOLDER-poc-language.js';
import '../../data/characters/PLACEHOLDER-emotions.js';
import '../../data/enemies/PLACEHOLDER-combat-tuning.js';
import '../../data/progression/PLACEHOLDER-growth.js';
import invite from '../../data/dialogue/PLACEHOLDER-scene-invite.json';
import puzzleSample from '../../data/puzzles/PLACEHOLDER-puzzle-sample.json';
import { validateContent } from './validate.ts';
import type { Content } from './types.ts';

declare global {
  interface Window { EW_DATA?: unknown }
}

export function loadBrowserContent(): Content {
  // JSON scenes (D-073) are imported above and keyed by file name, the same key tests/helpers/load-data.ts uses
  return validateContent({ ...(window.EW_DATA as object), scenes: { 'PLACEHOLDER-scene-invite': invite }, puzzles: { 'PLACEHOLDER-puzzle-sample': puzzleSample } });
}
