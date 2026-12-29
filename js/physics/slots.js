// Bunch slots of the LHC: 3,564 places, 25 ns or 7.48 m apart
import { C } from '../ring.js';

export const SLOTS = 3564, SLOT = C/SLOTS, BATCH = 43*SLOT;   // batches of 36 bunches start 43 slots apart: 36 bunches and a gap of 200 ns
export const mod = (a, b) => ((a%b)+b)%b;
/** Slot numbers run on around the ring */
export const wrap = n => mod(n, SLOTS);
/** Distance of the 144 bunches of one shot behind the first one (m) */
export const TRAIN = Array.from({ length: 144 }, (_, n) => (43*Math.floor(n/36)+n%36)*SLOT);
export function occupancy(indices) {
  const o = new Uint8Array(SLOTS);
  for (const n of indices) { if (!Number.isInteger(n) || n < 0 || n >= SLOTS) throw new RangeError(`slot: ${n}`); if (o[n]) throw new RangeError(`slot used twice: ${n}`); o[n] = 1; }
  return o;
}
export const count = slots => { let n = 0; for (const v of slots) n += v; return n; };
/** How many slots share one dot on screen, from close by to the whole ring. Every number divides 3,564 */
export const FACTORS = [1, 2, 4, 12, 36, 108, 324, 1188], COLS = 66, ROWS = 54;
/** Bunches in each group of f slots. Group g starts at slot f*g */
export const groups = (slots, f) => { const o = new Uint16Array(SLOTS/f); for (let n = 0; n < SLOTS; n++) o[Math.floor(n/f)] += slots[n]; return o; };
/** The same for all factors, as shares from 0 to 255 in one picture of 66 × 54 cells per factor. A group with at least one bunch is never 0 */
export function atlas(slots, data = new Uint8Array(COLS*ROWS*FACTORS.length)) {
  FACTORS.forEach((f, l) => groups(slots, f).forEach((n, g) => { data[l*COLS*ROWS+g] = Math.ceil(255*n/f); })); return data;
}
