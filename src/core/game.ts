// Game facade (D-070 core): owns the state, the event bus and the save store, and applies commands.
// Rendering and UI read `game.state` and call these methods; they never change the state directly.
import type { Content, Dir } from '../content/types.ts';
import { Calendar } from './calendar.ts';
import { EventBus } from './events.ts';
import { createSaveStore, type KeyValueStorage, type Mode, type WriteResult } from './save.ts';
import { createState, type GameState } from './state.ts';
import { WorldOrder } from '../systems/world-order.ts';
import { Language } from '../systems/language.ts';
import * as Dlg from '../systems/dialogue.ts';
import * as Pzl from '../systems/puzzle.ts';
import * as Btl from '../systems/battle.ts';
import * as Prg from '../systems/progression.ts';
import { createRng } from './rng.ts';

export interface GameEvents extends Record<string, unknown> {
  week: { month: number; week: number; monthChanged: boolean; over: boolean };
  moved: { area: string; x: number; y: number; dir: Dir };
  loaded: { slot: number | 'auto' };
  saved: { slot: number | 'auto' };
  /** The language stage rose to `level` (D-007). */
  languageUp: { level: number };
  dialogue: { open: boolean };
  /** first: this was the first time the puzzle was solved, so it counts as a completed major opportunity (D-096 placeholder). */
  puzzle: { open: boolean; solved?: boolean; first?: boolean };
  returned: { week: number; month: number };
  battle: { open: boolean; outcome?: Btl.Outcome; weeksLost?: number };
  /** The player went through a door into another area (M4). */
  area: { from: string; to: string };
}

export class Game {
  state: GameState;
  mode: Mode = 'explore';
  /** The open conversation, if any (runtime only, not saved). */
  dialogue: Dlg.DialogueState | null = null;
  /** The open puzzle, if any (runtime only, not saved). */
  puzzle: Pzl.PuzzleState | null = null;
  /** The open battle, if any (runtime only; saving is blocked during battle). */
  battle: Btl.Battle | null = null;
  private firstSolve = false;
  private battleEncounter = '';
  readonly events = new EventBus<GameEvents>();
  readonly saves;
  private readonly content: Content;
  private readonly now: () => number;

  constructor(content: Content, storage: KeyValueStorage, opts: { area: string; seed?: number; now?: () => number }) {
    this.content = content;
    this.now = opts.now ?? Date.now;
    const area = content.maps[opts.area];
    if (!area?.start) throw new Error(`area "${opts.area}" has no start position`);
    this.state = createState(opts.area, area.start, opts.seed);
    this.saves = createSaveStore(storage);
  }

  /** One major opportunity completed: the week advances, the next world is forced if only one is left, and the game autosaves (D-069). */
  advanceWeek(): void {
    const { calendar } = this.content, s = this.state;
    const r = Calendar.advance(calendar, s.calendar);
    if (!r.weekChanged) return;
    WorldOrder.ensure(calendar, s.calendar, s.world.order);
    this.saves.autosave(s, this.now(), `Month ${Math.min(s.calendar.month, calendar.months.length)}, week ${s.calendar.week}`);
    this.events.emit('week', { month: s.calendar.month, week: s.calendar.week, monthChanged: r.monthChanged, over: r.over });
    this.events.emit('saved', { slot: 'auto' });
  }

  setPosition(x: number, y: number, dir: Dir): void {
    const p = this.state.world.pos;
    p.x = x; p.y = y; p.dir = dir;
    this.events.emit('moved', { ...p });
  }

  save(slot: number, label = ''): WriteResult {
    const r = this.saves.write(slot, this.state, this.mode, this.now(), label);
    if (r.ok) this.events.emit('saved', { slot });
    return r;
  }

  languageLevel(): number { return Language.level(this.state.language.progress, this.content.language.maxLevel); }

  /** Adds language progress (D-036: never negative). Emits languageUp when the stage rises. Returns true if it did. */
  addLanguage(amount: number): boolean {
    const before = this.languageLevel(), max = this.content.language.maxLevel;
    this.state.language.progress = Language.add(this.state.language.progress, amount, max);
    const after = this.languageLevel();
    if (after > before) this.events.emit('languageUp', { level: after });
    return after > before;
  }

  /** Debug only (D-024: hidden in the real game): sets the stage directly, which can lower it. */
  debugSetLanguageLevel(level: number): void {
    this.state.language.progress = Math.max(0, Math.min(this.content.language.maxLevel, level));
    if (this.dialogue) Dlg.refresh(this.dialogue, this.languageLevel());
  }

  sceneForNpc(npcId: string) { return Object.values(this.content.scenes).find((s) => s.npc === npcId); }

  private host(): Dlg.DialogueHost {
    return { level: () => this.languageLevel(), flags: this.state.world.flags, grow: (k) => void this.addLanguage(this.content.language.growth[k] ?? 0) };
  }

  /** Starts a door transition: input and saving pause until arrive() runs (save.ts blocks saving in 'transition'). */
  beginTravel(): boolean {
    if (this.mode !== 'explore') return false;
    this.mode = 'transition';
    return true;
  }

  /** Finishes a transition (or a load): the player is in `area` at `spawn`. Unknown areas are refused. */
  arrive(area: string, spawn: { x: number; y: number; dir?: Dir }): boolean {
    if (!this.content.maps[area]) return false;
    const from = this.state.world.pos.area, p = this.state.world.pos;
    p.area = area; p.x = spawn.x; p.y = spawn.y; p.dir = spawn.dir ?? 'down';
    this.state.world.entered[area] = true;
    this.mode = 'explore';
    this.events.emit('area', { from, to: area });
    this.events.emit('moved', { ...p });
    return true;
  }

  /** Starts a conversation. Saving stays allowed in dialogue (D-073). */
  talk(npcId: string): boolean {
    const scene = this.sceneForNpc(npcId);
    if (!scene || this.mode !== 'explore') return false;
    this.mode = 'dialog';
    this.dialogue = Dlg.begin(scene, this.host());
    this.events.emit('dialogue', { open: true });
    return true;
  }

  dialogueConfirm(): void {
    if (!this.dialogue) return;
    if (Dlg.confirm(this.dialogue, this.host())) {
      this.dialogue = null; this.mode = 'explore';
      this.events.emit('dialogue', { open: false });
    }
  }

  /** Opens the puzzle a marker tile points at (M5). Saving stays allowed, like dialogue. */
  beginPuzzle(id: string): boolean {
    const def = Object.values(this.content.puzzles).find((p) => p.id === id);
    if (!def || this.mode !== 'explore') return false;
    this.mode = 'puzzle';
    this.puzzle = Pzl.begin(def);
    this.events.emit('puzzle', { open: true });
    return true;
  }

  puzzleMove(dir: Dir): void {
    if (this.puzzle && (dir === 'up' || dir === 'down' || dir === 'left' || dir === 'right')) Pzl.move(this.puzzle, dir === 'up' || dir === 'left' ? -1 : 1);
  }

  /** Confirms the highlighted entry. Returns the result so the UI can say something. */
  puzzleConfirm(): Pzl.PickResult {
    if (!this.puzzle) return 'none';
    const fx = this.puzzle.puzzle.effects, had = !!(fx && this.state.world.flags[fx.setFlag]);
    const r = Pzl.confirm(this.puzzle, this.host());
    if (r === 'correct' && !had) { Prg.gain(this.content.progression, this.state.attributes, 'puzzleSolved'); this.firstSolve = true; }
    if (r === 'leave') {
      const solved = this.puzzle.solved, first = solved && this.firstSolve;
      this.puzzle = null; this.mode = 'explore'; this.firstSolve = false;
      this.events.emit('puzzle', { open: false, solved, first });
    }
    return r;
  }

  /** Completing a major opportunity (placeholder: the first solve of the sample puzzle): back to the hub, the week advances, the game autosaves (D-069, D-096). */
  returnToHub(): void {
    const h = this.content.progression.hub;
    this.arrive(h.area, h);
    this.advanceWeek();
    const c = this.state.calendar;
    this.events.emit('returned', { week: c.week, month: c.month });
  }

  /** Starts the named encounter (M6). Encounters are optional: only a marker the player chooses to use starts one (D-011). */
  beginBattle(encounterId: string): boolean {
    const C = this.content.combat, group = C.encounters[encounterId];
    if (!group || this.mode !== 'explore') return false;
    const party = ['protagonist', ...this.state.party].slice(0, C.maxParty).map((id) => ({ id, ...Prg.withBonuses(this.content.progression, this.state.attributes, C.party[id]) }));
    const enemies = group.map((id) => ({ id, ...C.enemies[id] }));
    this.state.rngSeed = (this.state.rngSeed + 1) >>> 0;
    const rng = createRng(this.state.rngSeed);
    this.battleEncounter = encounterId;
    this.battle = Btl.create({ party, enemies, tuning: C, rng: () => rng.next() });
    this.mode = 'battle';
    this.events.emit('battle', { open: true });
    return true;
  }

  /** A party action. Enemy turns are run by the UI with battleEnemyStep so the log can be read. */
  battleAct(action: Btl.Action): void { if (this.battle && !this.battle.over) Btl.act(this.battle, action); }
  battleEnemyStep(): boolean { return !!this.battle && Btl.enemyStep(this.battle); }

  /** Leaves a finished battle. A regular defeat costs a week and returns the player to the safe spot (D-084); a win or a flee changes nothing else. */
  endBattle(): void {
    const b = this.battle;
    if (!b || !b.over) return;
    const d = Btl.defeat(b), outcome = b.over;
    this.battle = null; this.mode = 'explore';
    // D-096: an encounter's first win grows the protagonist once; repeating it gains nothing
    const wonKey = `won:${this.battleEncounter}`;
    if (outcome === 'win' && !this.state.world.flags[wonKey]) { this.state.world.flags[wonKey] = true; Prg.gain(this.content.progression, this.state.attributes, 'battleWon'); }
    if (d && d.kind === 'regular') {
      for (let i = 0; i < d.weeksLost; i++) this.advanceWeek();
      const s = this.content.combat.safeSpot;
      this.arrive(s.area, s);
    }
    this.events.emit('battle', { open: false, outcome, weeksLost: d?.weeksLost ?? 0 });
  }

  dialogueMove(dir: Dir): void { if (this.dialogue) Dlg.moveSelection(this.dialogue, dir); }

  load(slot: number | 'auto'): boolean {
    const rec = slot === 'auto' ? this.saves.readAuto() : this.saves.read(slot);
    if (!rec || !this.content.maps[rec.state.world.pos.area]) return false;
    this.state = rec.state;
    this.mode = 'explore';
    if (this.dialogue) { this.dialogue = null; this.events.emit('dialogue', { open: false }); }
    if (this.puzzle) { this.puzzle = null; this.events.emit('puzzle', { open: false }); }
    this.battle = null;
    this.events.emit('loaded', { slot });
    return true;
  }
}
