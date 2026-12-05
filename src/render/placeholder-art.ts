// PLACEHOLDER art drawn in code (D-088). Generic pixel figures and textures, no likeness (D-053), no canon.
// Ported from the retired Three.js prototype (D-090). Replaced by real sheets from the asset manifest later (D-060, D-074).
import type { Dir } from '../content/types.ts';

export interface Palette { skin: string; hair: string; outfit: string; outfitDark: string; accent: string; pants: string; shoes: string }

export const PAL_PLAYER: Palette = { skin: '#f2c9a0', hair: '#3b2a20', outfit: '#4aa3df', outfitDark: '#3a86bb', accent: '#ffffff', pants: '#2c2a44', shoes: '#1b1530' };
export const PAL_NPC: Palette = { skin: '#f2c9a0', hair: '#2f2a45', outfit: '#e07a5f', outfitDark: '#c0614a', accent: '#ffd98c', pants: '#3a3450', shoes: '#1b1530' };

export const PAL_ENEMY: Palette = { skin: '#b9a8d6', hair: '#2a2342', outfit: '#6b4fa0', outfitDark: '#533c82', accent: '#d9c9ff', pants: '#2c2444', shoes: '#150f26' };

export const CHAR_W = 26, CHAR_H = 38, FRAMES = 3;
export const ATLAS_ROWS: readonly Dir[] = ['down', 'up', 'left', 'right'];

const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** One frame of a generic walking figure: frame 0 stands, 1 and 2 are opposite steps. */
export function drawCharacter(dir: Dir, frame: number, pal: Palette): HTMLCanvasElement {
  const W = CHAR_W, H = CHAR_H, c = canvas(W, H), g = c.getContext('2d')!;
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const side = dir === 'left' || dir === 'right', back = dir === 'up';
  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0, bob = frame ? 1 : 0;
  const ly = 28 - bob;
  R(9, ly - (swing > 0 ? 1 : 0), 4, 7 + (swing > 0 ? 1 : 0) + bob, pal.pants); R(14, ly - (swing < 0 ? 1 : 0), 4, 7 + (swing < 0 ? 1 : 0) + bob, pal.pants);
  R(9, 34 - (swing > 0 ? 1 : 0), 4, 2, pal.shoes); R(14, 34 - (swing < 0 ? 1 : 0), 4, 2, pal.shoes);
  const ty = 17 - bob;
  R(8, ty, 11, 11, pal.outfit); R(8, ty, 11, 2, pal.accent);
  if (side) R(11, ty + 2, 5, 8, pal.outfitDark);
  else { R(5, ty + 1, 3, 9, pal.outfit); R(19, ty + 1, 3, 9, pal.outfit); R(5, ty + 10, 3, 2, pal.skin); R(19, ty + 10, 3, 2, pal.skin); }
  const hy = 4 - bob;
  R(7, hy, 13, 13, pal.skin);
  if (back) R(6, hy - 1, 15, 15, pal.hair);
  else if (side) { R(6, hy - 1, 15, 5, pal.hair); R(13, hy, 8, 12, pal.hair); R(9, hy + 7, 2, 3, '#1b1530'); }
  else { R(6, hy - 1, 15, 5, pal.hair); R(6, hy + 3, 2, 8, pal.hair); R(19, hy + 3, 2, 8, pal.hair); R(10, hy + 7, 2, 3, '#1b1530'); R(15, hy + 7, 2, 3, '#1b1530'); R(9, hy + 10, 2, 1, '#e8a08c'); R(16, hy + 10, 2, 1, '#e8a08c'); }
  outline(g, W, H);
  if (dir !== 'right') return c;
  const f = canvas(W, H), fg = f.getContext('2d')!; fg.translate(W, 0); fg.scale(-1, 1); fg.drawImage(c, 0, 0);
  return f;
}

function outline(g: CanvasRenderingContext2D, W: number, H: number): void {
  const id = g.getImageData(0, 0, W, H), a = id.data, o = new Uint8ClampedArray(a);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (at(x, y) === 0 && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) { const i = (y * W + x) * 4; o[i] = 27; o[i + 1] = 21; o[i + 2] = 48; o[i + 3] = 255; }
  }
  id.data.set(o); g.putImageData(id, 0, 0);
}

/** Lays frames out as an atlas: columns are frames, rows follow ATLAS_ROWS. `frameOf` lets private art replace the placeholder (D-053). */
export function buildAtlas(frameOf: (dir: Dir, frame: number) => CanvasImageSource, w = CHAR_W, h = CHAR_H): HTMLCanvasElement {
  const c = canvas(w * FRAMES, h * ATLAS_ROWS.length), g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  ATLAS_ROWS.forEach((d, r) => { for (let f = 0; f < FRAMES; f++) g.drawImage(frameOf(d, f), f * w, r * h, w, h); });
  return c;
}

export function blobShadow(): HTMLCanvasElement {
  const c = canvas(32, 32), g = c.getContext('2d')!, gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return c;
}

export function checker(c1: string, c2: string): HTMLCanvasElement {
  const c = canvas(2, 2), g = c.getContext('2d')!;
  g.fillStyle = c1; g.fillRect(0, 0, 2, 2); g.fillStyle = c2; g.fillRect(1, 0, 1, 1); g.fillRect(0, 1, 1, 1);
  return c;
}
