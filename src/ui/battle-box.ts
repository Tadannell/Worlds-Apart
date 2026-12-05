// Battle box (D-068, D-072, D-075 neutral placeholder UI): unit HP, the turn-order bar, the action menu and the last line of the log.
// Draws a Battle into the page; never changes game state. All text goes in with textContent.
import { current, fleeChance, type Battle, type Unit } from '../systems/battle.ts';

export type Phase = 'menu' | 'target' | 'busy' | 'over';
export const MENU = ['Attack', 'Defend', 'Flee'] as const;

export class BattleBox {
  private readonly root = document.getElementById('battle')!;
  private readonly units = document.getElementById('bunits')!;
  private readonly bar = document.getElementById('border')!;
  private readonly menu = document.getElementById('bmenu')!;
  private readonly msg = document.getElementById('bmsg')!;
  private readonly onPick: (index: number) => void;
  constructor(onPick: (index: number) => void) { this.onPick = onPick; }

  hide(): void { this.root.hidden = true; }

  /** items: what the cursor is over right now (menu entries or target names). */
  render(b: Battle, phase: Phase, items: string[], sel: number, message: string): void {
    this.root.hidden = false;
    const line = (u: Unit): HTMLElement => {
      const li = document.createElement('li');
      li.textContent = `${u.name}  ${u.hp}/${u.hpMax}`;
      if (!u.alive) li.classList.add('down');
      li.classList.add(u.side);
      return li;
    };
    this.units.replaceChildren(...b.units.map(line));
    const cur = current(b);
    this.bar.replaceChildren(...b.queue.slice(b.at).filter((u) => u.alive).map((u, i) => {
      const s = document.createElement('span'); s.textContent = u.name; s.className = u.side + (i === 0 ? ' now' : ''); return s;
    }));
    this.menu.replaceChildren(...(phase === 'menu' || phase === 'target' ? items : phase === 'over' ? ['Continue'] : []).map((label, i) => {
      const li = document.createElement('li');
      li.textContent = label + (phase === 'menu' && label === 'Flee' ? `  (${Math.round(fleeChance(b) * 100)}%)` : '');
      if (i === sel) li.classList.add('sel');
      li.tabIndex = 0; li.addEventListener('click', () => this.onPick(i));
      return li;
    }));
    this.msg.textContent = message || (phase === 'busy' && cur ? `${cur.name} acts…` : '');
  }
}
