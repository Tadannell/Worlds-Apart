// Game facade (D-070 core): owns the state, the event bus and the save store, and applies commands.
// Rendering and UI read `game.state` and call these methods; they never change the state directly.
import type { Content, Dir } from '../content/types.ts';
import { Calendar } from './calendar.ts';
import { EventBus } from './events.ts';
import { createSaveStore, type KeyValueStorage, type Mode, type WriteResult } from './save.ts';
import { createState, type GameState } from './state.ts';
import { WorldOrder } from '../systems/world-order.ts';

export interface GameEvents extends Record<string, unknown> {
  week: { month: number; week: number; monthChanged: boolean; over: boolean };
  moved: { area: string; x: number; y: number; dir: Dir };
  loaded: { slot: number | 'auto' };
  saved: { slot: number | 'auto' };
}

export class Game {
  state: GameState;
  mode: Mode = 'explore';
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

  load(slot: number | 'auto'): boolean {
    const rec = slot === 'auto' ? this.saves.readAuto() : this.saves.read(slot);
    if (!rec || !this.content.maps[rec.state.world.pos.area]) return false;
    this.state = rec.state;
    this.mode = 'explore';
    this.events.emit('loaded', { slot });
    return true;
  }
}
