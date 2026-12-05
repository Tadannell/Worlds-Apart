// World order: the player picks the order of worlds inside each calendar block (D-076, D-080). The last world of a block is forced (D-083).
// TypeScript port of src/proto/systems.js Worlds.
import type { CalendarLayout } from '../content/types.ts';
import { Calendar, type CalendarState } from '../core/calendar.ts';

export interface WorldOrderState { picked: Record<number, string> }

export const WorldOrder = {
  create(): WorldOrderState { return { picked: {} }; },
  used(w: WorldOrderState): string[] { return Object.values(w.picked); },
  needsChoice(layout: CalendarLayout, cal: CalendarState, w: WorldOrderState): boolean {
    return !Calendar.isOver(layout, cal) && Calendar.slot(layout, cal).slot === 'world' && !w.picked[cal.month];
  },
  choices(layout: CalendarLayout, cal: CalendarState, w: WorldOrderState): string[] {
    if (!WorldOrder.needsChoice(layout, cal, w)) return [];
    const used = WorldOrder.used(w), block = Calendar.slot(layout, cal).block as string;
    return layout.blocks[block].filter((id) => !used.includes(id));
  },
  choose(layout: CalendarLayout, cal: CalendarState, w: WorldOrderState, id: string): string {
    if (!WorldOrder.choices(layout, cal, w).includes(id)) throw new Error('world not available now: ' + id);
    w.picked[cal.month] = id;
    return id;
  },
  /** Picks automatically when only one world is left in the block. */
  ensure(layout: CalendarLayout, cal: CalendarState, w: WorldOrderState): string | null {
    const c = WorldOrder.choices(layout, cal, w);
    return c.length === 1 ? WorldOrder.choose(layout, cal, w, c[0]) : null;
  },
  current(cal: CalendarState, w: WorldOrderState): string | null { return w.picked[cal.month] ?? null; },
};
