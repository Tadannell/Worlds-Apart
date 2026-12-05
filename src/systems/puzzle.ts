// Puzzles (D-014, D-079, D-094). Pure logic over a JSON Puzzle: what the player can read at their language stage, and whether a pick is right.
// Only the PLACEHOLDER type 'clue-pick' exists; the real puzzle types are UNCONFIRMED. No DOM, no Babylon.
import type { Puzzle } from '../content/types.ts';
import { tokenView, type TokenView } from './dialogue.ts';

/** What the puzzle needs from the running game (same shape as the dialogue host). */
export interface PuzzleHost { level(): number; flags: Record<string, boolean>; grow(key: string): void }

/** The extra menu entry that always closes the puzzle, so it can be left at any time. */
export const LEAVE = '__leave';

export interface PuzzleState {
  puzzle: Puzzle;
  /** Cursor over `entries(state)`. */
  sel: number;
  wrong: string[];
  solved: boolean;
}

export const begin = (puzzle: Puzzle): PuzzleState => ({ puzzle, sel: 0, wrong: [], solved: false });

/** Option ids in order, then the leave entry. */
export const entries = (s: PuzzleState): string[] => [...s.puzzle.order, LEAVE];

/** Each clue as the player sees it at this language stage. */
export function clueViews(p: Puzzle, level: number): { kind: string; views: TokenView[] }[] {
  return p.clues.map((c) => ({ kind: c.kind, views: c.tokens.map((t) => tokenView(t, level)) }));
}

/** Options not ruled out by the clues the player can fully read at this stage. */
export function remaining(p: Puzzle, level: number): string[] {
  const out = new Set<string>();
  for (const c of p.clues) if (c.tokens.every((t) => level >= t.lv)) c.rulesOut.forEach((id) => out.add(id));
  return p.order.filter((id) => !out.has(id));
}

export function move(s: PuzzleState, step: 1 | -1): void {
  const n = entries(s).length;
  s.sel = (s.sel + n + step) % n;
}

export type PickResult = 'correct' | 'wrong' | 'leave' | 'none';

/** Confirms the highlighted entry. A right answer applies the effects once; a wrong one is remembered but costs nothing. */
export function confirm(s: PuzzleState, host: PuzzleHost): PickResult {
  const id = entries(s)[s.sel];
  if (id === LEAVE || s.solved) return 'leave';
  if (s.wrong.includes(id)) return 'none';
  if (id === s.puzzle.answer) {
    s.solved = true;
    const fx = s.puzzle.effects;
    if (fx && !host.flags[fx.setFlag]) { host.flags[fx.setFlag] = true; if (fx.growth) host.grow(fx.growth); }
    return 'correct';
  }
  s.wrong.push(id);
  return 'wrong';
}
