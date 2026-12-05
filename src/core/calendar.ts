// Calendar clock (D-019, D-043, D-044, D-076, D-080). One completed major opportunity = one week (Bible section 11; D-083 placeholder).
// TypeScript port of src/proto/systems.js Calendar. Carries no month or holiday names (D-043): labels come from data.
import type { CalendarLayout, Season } from '../content/types.ts';

export interface CalendarState { month: number; week: number; done: number }
export interface AdvanceResult { over: boolean; monthChanged: boolean; weekChanged: boolean }

export const Calendar = {
  create(): CalendarState { return { month: 1, week: 1, done: 0 }; },
  isOver(layout: CalendarLayout, s: CalendarState): boolean { return s.month > layout.months.length; },
  slot(layout: CalendarLayout, s: CalendarState) { return layout.months[Math.min(s.month, layout.months.length) - 1]; },
  season(layout: CalendarLayout, s: CalendarState): Season { return Calendar.slot(layout, s).season; },
  termLabel(layout: CalendarLayout, s: CalendarState): string { return layout.terms[Calendar.slot(layout, s).term]; },
  /** Mutates s. Never advances past the end. */
  advance(layout: CalendarLayout, s: CalendarState): AdvanceResult {
    if (Calendar.isOver(layout, s)) return { over: true, monthChanged: false, weekChanged: false };
    s.done++;
    if (s.week >= layout.weeksPerMonth) {
      s.week = 1; s.month++;
      return { over: Calendar.isOver(layout, s), monthChanged: true, weekChanged: true };
    }
    s.week++;
    return { over: false, monthChanged: false, weekChanged: true };
  },
};
