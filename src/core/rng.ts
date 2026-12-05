// Seedable random source (D-070 core). Its whole state is one 32-bit number, so it can live in a save or a test.
export interface Rng { next(): number; readonly state: number }

/** mulberry32: small, fast, good enough for games. Returns floats in [0, 1). */
export function createRng(seed: number): Rng {
  let s = seed >>> 0;
  return {
    next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    get state() { return s; },
  };
}
