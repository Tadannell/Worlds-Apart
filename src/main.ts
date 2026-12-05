// Exchange Worlds — Babylon.js build entry (P-010, D-070, D-071). Milestone M2: walk around one PLACEHOLDER area in 2.5D.
// Wires content -> core Game -> exploration system -> Babylon stage. No story lives here (D-070).
import { loadBrowserContent } from './content/browser-data.ts';
import { Game } from './core/game.ts';
import { memoryStorage, type KeyValueStorage } from './core/save.ts';
import { makeGrid, makeWalker, portalOpen, stepWalker, walkerPos, walkFrame } from './systems/exploration.ts';
import { Stage } from './render/stage.ts';
import { PAL_NPC, PAL_PLAYER, FRAMES } from './render/placeholder-art.ts';
import { Input } from './ui/input.ts';
import type { Dir } from './content/types.ts';

const $ = (id: string) => document.getElementById(id);

function fail(msg: string): void {
  const el = $('fail');
  if (el) { el.hidden = false; el.textContent = msg; }
  console.error(msg);
}

/** Browser storage when allowed; in sandboxed frames it may be missing or throw, so saves then last only until the page closes. */
function pickStorage(): KeyValueStorage {
  try {
    const ls = window.localStorage, k = 'ew-probe';
    ls.setItem(k, '1'); ls.removeItem(k);
    return ls;
  } catch {
    console.warn('Browser storage is unavailable here; saves last only until the page is closed.');
    return memoryStorage();
  }
}

function boot(): void {
  const content = loadBrowserContent();
  const AREA = 'school';
  const game = new Game(content, pickStorage(), { area: AREA });
  const grid = makeGrid(AREA, content.maps[AREA]);
  const canvas = $('game') as HTMLCanvasElement;
  const stage = new Stage(canvas, content.explore);
  stage.loadArea(grid);

  const pos = game.state.world.pos;
  const walker = makeWalker(pos.x, pos.y, pos.dir);
  const sprites = window.__EW_SPRITES;
  const player = stage.makeActor('player', PAL_PLAYER, sprites?.player);
  const npcs = (grid.def.npcs ?? []).map((n) => ({ n, actor: stage.makeActor('npc-' + n.id, PAL_NPC, sprites?.npc) }));
  stage.follow(walker.x, walker.y, 0, true);

  const input = new Input(window, $('pad'));
  input.onAnyInput = () => { const h = $('hint'); if (h) h.hidden = true; };

  let time = 0, speed = 0;
  stage.engine.runRenderLoop(() => {
    const dt = Math.min(0.05, stage.engine.getDeltaTime() / 1000);
    time += dt;
    const r = stepWalker(grid, walker, dt, { dir: input.dir, run: input.run }, game.state.world.flags, content.explore.movement);
    if (r.arrived || r.turned) game.setPosition(walker.x, walker.y, walker.dir);

    const { px, py } = walkerPos(walker);
    player.setTile(px, py);
    player.setFrame(walker.dir, walkFrame(walker, FRAMES));
    for (const { n, actor } of npcs) {
      // NPCs turn toward a nearby player (no dialogue yet: that is M3)
      const dx = walker.x - n.x, dy = walker.y - n.y, near = Math.abs(dx) + Math.abs(dy) <= 4;
      const face: Dir = !near ? 'down' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      actor.setTile(n.x, n.y); actor.setFrame(face, 0);
    }
    for (const key of Object.keys(grid.def.portals ?? {})) {
      const [x, y] = key.split(',').map(Number);
      stage.setPortalOpen(x, y, portalOpen(grid, x, y, game.state.world.flags), time);
    }
    // eased 0 standing / 1 walking / 2 running, so the blur fades in and out instead of snapping
    speed += ((walker.moving ? (walker.run ? 2 : 1) : 0) - speed) * (1 - Math.exp(-10 * dt));
    stage.setMotion(speed);
    stage.follow(px, py, dt);
    stage.render();
    hud(walker.x, walker.y, walker.run && walker.moving);
  });
  window.addEventListener('resize', () => stage.engine.resize());

  let lastHud = '';
  function hud(x: number, y: number, running: boolean): void {
    const s = `${AREA.toUpperCase()} · ${x},${y}${running ? ' · running' : ''}`;
    if (s !== lastHud) { lastHud = s; const el = $('where'); if (el) el.textContent = s; }
  }

  // Test and debugging hook (read-only use in headless checks).
  (window as unknown as { __EW: unknown }).__EW = { game, walker, input, stage };
}

try { boot(); }
catch (e) { fail('The game could not start: ' + (e instanceof Error ? e.message : String(e))); }
