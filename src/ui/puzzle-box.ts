// Puzzle box (D-079, D-094, D-075 neutral placeholder UI). Draws a PuzzleState into the page; never changes game state.
// All text goes in with textContent, never as markup, because it comes from data files.
import { clueViews, entries, LEAVE, type PuzzleState } from '../systems/puzzle.ts';

export class PuzzleBox {
  private readonly root = document.getElementById('puzzle')!;
  private readonly title = document.getElementById('ptitle')!;
  private readonly prompt = document.getElementById('pprompt')!;
  private readonly clues = document.getElementById('pclues')!;
  private readonly options = document.getElementById('poptions')!;
  private readonly msg = document.getElementById('pmsg')!;
  private readonly onPick: (index: number) => void;
  constructor(onPick: (index: number) => void) { this.onPick = onPick; }

  hide(): void { this.root.hidden = true; }

  /** message: what to say after the last pick (empty when none). */
  render(s: PuzzleState, level: number, message: string): void {
    this.root.hidden = false;
    this.title.textContent = s.puzzle.title;
    this.prompt.textContent = s.puzzle.prompt;
    this.clues.replaceChildren(...clueViews(s.puzzle, level).map((c) => {
      const li = document.createElement('li');
      li.className = c.kind;
      for (const v of c.views) { const span = document.createElement('span'); span.className = 'tok ' + v.kind; span.textContent = v.text + ' '; li.append(span); }
      return li;
    }));
    this.options.replaceChildren(...entries(s).map((id, i) => {
      const li = document.createElement('li');
      li.textContent = id === LEAVE ? (s.solved ? '(Done)' : '(Step away)') : s.puzzle.options[id];
      if (s.wrong.includes(id)) li.classList.add('locked');
      if (i === s.sel) li.classList.add('sel');
      li.tabIndex = 0; li.addEventListener('click', () => this.onPick(i));
      return li;
    }));
    this.msg.textContent = message;
  }
}
