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
];

export function loadRaw(files = DATA_FILES): Record<string, unknown> {
  const ctx: { window: Record<string, unknown> } = { window: {} };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return JSON.parse(JSON.stringify(ctx.window.EW_DATA));
}

export function loadContent(): Content {
  return validateContent(loadRaw());
}
