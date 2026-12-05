// Dialogue (D-006, D-007, D-035, D-038, D-058, D-073, D-089). Pure logic over a JSON Scene: which words the player can read at their
// language stage, which choices are open, and how a conversation moves and changes flags and language. No DOM, no Babylon.
import type { DialogueChoice, DialogueNode, DialogueToken, Dir, Scene } from '../content/types.ts';

/** What the dialogue needs from the running game. */
export interface DialogueHost {
  level(): number;
  flags: Record<string, boolean>;
  /** Adds the named growth amount from data/language (D-037). */
  grow(key: string): void;
}

export interface DialogueState {
  scene: Scene;
  node: string;
  /** Choice ids open at the current language stage, in scene order. */
  avail: string[];
  sel: number;
  /** True once the player has moved the cursor: the stage then shows what the protagonist FEELS (D-058). */
  felt: boolean;
}

export type TokenView = { kind: 'text' | 'almost' | 'glyph'; text: string };

/** D-035: readable at or above the token's stage; "almost understood" one stage below (from stage 2 up); glyphs otherwise. */
export function tokenView(tok: DialogueToken, level: number): TokenView {
  if (level >= tok.lv) return { kind: 'text', text: tok.t };
  if (tok.lv >= 2 && level === tok.lv - 1) return { kind: 'almost', text: '…' };
  return { kind: 'glyph', text: tok.g };
}

export const choiceAvailable = (c: DialogueChoice, level: number): boolean => c.minLang <= level;

export function startNode(scene: Scene, flags: Record<string, boolean>): string {
  return (scene.start.find((s) => !s.ifFlag || flags[s.ifFlag]) ?? scene.start[scene.start.length - 1]).node;
}

export const currentNode = (d: DialogueState): DialogueNode => d.scene.nodes[d.node];

function enter(d: DialogueState, id: string, host: DialogueHost): void {
  d.node = id;
  const n = currentNode(d);
  for (const fx of n.effects ?? []) {
    if (host.flags[fx.setFlag]) continue; // each effect fires once
    host.flags[fx.setFlag] = true;
    if (fx.growth) host.grow(fx.growth);
  }
  refresh(d, host.level());
  d.sel = 0;
}

/** Recomputes which choices are open, for example after the language stage changes. */
export function refresh(d: DialogueState, level: number): void {
  const chosen = d.avail[d.sel];
  d.avail = (currentNode(d).choices ?? []).filter((id) => choiceAvailable(d.scene.choices[id], level));
  d.sel = Math.max(0, d.avail.indexOf(chosen));
}

export function begin(scene: Scene, host: DialogueHost): DialogueState {
  const d: DialogueState = { scene, node: '', avail: [], sel: 0, felt: false };
  enter(d, startNode(scene, host.flags), host);
  return d;
}

export function moveSelection(d: DialogueState, dir: Dir): void {
  if (!d.avail.length) return;
  const step = dir === 'up' || dir === 'left' ? -1 : dir === 'down' || dir === 'right' ? 1 : 0;
  d.sel = (d.sel + d.avail.length + step) % d.avail.length;
  d.felt = true;
}

/** Confirms the chosen option, or ends the conversation from a final line. Returns true when the conversation is over. */
export function confirm(d: DialogueState, host: DialogueHost): boolean {
  const n = currentNode(d);
  if (n.choices) {
    const id = d.avail[d.sel];
    if (id === undefined) return false;
    enter(d, d.scene.choices[id].next, host);
    d.felt = false;
    return false;
  }
  host.grow('conversation'); // talking is a growth source (D-037)
  return true;
}

/** The emotion the stage should show now: the NPC's line, or, after the cursor moves, what the protagonist feels (D-058). */
export function stageEmotion(d: DialogueState): { who: 'npc' | 'player'; emo: string } {
  const id = d.avail[d.sel];
  return d.felt && id !== undefined ? { who: 'player', emo: d.scene.choices[id].emo } : { who: 'npc', emo: currentNode(d).emo };
}
