// Felt versus shown emotion (D-006, D-057, D-058). Pure logic: no DOM, no Babylon.
// What the protagonist FEELS is always in the data; what their face SHOWS depends on language development. Below an emotion's
// minShown stage the face falls back along the table's fallback chain, and the felt emotion is revealed in the inner-voice frame.
import type { EmotionTable } from '../content/types.ts';

/** The emotion a face can show at this language stage. NPCs always show what they feel. */
export function shownEmotion(t: EmotionTable, felt: string, level: number, isProtagonist: boolean): string {
  if (!isProtagonist) return felt;
  let e = felt;
  for (let guard = 12; guard > 0; guard--) {
    const d = t.defs[e];
    if (!d) return 'neutral';
    if (d.minShown <= level) return e;
    e = d.fallback;
  }
  return 'neutral';
}

/** True when the protagonist feels something the face cannot show yet, so the inner-voice frame appears (D-006). */
export const hasInnerVoice = (t: EmotionTable, felt: string, level: number): boolean => shownEmotion(t, felt, level, true) !== felt;
