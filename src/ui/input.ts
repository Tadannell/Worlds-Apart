// Keyboard and touch input (D-056 walk/run). Arrows/WASD move, Shift or B runs. Latest-pressed direction wins.
import type { Dir } from '../content/types.ts';

const KEYS: Record<string, Dir> = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const RUN = new Set(['ShiftLeft', 'ShiftRight', 'KeyB']);

export class Input {
  private held: Dir[] = [];
  private runKeys = new Set<string>();
  private touchRun = false;
  onAnyInput: () => void = () => {};

  constructor(target: Window, pad?: HTMLElement | null) {
    target.addEventListener('keydown', (e) => {
      const d = KEYS[e.code];
      if (d) { this.press(d); e.preventDefault(); }
      if (RUN.has(e.code)) this.runKeys.add(e.code);
      if (d || RUN.has(e.code)) this.onAnyInput();
    });
    target.addEventListener('keyup', (e) => {
      const d = KEYS[e.code];
      if (d) this.release(d);
      this.runKeys.delete(e.code);
    });
    target.addEventListener('blur', () => { this.held = []; this.runKeys.clear(); this.touchRun = false; });
    pad?.querySelectorAll<HTMLElement>('[data-dir]').forEach((b) => {
      const d = b.dataset.dir as Dir;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); this.press(d); this.onAnyInput(); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => this.release(d));
    });
    const run = pad?.querySelector<HTMLElement>('[data-run]');
    run?.addEventListener('pointerdown', (e) => { e.preventDefault(); this.touchRun = true; });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) run?.addEventListener(ev, () => { this.touchRun = false; });
  }

  press(d: Dir): void { if (!this.held.includes(d)) this.held.push(d); }
  release(d: Dir): void { this.held = this.held.filter((h) => h !== d); }
  get dir(): Dir | null { return this.held.at(-1) ?? null; }
  get run(): boolean { return this.runKeys.size > 0 || this.touchRun; }
}
