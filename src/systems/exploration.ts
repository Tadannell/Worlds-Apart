// Exploration (D-056, D-070): tile movement with walk and run, collision, and distance-driven animation phase.
// Pure logic, no DOM or Babylon, so it runs in Node tests. Timings come from data (PLACEHOLDER, D-088).
import type { AreaDef, Dir, ExploreTuning, Spawn } from '../content/types.ts';

export const DIRS: Record<Dir, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const SOLID = '#wbxo';

export interface Grid { id: string; def: AreaDef; cols: number; rows: number; tiles: string[][] }

export function makeGrid(id: string, def: AreaDef): Grid {
  return { id, def, cols: def.rows[0].length, rows: def.rows.length, tiles: def.rows.map((r) => r.split('')) };
}

export const tileAt = (g: Grid, x: number, y: number): string => (x < 0 || y < 0 || x >= g.cols || y >= g.rows ? '#' : g.tiles[y][x]);
export const npcAt = (g: Grid, x: number, y: number) => (g.def.npcs ?? []).find((n) => n.x === x && n.y === y);
export const portalAt = (g: Grid, x: number, y: number) => g.def.portals?.[`${x},${y}`];

/** The way through a door the walker is standing on, or null when there is none or it is still shut (needsFlag). */
export function portalExit(g: Grid, x: number, y: number, flags: Record<string, boolean>): { to: string; spawn: Spawn } | null {
  const p = portalAt(g, x, y);
  return p && portalOpen(g, x, y, flags) ? { to: p.to, spawn: p.spawn } : null;
}

export function portalOpen(g: Grid, x: number, y: number, flags: Record<string, boolean>): boolean {
  const p = portalAt(g, x, y);
  return !!p && (!p.needsFlag || !!flags[p.needsFlag]);
}

export function blocked(g: Grid, x: number, y: number, flags: Record<string, boolean>): boolean {
  const c = tileAt(g, x, y);
  if (SOLID.includes(c)) return true;
  if (c === 'P') return !portalOpen(g, x, y, flags);
  return !!npcAt(g, x, y);
}

/** Runtime walker: tile position plus the in-between motion. Only x, y and dir are saved (state.world.pos). */
export interface Walker {
  x: number; y: number; dir: Dir;
  moving: boolean; run: boolean;
  fromX: number; fromY: number; toX: number; toY: number;
  t: number;     // 0..1 progress of the current step
  anim: number;  // animation phase in footfalls; advances with distance, not time (D-056)
}

export function makeWalker(x: number, y: number, dir: Dir): Walker {
  return { x, y, dir, moving: false, run: false, fromX: x, fromY: y, toX: x, toY: y, t: 0, anim: 0 };
}

/** Smooth position for rendering. */
export function walkerPos(w: Walker): { px: number; py: number } {
  if (!w.moving) return { px: w.x, py: w.y };
  return { px: w.fromX + (w.toX - w.fromX) * w.t, py: w.fromY + (w.toY - w.fromY) * w.t };
}

export interface StepInput { dir: Dir | null; run: boolean }
export interface StepResult { arrived: boolean; turned: boolean }

/** Advances the walker by dt seconds. Arriving on a tile and continuing in the same frame keeps motion smooth. */
export function stepWalker(g: Grid, w: Walker, dt: number, input: StepInput, flags: Record<string, boolean>, tune: ExploreTuning['movement']): StepResult {
  let arrived = false, turned = false, left = dt;
  for (let guard = 0; guard < 4 && left > 0; guard++) {
    if (w.moving) {
      const secs = w.run ? tune.runSecsPerTile : tune.walkSecsPerTile;
      const need = (1 - w.t) * secs, use = Math.min(left, need);
      w.t += use / secs;
      w.anim += (use / secs) * (w.run ? tune.stepsPerTileRun : tune.stepsPerTileWalk);
      left -= use;
      if (w.t < 1 - 1e-9) break;
      w.moving = false; w.x = w.toX; w.y = w.toY; w.t = 0; arrived = true;
      if (portalAt(g, w.x, w.y)) break; // let the caller handle a door before moving on
    }
    if (!input.dir) { w.anim = 0; break; }
    if (w.dir !== input.dir) { w.dir = input.dir; turned = true; }
    const [dx, dy] = DIRS[input.dir];
    if (blocked(g, w.x + dx, w.y + dy, flags)) { w.anim = 0; break; }
    w.moving = true; w.run = input.run; w.fromX = w.x; w.fromY = w.y; w.toX = w.x + dx; w.toY = w.y + dy; w.t = 0;
  }
  return { arrived, turned };
}

/** Sprite frame for a walk cycle with `frames` frames (0 = standing). */
export function walkFrame(w: Walker, frames: number): number {
  if (!w.moving) return 0;
  return 1 + (Math.floor(w.anim * 2) % (frames - 1));
}
