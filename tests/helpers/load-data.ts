// Loads data/ scripts the way the browser does (each assigns onto window.EW_DATA), inside a Node vm context.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { validateContent } from '../../src/content/validate.ts';
import type { Content } from '../../src/content/types.ts';

export const ROOT = path.join(import.meta.dirname, '..', '..');

export const DATA_FILES = [
  'data/calendar/PLACEHOLDER-calendar-layout.js',
  'data/worlds/world-roster.js',
  'data/worlds/PLACEHOLDER-poc-maps.js',
  'data/worlds/PLACEHOLDER-explore-tuning.js',
  'data/language/PLACEHOLDER-poc-language.js',
  'data/characters/PLACEHOLDER-emotions.js',
  'data/enemies/PLACEHOLDER-combat-tuning.js',
  'data/progression/PLACEHOLDER-growth.js',
];

/** JSON scene files (D-073), keyed by file name without .json. Must match the imports in src/content/browser-data.ts. */
export const SCENE_FILES = ['data/dialogue/PLACEHOLDER-scene-invite.json'];

/** JSON puzzle files, keyed by file name without .json. Must match the imports in src/content/browser-data.ts. */
export const PUZZLE_FILES = ['data/puzzles/PLACEHOLDER-puzzle-sample.json'];

export function loadPuzzles(): Record<string, unknown> {
  return Object.fromEntries(PUZZLE_FILES.map((f) => [path.basename(f, '.json'), JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))]));
}

export function loadScenes(): Record<string, unknown> {
  return Object.fromEntries(SCENE_FILES.map((f) => [path.basename(f, '.json'), JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'))]));
}

export function loadRaw(files = DATA_FILES): Record<string, unknown> {
  const ctx: { window: Record<string, unknown> } = { window: {} };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return JSON.parse(JSON.stringify(ctx.window.EW_DATA));
}

export function loadContent(): Content {
  return validateContent({ ...loadRaw(), scenes: loadScenes(), puzzles: loadPuzzles() });
}
