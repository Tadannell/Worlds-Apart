// Portrait panel (D-057, D-058, D-059; M3). Two bust portraits above the dialogue box: the NPC shows what they feel; the protagonist
// shows what their face CAN show at the current language stage, and an inner-voice caption names the felt emotion when it differs (D-006).
// Reads dialogue state and changes nothing. Both figures are the grey mannequin (D-053); private builds may inject real definitions
// through window.EW_PORTRAIT_CHARS before boot. Drawing still uses the interim canvas rig in src/portrait/rig.js.
import '../../portrait/rig.js';
import '../../../data/characters/PLACEHOLDER-npc-mannequin.js';
import { currentNode, type DialogueState } from '../../systems/dialogue.ts';
import { hasInnerVoice, shownEmotion } from '../../systems/emotion.ts';
import type { EmotionTable } from '../../content/types.ts';

type Pose = Record<string, number | string>;
interface Rig {
  render(canvas: HTMLCanvasElement, cd: unknown, params: Pose, opts: { mode: string; scale: number; outfit?: string; blink?: number; talk?: number; breath?: number }): void;
  mixParams(a: Pose, b: Pose, t: number): Pose;
}
declare global {
  interface Window { EWPortrait?: Rig; EW_PORTRAIT_CHARS?: Record<string, { outfit?: string } & Record<string, unknown>> }
}

const TWEEN = 0.25, SCALE = 0.36;
const ease = (t: number): number => t * t * (3 - 2 * t);

class Figure {
  readonly canvas: HTMLCanvasElement;
  private from = 'neutral';
  private to = 'neutral';
  private t = 1;
  private readonly def: { outfit?: string };
  private readonly table: EmotionTable;
  constructor(canvas: HTMLCanvasElement, def: { outfit?: string }, table: EmotionTable) { this.canvas = canvas; this.def = def; this.table = table; }
  get shown(): string { return this.to; }
  set(emotion: string): boolean {
    if (emotion === this.to) return false;
    this.from = this.to; this.to = emotion; this.t = 0; return true;
  }
  /** Advances the tween and redraws; returns true while still moving. */
  step(dt: number): boolean {
    const rig = window.EWPortrait!;
    this.t = Math.min(1, this.t + dt / TWEEN);
    const a = this.table.defs[this.from], b = this.table.defs[this.to];
    const pose = rig.mixParams(a.p, b.p, ease(this.t));
    pose.gesture = (this.t < 0.5 ? a : b).gesture;
    rig.render(this.canvas, this.def, pose, { mode: 'bust', scale: SCALE, outfit: this.def.outfit });
    return this.t < 1;
  }
}

export class PortraitPanel {
  private readonly root = document.getElementById('portraits')!;
  private readonly caption = document.getElementById('pinner')!;
  private readonly npc: Figure;
  private readonly you: Figure;
  private raf = 0;
  private last = 0;
  /** For tests: what each face shows and whether the inner voice is on. */
  readonly view = { npcShown: 'neutral', youShown: 'neutral', youFelt: 'neutral', innerVoice: false };

  private readonly table: EmotionTable;
  constructor(table: EmotionTable) {
    this.table = table;
    const chars = window.EW_PORTRAIT_CHARS ?? {};
    const npcDef = chars['npc-placeholder'] ?? {};
    const youDef = chars['protagonist'] ?? npcDef; // grey mannequin for both in the public build
    this.npc = new Figure(document.getElementById('pnpc') as HTMLCanvasElement, npcDef, table);
    this.you = new Figure(document.getElementById('pyou') as HTMLCanvasElement, youDef, table);
    this.npc.step(1); this.you.step(1);
  }

  hide(): void { this.root.hidden = true; }

  render(d: DialogueState, level: number): void {
    const n = currentNode(d);
    // the protagonist's face follows the highlighted choice once the cursor has moved (D-058); before that it rests
    const felt = d.felt && n.choices ? d.scene.choices[d.avail[d.sel]]?.emo ?? 'neutral' : 'neutral';
    const shown = shownEmotion(this.table, felt, level, true);
    const inner = hasInnerVoice(this.table, felt, level);
    this.root.hidden = false;
    this.caption.textContent = inner ? `inner voice: feels ${this.table.defs[felt].label.toLowerCase()}` : '';
    this.caption.hidden = !inner;
    Object.assign(this.view, { npcShown: n.emo, youShown: shown, youFelt: felt, innerVoice: inner });
    const moved = this.npc.set(n.emo), moved2 = this.you.set(shown);
    if (moved || moved2) this.animate();
  }

  private animate(): void {
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    const tick = (now: number): void => {
      const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
      const a = this.npc.step(dt), b = this.you.step(dt);
      if (a || b) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}
