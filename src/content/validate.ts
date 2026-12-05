// Validates the raw window.EW_DATA object and returns typed Content (D-070: content loading layer).
// Fails loudly with the file to look at, rather than letting a typo surface later as a rendering glitch.
import type { AreaDef, Content } from './types.ts';

function need(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error('Content error: ' + msg);
}

function checkArea(id: string, a: AreaDef): void {
  need(Array.isArray(a.rows) && a.rows.length > 0, `map "${id}" has no rows (data/worlds/)`);
  const w = a.rows[0].length;
  need(a.rows.every((r) => r.length === w), `map "${id}" rows are not all ${w} wide`);
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < a.rows.length;
  if (a.start) need(inside(a.start.x, a.start.y), `map "${id}" start is outside the map`);
  for (const n of a.npcs ?? []) need(inside(n.x, n.y), `map "${id}" npc "${n.id}" is outside the map`);
  for (const key of Object.keys(a.portals ?? {})) {
    const [x, y] = key.split(',').map(Number);
    need(inside(x, y), `map "${id}" portal ${key} is outside the map`);
  }
}

export function validateContent(raw: unknown): Content {
  need(raw && typeof raw === 'object', 'window.EW_DATA is missing (are the data/ scripts loaded?)');
  const d = raw as Partial<Content>;
  need(d.calendar && Array.isArray(d.calendar.months) && d.calendar.weeksPerMonth > 0, 'calendar layout missing or malformed (data/calendar/)');
  need(d.roster && Object.keys(d.roster).length > 0, 'world roster missing (data/worlds/world-roster.js)');
  need(d.maps && Object.keys(d.maps).length > 0, 'maps missing (data/worlds/)');
  need(d.language && Array.isArray(d.language.levels), 'language data missing (data/language/)');
  need(d.explore && d.explore.movement && d.explore.camera && d.explore.post && d.explore.sprite, 'explore tuning missing (data/worlds/PLACEHOLDER-explore-tuning.js)');
  for (const [id, a] of Object.entries(d.maps)) checkArea(id, a);
  for (const m of d.calendar.months) if (m.block) need(d.calendar.blocks[m.block], `calendar month ${m.n} names unknown block ${m.block}`);
  return d as Content;
}
