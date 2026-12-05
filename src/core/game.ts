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

export interface GameEvents extends Record<string, unknown> {
  week: { month: number; week: number; monthChanged: boolean; over: boolean };
  moved: { area: string; x: number; y: number; dir: Dir };
  loaded: { slot: number | 'auto' };
  saved: { slot: number | 'auto' };
  /** The language stage rose to `level` (D-007). */
  languageUp: { level: number };
  dialogue: { open: boolean };
}

export class Game {
  state: GameState;
  mode: Mode = 'explore';
  /** The open conversation, if any (runtime only, not saved). */
  dialogue: Dlg.DialogueState | null = null;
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

  dialogueMove(dir: Dir): void { if (this.dialogue) Dlg.moveSelection(this.dialogue, dir); }

  load(slot: number | 'auto'): boolean {
    const rec = slot === 'auto' ? this.saves.readAuto() : this.saves.read(slot);
    if (!rec || !this.content.maps[rec.state.world.pos.area]) return false;
    this.state = rec.state;
    this.mode = 'explore';
    if (this.dialogue) { this.dialogue = null; this.events.emit('dialogue', { open: false }); }
    this.events.emit('loaded', { slot });
    return true;
  }
}
