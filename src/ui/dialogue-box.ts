// Dialogue box (D-035, D-073, D-075 neutral placeholder UI). Draws a DialogueState into the page; never changes game state.
// All text goes in with textContent, never as markup, because it comes from data files.
import { currentNode, tokenView, type DialogueState } from '../systems/dialogue.ts';

export class DialogueBox {
  private readonly root = document.getElementById('dialog')!;
  private readonly speaker = document.getElementById('dspeaker')!;
  private readonly text = document.getElementById('dtext')!;
  private readonly cue = document.getElementById('dcue')!;
  private readonly choices = document.getElementById('dchoices')!;
  private readonly next = document.getElementById('dnext')!;

  /** onPick runs when a choice is clicked or tapped; the caller moves the cursor there and confirms. */
  private readonly onPick: (index: number) => void;
  constructor(onPick: (index: number) => void) { this.onPick = onPick; }

  hide(): void { this.root.hidden = true; }

  render(d: DialogueState, level: number): void {
    const n = currentNode(d);
    this.root.hidden = false;
    this.speaker.textContent = d.scene.speaker;
    this.text.replaceChildren(...n.tokens.map((t) => {
      const v = tokenView(t, level), span = document.createElement('span');
      span.className = 'tok ' + v.kind; span.textContent = v.text + ' ';
      return span;
    }));
    // D-035: a visible cue stands in for the words until the player understands enough
    this.cue.textContent = level < 3 && n.cue ? n.cue : '';
    this.choices.replaceChildren(...(n.choices ?? []).map((id) => {
      const c = d.scene.choices[id], li = document.createElement('li'), open = d.avail.includes(id);
      if (open) {
        li.textContent = c.label; li.tabIndex = 0;
        if (id === d.avail[d.sel]) li.classList.add('sel');
        li.addEventListener('click', () => this.onPick(d.avail.indexOf(id)));
      } else { li.textContent = '…'; li.classList.add('locked'); } // D-006: not yet expressible
      return li;
    }));
    this.next.hidden = !!n.choices;
  }
}
