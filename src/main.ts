// Exchange Worlds — Babylon.js build entry (P-010, D-070, D-071). Milestone M2: walk around one PLACEHOLDER area in 2.5D.
// Wires content -> core Game -> exploration system -> Babylon stage. No story lives here (D-070).
import { loadBrowserContent } from './content/browser-data.ts';
import { Game } from './core/game.ts';
import { memoryStorage, type KeyValueStorage } from './core/save.ts';
import { DIRS, makeGrid, makeWalker, npcAt, portalExit, portalOpen, stepWalker, walkerPos, walkFrame, type Grid, type Walker } from './systems/exploration.ts';
import type { Actor } from './render/stage.ts';
import { DialogueBox } from './ui/dialogue-box.ts';
import { PuzzleBox } from './ui/puzzle-box.ts';
import { PortraitPanel } from './ui/portrait/portrait-panel.ts';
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
  const game = new Game(content, pickStorage(), { area: 'school' });
  const canvas = $('game') as HTMLCanvasElement;
  const stage = new Stage(canvas, content.explore);
  const sprites = window.__EW_SPRITES;
  const player = stage.makeActor('player', PAL_PLAYER, sprites?.player);

  // The current area. Doors (M4) swap these; everything else reads them through the render loop.
  let grid!: Grid, walker!: Walker, npcs: { n: { id: string; x: number; y: number }; actor: Actor }[] = [];
  function enterArea(id: string, x: number, y: number, dir: Dir): void {
    grid = makeGrid(id, content.maps[id]);
    stage.loadArea(grid);
    for (const { actor } of npcs) actor.dispose();
    npcs = (grid.def.npcs ?? []).map((n) => ({ n, actor: stage.makeActor('npc-' + n.id, PAL_NPC, sprites?.npc) }));
    walker = makeWalker(x, y, dir);
    stage.follow(x, y, 0, true);
  }
  { const p = game.state.world.pos; enterArea(p.area, p.x, p.y, p.dir); }

  const input = new Input(window, $('pad'));
  input.onAnyInput = () => { const h = $('hint'); if (h) h.hidden = true; };

  // ---- talking (M3) ----
  const dbox = new DialogueBox((i) => { if (game.dialogue) { game.dialogue.sel = i; game.dialogueConfirm(); redraw(); } });
  const portraits = new PortraitPanel(content.emotions);
  function redraw(): void {
    if (game.dialogue) { dbox.render(game.dialogue, game.languageLevel()); portraits.render(game.dialogue, game.languageLevel()); }
    else { dbox.hide(); portraits.hide(); }
  }
  // Puzzles (M5): facing a marker tile and pressing act opens one; right and wrong picks say a short line
  let pmsg = '';
  const pbox = new PuzzleBox((i) => { if (game.puzzle) { game.puzzle.sel = i; pconfirm(); } });
  function predraw(): void { if (game.puzzle) pbox.render(game.puzzle, game.languageLevel(), pmsg); else pbox.hide(); }
  function pconfirm(): void {
    const r = game.puzzleConfirm();
    pmsg = r === 'correct' ? content.language.puzzleSolvedNote ?? '(That is it.)' : r === 'wrong' ? '(Not that one. Try again.)' : '';
    predraw();
  }
  input.onAct = () => {
    if (game.mode === 'puzzle') { pconfirm(); return; }
    if (game.mode === 'dialog') { game.dialogueConfirm(); redraw(); return; }
    if (game.mode !== 'explore' || walker.moving) return;
    const [dx, dy] = DIRS[walker.dir], npc = npcAt(grid, walker.x + dx, walker.y + dy);
    if (npc && game.talk(npc.id)) { redraw(); return; }
    const marker = grid.def.markers?.[`${walker.x + dx},${walker.y + dy}`];
    if (marker && game.beginPuzzle(marker.puzzle)) { pmsg = ''; predraw(); }
  };
  input.onMenu = (d) => { if (game.mode === 'dialog') { game.dialogueMove(d); redraw(); } else if (game.mode === 'puzzle') { game.puzzleMove(d); predraw(); } };
  const note = $('note');
  let noteLeft = 0;
  game.events.on('languageUp', () => {
    if (!note || !content.language.levelUpNote) return;
    note.textContent = content.language.levelUpNote; note.hidden = false; noteLeft = 3;
  });
  // Debug (D-024: the language stage is hidden in the real game): add #debug to the address to see it and cycle it with L.
  const debug = location.hash === '#debug' ? $('debug') : null;
  if (debug) { debug.hidden = false; input.onDebug = () => { game.debugSetLanguageLevel((game.languageLevel() + 1) % (content.language.maxLevel + 1)); redraw(); }; }

  // Doors (M4): fade out, swap the area, fade in. Input and saving pause meanwhile (game.mode 'transition').
  const fade = $('fade');
  function goThrough(to: string, spawn: { x: number; y: number; dir?: Dir }): void {
    fade?.classList.add('on');
    window.setTimeout(() => {
      game.arrive(to, spawn);
      enterArea(to, spawn.x, spawn.y, spawn.dir ?? 'down');
      speed = 0;
      fade?.classList.remove('on');
    }, 320);
  }
  game.events.on('loaded', () => { const p = game.state.world.pos; enterArea(p.area, p.x, p.y, p.dir); });

  let time = 0, speed = 0;
  stage.engine.runRenderLoop(() => {
    const dt = Math.min(0.05, stage.engine.getDeltaTime() / 1000);
    time += dt;
    if (noteLeft > 0 && (noteLeft -= dt) <= 0 && note) note.hidden = true;
    const r = stepWalker(grid, walker, dt, { dir: game.mode === 'explore' ? input.dir : null, run: input.run }, game.state.world.flags, content.explore.movement);
    if (r.arrived || r.turned) game.setPosition(walker.x, walker.y, walker.dir);
    if (r.arrived && game.mode === 'explore') {
      const exit = portalExit(grid, walker.x, walker.y, game.state.world.flags);
      if (exit && game.beginTravel()) goThrough(exit.to, exit.spawn);
    }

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
    if (debug) debug.textContent = `DEBUG · language ${game.languageLevel()} ${content.language.levels[game.languageLevel()]} (${game.state.language.progress.toFixed(2)}) · L cycles`;
  });
  window.addEventListener('resize', () => stage.engine.resize());

  let lastHud = '';
  function hud(x: number, y: number, running: boolean): void {
    const s = `${grid.id.toUpperCase()} · ${x},${y}${running ? ' · running' : ''}`;
    if (s !== lastHud) { lastHud = s; const el = $('where'); if (el) el.textContent = s; }
  }

  // Test and debugging hook (read-only use in headless checks).
  (window as unknown as { __EW: unknown }).__EW = { game, walker, input, stage, portraits };
}

try { boot(); }
catch (e) { fail('The game could not start: ' + (e instanceof Error ? e.message : String(e))); }
