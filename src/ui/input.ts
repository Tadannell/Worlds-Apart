// Keyboard and touch input (D-056 walk/run). Arrows/WASD move, Shift or B runs. Latest-pressed direction wins.
import type { Dir } from '../content/types.ts';

const KEYS: Record<string, Dir> = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const RUN = new Set(['ShiftLeft', 'ShiftRight', 'KeyB']);
const ACT = new Set(['Space', 'Enter', 'KeyZ']);

export class Input {
  private held: Dir[] = [];
  private runKeys = new Set<string>();
  private touchRun = false;
  onAnyInput: () => void = () => {};
  /** Talk or confirm (Space, Enter, Z or the A button). */
  onAct: () => void = () => {};
  /** A fresh direction press (not a held repeat), for moving a menu cursor. */
  onMenu: (d: Dir) => void = () => {};
  /** Debug key L. */
  onDebug: () => void = () => {};
  /** Placeholder quick save and load until a menu exists (D-069, D-073): F5 saves slot 1, F9 loads slot 1, F8 loads the autosave. */
  onQuick: (kind: 'save' | 'load' | 'auto') => void = () => {};

  constructor(target: Window, pad?: HTMLElement | null) {
    target.addEventListener('keydown', (e) => {
      const d = KEYS[e.code];
      if (d) { if (!e.repeat) this.onMenu(d); this.press(d); e.preventDefault(); }
      else if (ACT.has(e.code)) { if (!e.repeat) this.onAct(); e.preventDefault(); }
      else if (e.code === 'KeyL' && !e.repeat) this.onDebug();
      else if (e.code === 'F5' && !e.repeat) { this.onQuick('save'); e.preventDefault(); }
      else if (e.code === 'F9' && !e.repeat) { this.onQuick('load'); e.preventDefault(); }
      else if (e.code === 'F8' && !e.repeat) { this.onQuick('auto'); e.preventDefault(); }
      if (RUN.has(e.code)) this.runKeys.add(e.code);
      if (d || RUN.has(e.code) || ACT.has(e.code)) this.onAnyInput();
    });
    target.addEventListener('keyup', (e) => {
      const d = KEYS[e.code];
      if (d) this.release(d);
      this.runKeys.delete(e.code);
    });
    target.addEventListener('blur', () => { this.held = []; this.runKeys.clear(); this.touchRun = false; });
    pad?.querySelectorAll<HTMLElement>('[data-dir]').forEach((b) => {
      const d = b.dataset.dir as Dir;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onMenu(d); this.press(d); this.onAnyInput(); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => this.release(d));
    });
    pad?.querySelector<HTMLElement>('[data-act]')?.addEventListener('pointerdown', (e) => { e.preventDefault(); this.onAct(); this.onAnyInput(); });
    const run = pad?.querySelector<HTMLElement>('[data-run]');
    run?.addEventListener('pointerdown', (e) => { e.preventDefault(); this.touchRun = true; });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) run?.addEventListener(ev, () => { this.touchRun = false; });
  }

  press(d: Dir): void { if (!this.held.includes(d)) this.held.push(d); }
  release(d: Dir): void { this.held = this.held.filter((h) => h !== d); }
  get dir(): Dir | null { return this.held.at(-1) ?? null; }
  get run(): boolean { return this.runKeys.size > 0 || this.touchRun; }
}
