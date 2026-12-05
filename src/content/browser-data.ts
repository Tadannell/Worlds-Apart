// Loads the data/ scripts in the browser. Each one assigns onto window.EW_DATA; ES module imports run in this order.
// Tests load the same files with Node's vm instead (tests/helpers/load-data.ts).
import '../../data/calendar/PLACEHOLDER-calendar-layout.js';
import '../../data/worlds/world-roster.js';
import '../../data/worlds/PLACEHOLDER-poc-maps.js';
import '../../data/worlds/PLACEHOLDER-explore-tuning.js';
import '../../data/language/PLACEHOLDER-poc-language.js';
import { validateContent } from './validate.ts';
import type { Content } from './types.ts';

declare global {
  interface Window { EW_DATA?: unknown }
}

export function loadBrowserContent(): Content {
  return validateContent(window.EW_DATA);
}
