// Battle scene (D-065 side view, D-095; M6): puts the units of a Battle on the arena diorama, party facing right and enemies facing left,
// and plays tiny placeholder effects (a hop for the unit whose turn it is, a shake when hit, vanishing when down). Reads the battle; changes nothing.
import type { Unit } from '../systems/battle.ts';
import type { Actor, Stage } from './stage.ts';
import { PAL_ENEMY, PAL_NPC, PAL_PLAYER, type Palette } from './placeholder-art.ts';

export class BattleScene {
  private readonly actors = new Map<number, { actor: Actor; x: number; y: number; shake: number; fade: number }>();

  /** Tile position the camera should look at. */
  readonly focus: { x: number; y: number };

  constructor(stage: Stage, units: Unit[], cols: number, rows: number, privateSet?: Parameters<Stage['makeActor']>[2]) {
    const place = (side: 'party' | 'enemy', x: number): void => {
      const us = units.filter((u) => u.side === side);
      us.forEach((u, i) => {
        const y = Math.round(rows / 2 - 0.5 + (i - (us.length - 1) / 2) * 1.6);
        const pal: Palette = side === 'enemy' ? PAL_ENEMY : u.id === 'protagonist' ? PAL_PLAYER : PAL_NPC;
        const actor = stage.makeActor('battle-' + u.idx, pal, side === 'party' && u.id === 'protagonist' ? privateSet : undefined);
        actor.setFrame(side === 'party' ? 'right' : 'left', 0);
        this.actors.set(u.idx, { actor, x, y, shake: 0, fade: 0 });
      });
    };
    place('party', Math.floor(cols / 2) - 3);
    place('enemy', Math.ceil(cols / 2) + 2);
    this.focus = { x: cols / 2 - 0.5, y: rows / 2 - 0.5 };
    stage.follow(this.focus.x, this.focus.y, 0, true);
  }

  hit(idx: number, down: boolean): void {
    const a = this.actors.get(idx);
    if (a) { a.shake = 0.35; if (down) a.fade = 0.5; }
  }

  /** Call every frame with the current unit's index (or null) and elapsed seconds. */
  update(dt: number, time: number, activeIdx: number | null): void {
    for (const [idx, a] of this.actors) {
      a.shake = Math.max(0, a.shake - dt);
      const hop = idx === activeIdx ? Math.abs(Math.sin(time * 6)) * 0.12 : 0;
      a.actor.setTile(a.x + (a.shake > 0 ? Math.sin(time * 70) * 0.08 : 0), a.y - hop);
      if (a.fade > 0) { a.fade -= dt; if (a.fade <= 0) a.actor.root.setEnabled(false); }
    }
  }

  dispose(): void { for (const a of this.actors.values()) a.actor.dispose(); this.actors.clear(); }
}
