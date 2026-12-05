// Exchange Worlds portrait rig (D-055, D-057), ported from plain JS to TypeScript (M3). Character-agnostic: everything about a face, hair, body
// or outfit comes from DATA (a character definition); everything about an emotion comes from DATA (data/characters/PLACEHOLDER-emotions.js).
// Draws a cel-shaded anime-style figure to a 2D canvas in a 640x960 design space. No likeness lives here (D-053). Pure canvas code: no Babylon.
// Character definitions are loose data objects (`Def`); their shape is documented in data/characters/README.md.
type Pt = number[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Params = Record<string, any>;
type Arm = [number, number, string];
type Guide = { headDy: number; blink: number; layer: string };
type Opt = { shade?: string | null | false; hi?: string | null; line?: string | false; lw?: number; sx?: number; sy?: number; hx?: number; hy?: number };
export type RenderOpts = { mode?: string; scale?: number; outfit?: string; blink?: number; talk?: number; breath?: number; layer?: string };
const W = 640, H = 960, CX = 320;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const toHex = (a: number[]) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return toHex([0, 1, 2].map((i) => x[i] + (y[i] - x[i]) * t)); };
const lineOf = (c: string) => mix(c, '#2a1a3c', 0.66);
const rgba = (c: string, a: number) => { const x = hex(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };

// ---- default parameter pose (neutral) ----
const DEFAULTS = {
  browY: 0, browTilt: 0, browCurve: 0.5, browR: 0,            // brow height, inner-end tilt (+ = angry, - = worried), arch, extra lift of the right brow
  lid: 1, lower: 0, slope: 0, iris: 1, pupil: 1, gx: 0, gy: 0, shine: 0, happy: 0, // eyes
  mW: 1, mCorner: 0.15, mOpen: 0, mTeeth: 0, mTongue: 0, mWave: 0, mOff: 0, // mouth
  blush: 0, sweat: 0, tear: 0, gloom: 0,                       // face overlays
  tilt: 0, headY: 0, lean: 0                                  // head tilt (deg), head drop (px), upper-body lean (deg)
};
const GESTURES: Record<string, { L: Arm; R: Arm; front?: string }> = {
  down: { L: [-1.02, 602, 'open'], R: [1.02, 602, 'open'] },
  chest: { L: [-0.2, 396, 'open'], R: [1.02, 602, 'open'] },
  clasp: { L: [-0.1, 478, 'open'], R: [0.1, 478, 'open'] },
  behindHead: { L: [-1.02, 602, 'open'], R: [0.95, 128, 'open'], front: 'R' },
  fist: { L: [-1.02, 602, 'open'], R: [1.18, 392, 'fist'] },
  fistDown: { L: [-0.98, 560, 'fist'], R: [0.98, 560, 'fist'] },
  wave: { L: [-1.02, 602, 'open'], R: [1.5, 214, 'open'] },
  mouth: { L: [-1.02, 602, 'open'], R: [0.12, 262, 'open'], front: 'R' },
  chin: { L: [-1.02, 602, 'open'], R: [0.34, 282, 'open'], front: 'R' },
  scratch: { L: [-1.02, 602, 'open'], R: [0.9, 112, 'open'], front: 'R' },
  handsUp: { L: [-1.35, 270, 'open'], R: [1.35, 270, 'open'] },
  arms: { L: [0.55, 420, 'fist'], R: [-0.55, 420, 'fist'] }
};

// ---------- paths and painting ----------
function build(p: Path2D, pts: Pt[], closed?: boolean): Path2D {
  if (closed === undefined) closed = true;
  const n = pts.length, g = (i: number) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const T = (i: number): Pt =>  { const q = g(i); if (q[2]) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  p.moveTo(pts[0][0], pts[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) { const a = g(i), b = g(i + 1), ta = T(i), tb = T(i + 1); p.bezierCurveTo(a[0] + ta[0], a[1] + ta[1], b[0] - tb[0], b[1] - tb[1], b[0], b[1]); }
  if (closed) p.closePath();
  return p;
}
function limbPath(a: Pt, ra: number, b: Pt, rb: number): Path2D {
  const p = new Path2D(), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  p.arc(a[0], a[1], ra, ang + Math.PI / 2, ang + Math.PI * 1.5);
  p.arc(b[0], b[1], rb, ang - Math.PI / 2, ang + Math.PI / 2);
  p.closePath(); return p;
}
class Ctx {
  canvas: HTMLCanvasElement; c: CanvasRenderingContext2D; s: number; ox: number; oy: number; tmp: HTMLCanvasElement; t: CanvasRenderingContext2D;
  base: () => void;
  constructor(canvas: HTMLCanvasElement, scale: number, ox?: number, oy?: number) {
    this.canvas = canvas; this.c = canvas.getContext('2d')!; this.s = scale; this.ox = ox || 0; this.oy = oy || 0;
    this.tmp = document.createElement('canvas'); this.tmp.width = canvas.width; this.tmp.height = canvas.height; this.t = this.tmp.getContext('2d')!;
    this.base = () => { this.c.setTransform(scale, 0, 0, scale, -this.ox * scale, -this.oy * scale); };
    this.base();
  }
  overlay(path: Path2D, col: string, dx: number, dy: number): void { // coloured crescent: the part of `path` not covered by itself shifted by (dx,dy)
    const t = this.t, m = this.c.getTransform();
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, this.tmp.width, this.tmp.height);
    t.setTransform(m); t.fillStyle = col; t.fill(path);
    t.globalCompositeOperation = 'destination-out'; t.save(); t.translate(dx, dy); t.fill(path); t.restore();
    const keep = this.c.getTransform(); this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.drawImage(this.tmp, 0, 0); this.c.setTransform(keep);
  }
  // paint a Path2D: base fill, optional cel shade (lower-right) and highlight (upper-left) crescents, optional line art
  paint(path: Path2D, col: string, o?: Opt): Path2D {
    o = o || {}; const c = this.c;
    c.fillStyle = col; c.fill(path);
    if (o.shade) this.overlay(path, o.shade, o.sx !== undefined ? o.sx : -7, o.sy !== undefined ? o.sy : -9);
    if (o.hi) this.overlay(path, o.hi, o.hx !== undefined ? o.hx : 6, o.hy !== undefined ? o.hy : 8);
    if (o.line !== false) { c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = o.lw || 3.4; c.strokeStyle = o.line || lineOf(col); c.stroke(path); }
    return path;
  }
  // paint several overlapping paths as ONE shape (no inner outlines): outlines first, then fills, then shared cel overlays
  union(paths: Path2D[], col: string, o?: Opt): Path2D {
    o = o || {}; const c = this.c, all = new Path2D(); paths.forEach((p) => all.addPath(p));
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.line || lineOf(col); c.lineWidth = (o.lw || 3.4) * 2; paths.forEach((p) => c.stroke(p));
    c.fillStyle = col; paths.forEach((p) => c.fill(p));
    if (o.shade) this.overlay(all, o.shade, o.sx !== undefined ? o.sx : -7, o.sy !== undefined ? o.sy : -9);
    if (o.hi) this.overlay(all, o.hi, o.hx !== undefined ? o.hx : 6, o.hy !== undefined ? o.hy : 8);
    return all;
  }
  poly(pts: Pt[], col: string, o?: Opt): Path2D { return this.paint(build(new Path2D(), pts, true), col, o); }
}

// ---------- anatomy helpers ----------
function ik(a: Pt, t: Pt, l1: number, l2: number, side: number) {
  let dx = t[0] - a[0], dy = t[1] - a[1], d0 = Math.hypot(dx, dy) || 1, d = clamp(d0, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const ang = Math.atan2(dy, dx), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), w = [a[0] + dx / d0 * d, a[1] + dy / d0 * d];
  const e1 = [a[0] + l1 * Math.cos(ang + A), a[1] + l1 * Math.sin(ang + A)], e2 = [a[0] + l1 * Math.cos(ang - A), a[1] + l1 * Math.sin(ang - A)];
  const out = (e: Pt) => side * (e[0] - CX) + e[1] * 0.02; // elbow prefers the outer side and slightly lower
  return { elbow: out(e1) > out(e2) ? e1 : e2, wrist: w };
}

function faceGeom(cd: Def): Pt[] {
  const f = cd.face, hw = f.hw, cx = CX;
  const jaw = f.jaw, chinY = f.chinY;
  const pts = [[cx, 66], [cx + hw * 0.62, 80], [cx + hw * 0.94, 118], [cx + hw, 168], [cx + hw * 0.93, 208], [cx + hw * jaw, 242], [cx + hw * 0.3, chinY - 4], [cx, chinY], [cx - hw * 0.3, chinY - 4], [cx - hw * jaw, 242], [cx - hw * 0.93, 208], [cx - hw, 168], [cx - hw * 0.94, 118], [cx - hw * 0.62, 80]];
  return pts;
}

// ---------- face parts ----------
function drawEye(R: Ctx, cd: Def, P: Params, side: number, blinkK: number): void {
  const c = R.c, f = cd.face, E = cd.eye;
  const W0 = f.eyeW, H0 = f.eyeH, ex = CX + side * f.eyeGap, ey = f.eyeY + P.headYoff;
  const lid = clamp(P.lid * (1 - blinkK), 0, 1.25), happy = P.happy > 0.5;
  const slope = P.slope + f.eyeSlant, oy = ey - slope * 7, iy = ey + slope * 4;
  const O = [ex + side * W0 / 2, oy], I = [ex - side * W0 / 2, iy];
  const top = ey - H0 * 0.5 * lid - Math.abs(slope) * 0, bot = ey + H0 * 0.42 * (1 - P.lower * 0.45);
  const lc = E.lash;
  // eyebrow first (it sits above everything)
  if (happy || (lid < 0.16)) { // closed: happy arc or blink line
    const p = new Path2D(); const a = happy;
    p.moveTo(O[0], O[1] + (a ? 4 : 1)); p.quadraticCurveTo(ex, a ? ey - H0 * 0.55 : ey + 4, I[0], I[1] + (a ? 4 : 1));
    c.lineCap = 'round'; c.strokeStyle = lc; c.lineWidth = 6.5; c.stroke(p);
    if (f.lashWing) { c.lineWidth = 4.5; c.beginPath(); c.moveTo(O[0], O[1] + (a ? 4 : 1)); c.lineTo(O[0] + side * 11, O[1] - 7 + (a ? 4 : 0)); c.stroke(); }
    return;
  }
  const sh = build(new Path2D(), [[O[0], O[1], 1], [ex + side * W0 * 0.24, top + 1], [ex - side * W0 * 0.14, top - 2], [I[0], I[1], 1], [ex - side * W0 * 0.2, bot - 1], [ex + side * W0 * 0.2, bot + 1]], true);
  c.save(); c.clip(sh);
  c.fillStyle = E.sclera; c.fillRect(ex - W0, top - 6, W0 * 2, H0 * 2);
  // iris
  const irx = W0 * 0.37 * P.iris, iry = H0 * 0.54 * P.iris, ix = ex + P.gx * W0 * 0.16 - side * 1, iyc = ey + P.gy * H0 * 0.16 + 3;
  const g = c.createLinearGradient(0, iyc - iry, 0, iyc + iry); g.addColorStop(0, E.top); g.addColorStop(0.45, E.mid); g.addColorStop(1, E.bot);
  c.fillStyle = g; c.beginPath(); c.ellipse(ix, iyc, irx, iry, 0, 0, 7); c.fill();
  c.strokeStyle = E.top; c.lineWidth = 2.2; c.stroke();
  c.fillStyle = E.pupil; c.beginPath(); c.ellipse(ix, iyc + 1, irx * 0.46 * P.pupil, iry * 0.5 * P.pupil, 0, 0, 7); c.fill();
  // glossy highlights
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ix - side * irx * 0.28 + 0, iyc - iry * 0.36, irx * 0.3, 0, 7); c.fill();
  c.beginPath(); c.arc(ix + side * irx * 0.38, iyc + iry * 0.42, irx * 0.14, 0, 7); c.fill();
  if (P.shine > 0.05) { c.globalAlpha = clamp(P.shine, 0, 1); star(c, ix + side * irx * 0.3, iyc - iry * 0.1, irx * 0.3); star(c, ix - side * irx * 0.35, iyc + iry * 0.38, irx * 0.2); c.globalAlpha = 1; }
  // upper-lid shadow on the eyeball
  const sg = c.createLinearGradient(0, top, 0, top + H0 * 0.45); sg.addColorStop(0, 'rgba(40,24,52,0.42)'); sg.addColorStop(1, 'rgba(40,24,52,0)');
  c.fillStyle = sg; c.fillRect(ex - W0, top - 4, W0 * 2, H0 * 0.6);
  c.restore();
  // lash lines
  const up = new Path2D(); up.moveTo(O[0], O[1]); up.bezierCurveTo(ex + side * W0 * 0.3, top - 3, ex - side * W0 * 0.1, top - 4, I[0], I[1] + 1);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = lc; c.lineWidth = 7; c.stroke(up);
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(O[0] + side * 1, O[1] + 1); c.lineTo(O[0] + side * (f.lashWing ? 13 : 5), O[1] - (f.lashWing ? 8 : 2)); c.stroke();
  const lo = new Path2D(); lo.moveTo(O[0] - side * 2, O[1] + 3); lo.bezierCurveTo(ex + side * W0 * 0.2, bot + 2, ex - side * W0 * 0.2, bot + 2, I[0] + side * 2, I[1] + 2);
  c.strokeStyle = rgba(lc, 0.55); c.lineWidth = 2.2; c.stroke(lo);
  if (P.tear > 0.05) tearDrop(R, ex - side * 4, bot + 2, P.tear);
}
function star(c: CanvasRenderingContext2D, x: number, y: number, r: number): void { c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x, y, x + r * 1.1, y); c.quadraticCurveTo(x, y, x, y + r * 1.6); c.quadraticCurveTo(x, y, x - r * 1.1, y); c.quadraticCurveTo(x, y, x, y - r * 1.6); c.fill(); }
function tearDrop(R: Ctx, x: number, y: number, k: number): void {
  const c = R.c; c.save(); c.globalAlpha = 0.85 * clamp(k, 0, 1);
  c.fillStyle = '#bfe3ff'; c.strokeStyle = '#7fb1dd'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 7, y + 20, x - 10, y + 44 * k, x, y + 56 * k); c.bezierCurveTo(x + 10, y + 44 * k, x + 7, y + 20, x, y); c.fill(); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x - 2, y + 24 * k, 2, 5, 0, 0, 7); c.fill(); c.restore();
}
function drawBrow(R: Ctx, cd: Def, P: Params, side: number, ex: number): void {
  const c = R.c, f = cd.face, by = f.eyeY - 51 + P.browY - (side > 0 ? P.browR : 0) + P.headYoff, tilt = P.browTilt * 12; // tilt>0: inner end lower
  const inner = [ex - side * 26, by + 3 + tilt], outer = [ex + side * 36, by + 1 - tilt * 0.55], mid = [ex + side * 5, by - 7 * P.browCurve - tilt * 0.15];
  const w = f.browW;
  c.lineCap = 'round'; c.strokeStyle = cd.brow;
  [[1, w], [0.72, w * 0.66]].forEach(([k, lw]) => {
    c.lineWidth = lw; c.beginPath(); c.moveTo(inner[0], inner[1]); c.quadraticCurveTo(mid[0], mid[1], lerp(inner[0], outer[0], k), lerp(inner[1], outer[1], k)); c.stroke();
  });
}
function drawMouth(R: Ctx, cd: Def, P: Params): void {
  const c = R.c, f = cd.face, my = f.mouthY + P.headYoff, mx = CX + P.mOff * 9, w = 25 * P.mW * f.mouthW, k = clamp(P.mCorner, -1.2, 1.2), op = clamp(P.mOpen, 0, 1.2);
  const cy = my - k * 10, L = [mx - w, cy], Rr = [mx + w, cy];
  c.lineCap = 'round'; c.lineJoin = 'round';
  const wave = P.mWave;
  if (op < 0.07) {
    const p = new Path2D(); p.moveTo(L[0], L[1]);
    if (wave > 0.05) { const n = 5; for (let i = 1; i <= n; i++) { const t = i / n, x = lerp(L[0], Rr[0], t), y = cy + (i % 2 ? -1 : 1) * 4 * wave + k * 4; p.lineTo(x, y); } }
    else p.quadraticCurveTo(mx, my + k * 13 + 2, Rr[0], Rr[1]);
    c.strokeStyle = cd.mouthLine; c.lineWidth = 3.6; c.stroke(p);
    if (k > 0.45) { c.lineWidth = 2.6; [L, Rr].forEach((q, i) => { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + (i ? 4 : -4), q[1] - 3); c.stroke(); }); }
    if (k > 0.2) { c.fillStyle = rgba(cd.lip, 0.55); c.beginPath(); c.ellipse(mx, my + 8 + k * 2, w * 0.38, 3, 0, 0, 7); c.fill(); }
    return;
  }
  const upMid = my - 1 + k * 3, dep = 7 + op * 34 * (1 - Math.max(0, k) * 0.15);
  const p = new Path2D(); p.moveTo(L[0], L[1]); p.quadraticCurveTo(mx, upMid * 2 - cy - k * 2, Rr[0], Rr[1]);
  const lm = cy + dep, wide = 1.25 + (op > 0.5 ? 0.12 : 0); // rounded U / O shape instead of a pointed wedge
  p.bezierCurveTo(Rr[0] + (op > 0.5 ? w * 0.18 : 0), cy + dep * wide, L[0] - (op > 0.5 ? w * 0.18 : 0), cy + dep * wide, L[0], L[1]); p.closePath();
  const loMid = lm;
  c.save(); c.fillStyle = '#6a2433'; c.fill(p); c.clip(p);
  if (P.mTeeth > 0.05) { c.fillStyle = '#fffafa'; c.fillRect(mx - w, upMid - 4, w * 2, 6 + 12 * P.mTeeth); }
  if (P.mTongue > 0.05) { c.fillStyle = '#e88a94'; c.beginPath(); c.ellipse(mx, loMid - 1, w * 0.62, 9 + 6 * P.mTongue, 0, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = cd.mouthLine; c.lineWidth = 3.4; c.stroke(p);
}
function drawNose(R: Ctx, cd: Def, P: Params): void {
  const c = R.c, f = cd.face, ny = f.noseY + P.headYoff, sk = cd.skin;
  c.lineCap = 'round'; c.strokeStyle = mix(sk.d, '#8a4a52', 0.3); c.lineWidth = 2.8;
  if (f.nose === 'long') { c.beginPath(); c.moveTo(CX + 1, ny - 24); c.lineTo(CX + 4, ny - 2); c.quadraticCurveTo(CX + 2, ny + 6, CX - 4, ny + 5); c.stroke(); c.strokeStyle = sk.s; c.lineWidth = 3.4; c.beginPath(); c.moveTo(CX + 6, ny - 22); c.lineTo(CX + 7, ny - 4); c.stroke(); }
  else { c.beginPath(); c.moveTo(CX - 3, ny + 2); c.quadraticCurveTo(CX + 1, ny + 7, CX + 5, ny + 3); c.stroke(); }
}
function sweatDrop(R: Ctx, x: number, y: number, k: number): void {
  const c = R.c; c.save(); c.globalAlpha = clamp(k, 0, 1); c.fillStyle = '#c9e8ff'; c.strokeStyle = '#7fb1dd'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x, y - 18); c.bezierCurveTo(x + 16, y + 6, x + 12, y + 20, x, y + 20); c.bezierCurveTo(x - 12, y + 20, x - 16, y + 6, x, y - 18); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - 4, y + 6, 2.4, 5, 0.3, 0, 7); c.fill(); c.restore();
}

// ---------- hair ----------
function drawHairLayers(R: Ctx, cd: Def, layers: Def[] | undefined, dy: number): void {
  const H_ = cd.hair, col = H_.colors;
  (layers || []).forEach((L) => {
    const pts = L.pts.map((q: Pt) => [q[0], q[1] + (L.fixed ? 0 : dy), q[2]]), base = typeof L.tone === 'string' && L.tone[0] === '#' ? L.tone : col[L.tone || 'b'];
    R.poly(pts, base, { shade: L.shade === false ? null : col.s, hi: L.hi ? col.l : null, line: L.line === false ? false : undefined, lw: L.lw || 3.2, sx: L.sx, sy: L.sy, hx: L.hx, hy: L.hy });
  });
}

// ---------- body ----------
function drawBody(R: Ctx, cd: Def, _P: Params, outfitName: string | undefined, upper: () => void): void {
  const B = cd.build, O = cd.outfits[outfitName || cd.outfit], sk = cd.skin, c = R.c;
  const legs = () => {
    [-1, 1].forEach((s) => {
      const hip = [CX + s * B.legGap, 560], knee = [CX + s * (B.legGap + 4), 730], ank = [CX + s * (B.legGap + 7), 886];
      if (O.bottom.kind === 'trousers') {
        R.union([limbPath(hip, 40, knee, 29), limbPath(knee, 29, ank, 21)], O.bottom.b, { shade: O.bottom.s, hi: O.bottom.l });
        R.paint(limbPath([ank[0], ank[1] - 8], 22, ank, 22), mix(O.bottom.b, O.bottom.s, 0.5), { line: false });
      } else {
        R.union([limbPath([hip[0], 650], 25, knee, 22), limbPath(knee, 22, ank, 16)], sk.b, { shade: sk.s, hi: sk.l });
        // socks
        R.paint(limbPath([ank[0], ank[1] - 40], 17, ank, 17), O.socks || '#f4efe8', { shade: mix(O.socks || '#f4efe8', '#8e8aa8', 0.45) });
      }
      const sh = O.shoes, fx = ank[0] + s * 5;
      R.poly([[fx - 34, 892, 1], [fx + 6, 880], [fx + 30, 890], [fx + 40, 918], [fx + 34, 934, 1], [fx - 34, 934, 1]].map((q) => [q[0] - (s > 0 ? 0 : 0), q[1], q[2]]), sh.b, { shade: sh.s, hi: mix(sh.b, '#ffffff', 0.25) });
      R.poly([[fx - 36, 926, 1], [fx + 36, 926, 1], [fx + 38, 940, 1], [fx - 36, 940, 1]], sh.sole, { shade: false });
    });
  };
  // bottom garment
  const bottom = () => {
    const b = O.bottom;
    if (b.kind === 'skirt') {
      const hem = 706, wide = B.hi + 62;
      R.poly([[CX - B.wa - 4, 520, 1], [CX + B.wa + 4, 520, 1], [CX + B.hi + 8, 586], [CX + wide, hem, 1], [CX + wide * 0.4, hem + 10], [CX, hem + 6], [CX - wide * 0.4, hem + 10], [CX - wide, hem, 1], [CX - B.hi - 8, 586]], b.b, { shade: b.s, hi: b.l });
      for (let i = -4; i <= 4; i++) { c.strokeStyle = rgba(b.s, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(CX + i * 14, 560); c.lineTo(CX + i * (wide / 4.4), hem + 4); c.stroke(); }
    } else {
      R.poly([[CX - B.hi - 6, 540, 1], [CX + B.hi + 6, 540, 1], [CX + B.hi + 4, 600, 1], [CX - B.hi - 4, 600, 1]], b.b, { shade: b.s, line: false });
    }
  };
  legs(); bottom();
  upper();
}

function drawTorso(R: Ctx, cd: Def, _P: Params, outfitName?: string): void {
  const B = cd.build, O = cd.outfits[outfitName || cd.outfit], T = O.top, sk = cd.skin, c = R.c, sh = B.sh, wa = B.wa, hi = B.hi;
  // neck
  R.poly([[CX - 22, 236], [CX + 22, 236], [CX + 24, 292], [CX - 24, 292]], sk.b, { shade: sk.s, line: false });
  const torso = [[CX - sh, 308, 1], [CX - sh * 0.58, 292], [CX - 26, 286, 1], [CX + 26, 286, 1], [CX + sh * 0.58, 292], [CX + sh, 308, 1], [CX + wa + 14, 420], [CX + wa + 2, 508], [CX + hi, 566, 1], [CX - hi, 566, 1], [CX - wa - 2, 508], [CX - wa - 14, 420]];
  R.poly(torso, T.b, { shade: T.s, hi: T.l });
  const k = T.kind;
  if (k === 'blazer') {
    R.poly([[CX - 30, 288, 1], [CX + 30, 288, 1], [CX, 410, 1]], T.inner, { shade: mix(T.inner, '#8e8aa8', 0.35), lw: 2.6 });
    if (T.tieKind === 'ribbon') { R.poly([[CX - 22, 330], [CX, 342], [CX + 22, 330], [CX + 18, 372], [CX, 352], [CX - 18, 372]], T.tie, { shade: mix(T.tie, '#2a1a3c', 0.3), lw: 2.6 }); R.poly([[CX - 8, 336], [CX + 8, 336], [CX + 8, 350], [CX - 8, 350]], mix(T.tie, '#2a1a3c', 0.25), { lw: 2 }); }
    else { R.poly([[CX - 9, 296], [CX + 9, 296], [CX + 12, 376], [CX, 398], [CX - 12, 376]], T.tie, { shade: mix(T.tie, '#2a1a3c', 0.3), lw: 2.6 }); R.poly([[CX - 11, 292], [CX + 11, 292], [CX + 8, 308], [CX - 8, 308]], mix(T.tie, '#2a1a3c', 0.25), { lw: 2.2 }); }
    R.poly([[CX - 32, 290, 1], [CX - 56, 316], [CX - 18, 440, 1], [CX - 8, 410]], T.l, { shade: T.s, lw: 2.8 }); R.poly([[CX + 32, 290, 1], [CX + 56, 316], [CX + 18, 440, 1], [CX + 8, 410]], T.s, { shade: false, lw: 2.8 });
    [[CX - 8, 452], [CX - 8, 496]].forEach((q) => { c.fillStyle = mix(T.b, '#000000', 0.45); c.beginPath(); c.arc(q[0], q[1], 5, 0, 7); c.fill(); c.fillStyle = rgba('#ffffff', 0.35); c.beginPath(); c.arc(q[0] - 1.6, q[1] - 1.6, 1.8, 0, 7); c.fill(); });
  } else if (k === 'crew') {
    R.poly([[CX - 32, 288, 1], [CX, 322], [CX + 32, 288, 1], [CX + 28, 282], [CX - 28, 282]], T.s, { shade: false, lw: 2.8 }); R.poly([[CX - 24, 288], [CX, 312], [CX + 24, 288], [CX, 298]], mix(sk.b, sk.s, 0.5), { line: false });
    for (let i = 0; i < 2; i++) { c.strokeStyle = rgba(T.s, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(CX - wa - 10, 500 + i * 6); c.lineTo(CX + wa + 10, 500 + i * 6); c.stroke(); }
  } else if (k === 'knit') {
    R.poly([[CX - 36, 288, 1], [CX, 326], [CX + 36, 288, 1], [CX + 30, 280], [CX - 30, 280]], T.s, { shade: false, lw: 2.6 }); R.poly([[CX - 26, 290], [CX, 316], [CX + 26, 290], [CX, 300]], mix(sk.b, sk.s, 0.5), { line: false });
    for (let i = -5; i <= 5; i++) { c.strokeStyle = rgba(T.s, 0.55); c.lineWidth = 2; c.beginPath(); c.moveTo(CX + i * 17, 360); c.lineTo(CX + i * 15, 500); c.stroke(); }
  }
}

function drawArms(R: Ctx, cd: Def, P: Params, _G: Guide, wantFront: boolean, outfitName?: string): void {
  const B = cd.build, O = cd.outfits[outfitName || cd.outfit], T = O.top, sk = cd.skin, gs = GESTURES[P.gesture] || GESTURES.down, c = R.c;
  ([['L', -1], ['R', 1]] as ['L' | 'R', number][]).forEach(([key, s]) => {
    const spec = gs[key], front = gs.front === key; if (front !== !!wantFront) return;
    const sho = [CX + s * (B.sh - 12), 326], tgt = [CX + spec[0] * B.sh, spec[1]];
    const r = ik(sho, tgt, 142, 134, s), el = r.elbow, wr = r.wrist;
    R.union([limbPath(sho, 31, el, 25), limbPath(el, 25, wr, 20)], T.b, { shade: T.s, hi: T.l });
    // cuff
    const dir = Math.atan2(wr[1] - el[1], wr[0] - el[0]), cu = [wr[0] - Math.cos(dir) * 6, wr[1] - Math.sin(dir) * 6];
    R.paint(limbPath(cu, 21, wr, 21), mix(T.inner || T.b, '#ffffff', 0.15), { shade: mix(T.inner || T.b, '#8e8aa8', 0.4), lw: 2.8 });
    // hand
    const hp = [wr[0] + Math.cos(dir) * 26, wr[1] + Math.sin(dir) * 26];
    c.save(); c.translate(hp[0], hp[1]); c.rotate(dir - Math.PI / 2);
    if (spec[2] === 'fist') R.poly([[-19, -22], [19, -22], [24, 6], [14, 26], [-14, 26], [-24, 6]], sk.b, { shade: sk.s, hi: sk.l, lw: 3 });
    else { R.poly([[-17, -24], [17, -24], [21, 8], [10, 30], [-10, 30], [-21, 8]], sk.b, { shade: sk.s, hi: sk.l, lw: 3 }); c.strokeStyle = lineOf(sk.b); c.lineWidth = 2.4; [-6, 4].forEach((x) => { c.beginPath(); c.moveTo(x, 8); c.lineTo(x, 28); c.stroke(); }); R.poly([[s * 18, -8], [s * 32, 4], [s * 26, 20], [s * 14, 10]], sk.b, { shade: sk.s, lw: 2.8 }); }
    c.restore();
  });
}

function drawHead(R: Ctx, cd: Def, P0: Params, G: Guide): void {
  const sk = cd.skin, c = R.c, f = cd.face, dy = G.headDy;
  const P: Params = Object.assign({}, P0, { headYoff: dy });
  const face = faceGeom(cd).map((q) => [q[0], q[1] + dy]), facePath = build(new Path2D(), face, true);
  // ears
  [-1, 1].forEach((s) => { R.paint(build(new Path2D(), [[CX + s * (f.hw - 4), 172 + dy], [CX + s * (f.hw + 12), 168 + dy], [CX + s * (f.hw + 15), 192 + dy], [CX + s * (f.hw + 2), 208 + dy]], true), sk.b, { shade: sk.s, lw: 3 }); });
  const L = G.layer || 'all', wantBody = L === 'all' || L === 'body', wantFace = L === 'all' || L === 'expr', wantFront = L === 'all' || L === 'hairfront';
  if (wantBody) { drawHairLayers(R, cd, cd.hair.back, dy);
  R.paint(facePath, sk.b, { shade: sk.s, hi: sk.l, sx: -9, sy: -4, lw: 3.6 }); }
  // soft cast shadow of the fringe on the forehead
  if (wantBody) { c.save(); c.clip(facePath); c.globalAlpha = 0.75; (cd.hair.front || []).filter((L: Def) => L.cast).forEach((L: Def) => { const p = build(new Path2D(), L.pts.map((q: Pt) => [q[0] + 3, q[1] + dy + 13, q[2]]), true); c.fillStyle = sk.s; c.fill(p); }); c.restore(); }
  // blush
  if (wantFace && (P.blush > 0.02 || f.blush)) {
    const b = clamp(P.blush + (f.blush || 0), 0, 1.2); c.save(); c.clip(facePath);
    [-1, 1].forEach((s) => { const g = c.createRadialGradient(CX + s * f.eyeGap * 1.05, f.eyeY + 46 + dy, 2, CX + s * f.eyeGap * 1.05, f.eyeY + 46 + dy, 34); g.addColorStop(0, rgba(sk.blush, 0.65 * b)); g.addColorStop(1, rgba(sk.blush, 0)); c.fillStyle = g; c.beginPath(); c.ellipse(CX + s * f.eyeGap * 1.05, f.eyeY + 46 + dy, 36, 22, 0, 0, 7); c.fill(); });
    if (P.blush > 0.6) { c.strokeStyle = rgba('#e0707c', 0.55); c.lineWidth = 2.4; [-1, 1].forEach((s) => [0, 1, 2].forEach((i) => { c.beginPath(); c.moveTo(CX + s * (f.eyeGap * 1.05 + 10 - i * 11), f.eyeY + 40 + dy); c.lineTo(CX + s * (f.eyeGap * 1.05 + 2 - i * 11), f.eyeY + 54 + dy); c.stroke(); })); }
    c.restore();
  }
  const blinkK = G.blink;
  if (wantFace) { drawEye(R, cd, P, -1, blinkK); drawEye(R, cd, P, 1, blinkK); }
  if (wantBody) drawNose(R, cd, P);
  if (wantFace) drawMouth(R, cd, P);
  if (wantFace && P.gloom > 0.05) { c.save(); c.clip(facePath); c.fillStyle = rgba('#4b3a78', 0.34 * P.gloom); [-60, -30, 0, 30, 60].forEach((x) => { c.fillRect(CX + x - 5, 84 + dy, 9, 74 + (Math.abs(x) < 40 ? 22 : 0)); }); c.restore(); }
  if (wantFace && P.sweat > 0.05) sweatDrop(R, CX + f.hw * 1.04, 128 + dy, P.sweat);
  if (wantFront) drawHairLayers(R, cd, cd.hair.front, dy);
  // brows are drawn over the fringe (anime convention) so the face never loses its eyebrows
  if (wantFace) { drawBrow(R, cd, P, -1, CX - f.eyeGap); drawBrow(R, cd, P, 1, CX + f.eyeGap); }
}

// ---------- main entry ----------
function resolveParams(p?: Partial<Params> | Record<string, number | string>): Params { return Object.assign({}, DEFAULTS, p || {}, { gesture: (p && p.gesture) || 'down' }); }
function render(canvas: HTMLCanvasElement, cd: Def, params: Partial<Params> | Record<string, number | string>, opts?: RenderOpts): HTMLCanvasElement {
  opts = opts || {}; const P = resolveParams(params), scale = opts.scale || 1, bust = opts.mode === 'bust';
  if (bust) { const gs = GESTURES[P.gesture]; if (gs) { const far = [gs.L, gs.R].some((q) => q[1] > 470 || Math.abs(q[0]) > 1.25); if (far) P.gesture = 'down'; } }
  const region = bust ? { x: 100, y: 18, w: 440, h: 520 } : { x: 0, y: 0, w: W, h: H };
  canvas.width = Math.round(region.w * scale); canvas.height = Math.round(region.h * scale);
  const R = new Ctx(canvas, scale, region.x, region.y), c = R.c;
  c.clearRect(-9999, -9999, 99999, 99999);
  // opts.layer = 'body' | 'expr' | 'hairfront' exports ONE registered layer of the hand-drawn art format (hand-drawn-asset-spec.md): head locked, no ground shadow.
  const layer = opts.layer || 'all'; if (layer !== 'all') { P.tilt = 0; P.headY = 0; P.lean = 0; }
  const breath = opts.breath || 0, G = { headDy: P.headY + (opts.talk ? -opts.talk * 0 : 0), blink: opts.blink || 0, layer };
  P.mOpen = Math.max(P.mOpen, (opts.talk || 0) * 0.6);
  // ground shadow
  if (!bust && layer === 'all') { const g = c.createRadialGradient(CX, 934, 4, CX, 934, 190); g.addColorStop(0, 'rgba(30,24,60,0.34)'); g.addColorStop(1, 'rgba(30,24,60,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(CX, 934, 190, 30, 0, 0, 7); c.fill(); }
  // back hair (long) is drawn inside drawHead; lower body first
  if (layer === 'expr' || layer === 'hairfront') { drawHead(R, cd, P, G); return canvas; } // face-only layers: no legs, torso or arms
  drawBody(R, cd, P, opts.outfit, () => {
    c.save(); c.translate(CX, 566); c.rotate(P.lean * Math.PI / 180); c.translate(-CX, -566 - breath * 2.4);
    // hair behind the shoulders is part of drawHead(back); draw it first so the torso overlaps it
    drawHairLayers(R, cd, (cd.hair.behindBody || []), G.headDy);
    drawTorso(R, cd, P, opts.outfit);
    drawArms(R, cd, P, G, false, opts.outfit);
    c.save(); c.translate(CX, 262 + G.headDy); c.rotate(P.tilt * Math.PI / 180); c.translate(-CX, -262 - G.headDy);
    drawHead(R, cd, P, G);
    c.restore();
    drawHairLayers(R, cd, (cd.hair.overBody || []), 0);
    drawArms(R, cd, P, G, true, opts.outfit);
    c.restore();
  });
  return canvas;
}

export const EWPortrait = { W, H, CX, DEFAULTS, GESTURES, render, resolveParams, mix, lineOf,
  mixParams: (a: Params, b: Params, t: number) => { const o: Params = {}, A = resolveParams(a), B = resolveParams(b); Object.keys(DEFAULTS).forEach((k) => { o[k] = lerp(A[k], B[k], t); }); o.gesture = t < 0.5 ? A.gesture : B.gesture; return o; } };
