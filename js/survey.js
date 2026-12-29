// Where everything stands in the four machines before the LHC. Start points, magnet positions and lengths come from CERN's public optics and survey files
const { PI, sin, cos, atan, atan2, hypot, round } = Math;
/** Survey height H in the scene: the LHC slopes by 1.4%, so machines that are level in reality lean the other way here */
export const height = (x, z, H) => H-2359.007+.010913*(x+824.8)+.008833*(z-4122.9);

/** A machine as a walk along its beam pipe. Start [x, z, direction], survey height, length, bends [[centre, length], ...] of equal angle, closed or not.
    at(s) gives the same kind of frame as at() of the ring: position, heading (hx, hz), outward direction (ox, oz), and the slope */
export function walk({ start: [x, z, a], H, L, bends, closed = true }) {
  const parts = [], bend = bends.length ? 2*PI/bends.length : 0; let s = 0;
  const go = (len, turn) => { parts.push({ s, x, z, a, len, turn }); const c = turn ? 2*len/turn*sin(turn/2) : len; a -= turn/2; x += c*cos(a); z -= c*sin(a); a -= turn/2; s += len; };
  for (const [centre, len] of bends) { if (centre-len/2-s > 1e-6) go(centre-len/2-s, 0); go(len, bend); } go(L-s, 0);
  const at = s => {
    if (closed) s = ((s%L)+L)%L; let lo = 0, hi = parts.length; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (parts[m].s <= s) lo = m; else hi = m; }
    const p = parts[lo], d = s-p.s, t = p.turn*d/p.len, c = t ? 2*d/t*sin(t/2) : d, b = p.a-t/2, x = p.x+c*cos(b), z = p.z-c*sin(b), hx = cos(p.a-t), hz = -sin(p.a-t);
    return { s, x, y: height(x, z, H), z, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: -atan(.010913*hx+.008833*hz) };
  };
  const probes = Array.from({ length: Math.ceil(L/6)+1 }, (_, i) => at(Math.min(i*6, L-1e-6)));
  /** Path position of the point nearest to (x, z) */
  const nearest = (x, z) => { let p = probes[0]; for (const q of probes) if (hypot(q.x-x, q.z-z) < hypot(p.x-x, p.z-z)) p = q; for (let i = 0; i < 3; i++) p = at(p.s+(x-p.x)*p.hx+(z-p.z)*p.hz); return p; };
  /** The same on the circle through the middle of a small ring. The walls follow it, while the beam goes straight between the magnets */
  const a0 = at(0), a1 = at(L/2), cx = (a0.x+a1.x)/2, cz = (a0.z+a1.z)/2, R = probes.reduce((r, p) => r+hypot(p.x-cx, p.z-cz), 0)/probes.length, t0 = atan2(a0.z-cz, a0.x-cx);
  const wall = s => { const t = t0+2*PI*s/L, ox = cos(t), oz = sin(t), hx = -oz, hz = ox, x = cx+R*ox, z = cz+R*oz; return { s, x, y: height(x, z, H), z, hx, hz, ox, oz, turn: atan2(hx, hz), pitch: -atan(.010913*hx+.008833*hz) }; };
  return { L, H, closed, at, wall, nearest, bends };
}

/* ---------- SPS ---------- */
/* 216 half-cells of 32 m, each with a quadrupole followed by four dipoles. A flat type (A) and a taller one (B) take turns, so that every beam has the room it needs.
   A sixth of the ring has four half-cells without dipoles, and two that are only half filled */
const HALF = 6911.5038/216, spsBends = [];
for (let h = 0; h < 216; h++) {
  const k = h%36; if (k > 15 && k < 20) continue; const at = [6.57, 13.22, 19.88, 26.52].map(d => h*HALF+d);
  for (const i of k === 14 ? [2, 3] : k === 21 ? [0, 1] : [0, 1, 2, 3]) spsBends.push([at[i], 6.26, (h%2 === 0) === i < 2 ? 'A' : 'B']);
}
export const SPS = walk({ start: [-1475.07, 3957.24, 2.466584], H: 2402, L: 6911.5038, bends: spsBends });
const every = (bits, off) => [...bits].flatMap((b, h) => b === '1' ? [h*HALF+off] : []);
/* Everything else in the SPS: [position of the centre, length] */
SPS.quads = Array.from({ length: 216 }, (_, h) => h*HALF+1.5425);
SPS.sextupoles = every('111000010011'.repeat(18), 31);
SPS.octupoles = every(['001000110000000000000100011100001010', '001000110000000000000100011100001010', '000000110000000000000100011100001010', '001000110000000000000100011100001010', '001000110000000000000000011101001010', '000000110000000000000100011100001010'].join(''), 30.29);
SPS.steerers = every(['111111111111111110111111111111111111', '111111111111111000011111111111111111', '111111111111111111111111111111111111', '111111111111111100011111111111111111', '111111111111111010011111111111111111', '111111111111111100011111111111111111'].join(''), 31.485);
SPS.cavities = [2822, 2826.1, 2830.2, 2835.9, 2840, 2844.1, 2860.8, 2864.9, 2869, 2873.1, 2886, 2890.1, 2894.2, 2899.9, 2904, 2908.1, 2924.9, 2929.1, 2933.2, 2937.3];
SPS.landau = [2855.9, 2920.1];
SPS.kickers = [[613.4, 3.42], [617, 3.42], [619.8, 1.78], [622.6, 3.42], [1670.5, 3.1], [1674.5, 3.1], [1678.4, 3.1], [1682.3, 3.1], [1686.2, 3.1], [3972.3, 2.01], [3974.7, 2.01], [3977, 2.01], [3979.3, 2.01], [5149.4, 2.89], [5156.5, 2.89], [5159.7, 2.89], [5163.1, 1.6], [5165, 1.6], [5166.9, 1.6], [6276.2, 2.01], [6278.5, 2.01], [6280.8, 2.01]];
SPS.septa = [1716.4, 1719.6, 1722.8, 1733.8, 1737, 1740.3, 1743.5, 1746.7, 4040.6, 4043.8, 4047, 4050.3, 4053.5, 4056.7, 6327.3, 6330.5, 6341.5, 6344.7, 6347.9, 6351.2, 6354.4];
SPS.dump = 5205.4;

/* ---------- PS ---------- */
/* 100 magnets of 4.4 m. The gap between two of them is 1.6 m, and 3 m after every fifth one. The yoke stands on the inner side in types T and U, and on the outer side in R and S.
   The optics file does not name the sides. They follow from the places where beams leave the ring to the outside: only T and U stand there */
const TYPES = 'TUTRTRSRTRSRSUTUTUSRTRTUTRSUTRTRSRTRTRTUTRTRTRSRTRTRSRTUTUTUTUTUTRSUTRTRSUTRTRSRTRSRTRSUTRTRSRTRTRSR', psUnits = [], psGaps = [];
{ let s = 0; for (let i = 0; i < 100; i++) { const gap = i%5 ? 1.6 : 3; psGaps.push([s+gap/2, gap, i+1]); s += gap; psUnits.push([s+2.201593, 4.403185, TYPES[i]]); s += 4.403185; } }
export const PS = walk({ start: [-1347.645, 4617.003, 3.004333], H: 2433.66, L: 628.3185, bends: psUnits });
PS.units = psUnits; PS.gaps = psGaps; PS.view = psGaps[73][0]; // the view stops between a magnet that opens to the inside and one that opens to the outside
PS.cavities = [11, 36, 46, 51, 56, 66, 76, 81, 86, 91, 96].map(n => psGaps[n-1][0]);                 // 2.8 to 10 MHz
PS.tanks = [[8, 1.05], [77, 1.05], [78, 1.05], [80, 1.05], [88, 1.05], [89, 1.05], [92, 1.05]].map(([n, l]) => [psGaps[n-1][0], l]);   // 20, 40 and 80 MHz
PS.kickers = [[4, .89], [13, .89], [16, 2.28], [21, .89], [23, .8], [26, .79], [28, 1.05], [45, 1.05], [57, .83], [61, .57], [71, 2.45], [79, .89], [97, .92]].map(([n, l]) => [psGaps[n-1][0], l]);

/* ---------- Booster ---------- */
/* 16 periods of bend, three quadrupoles, bend. The protons run anticlockwise. The walk goes the other way round, so that "outward" means the same as in the other rings */
const PERIOD = 9.8175, B0 = 157.08, back = s => B0-s, boosterBends = Array.from({ length: 16 }, (_, i) => [[i*PERIOD+3.463, 1.618], [i*PERIOD+9.009, 1.618]]).flat();
export const BOOSTER = walk({ start: [-1428.285, 4442.202, 1.365588+PI], H: 2433.66, L: B0, bends: boosterBends.map(([s, l]) => [back(s), l]).reverse() });
BOOSTER.quads = Array.from({ length: 16 }, (_, i) => [[4.89, .504], [6.235, .879], [7.58, .504]].map(([d, l]) => [back(i*PERIOD+d), l])).flat();
BOOSTER.cavities = [40.99, 60.63, 119.53].map(back);
BOOSTER.tanks = [[1.4, 2], [21, .9], [70.7, .9], [109, 1.23], [130.1, 2], [138.8, 1.3]].map(([s, l]) => [back(s), l]);

/* ---------- Linac4 ---------- */
/* Straight, 76.3 m from the ion source to the last cavity. It ends where its line to the Booster begins */
const DIR = 1.848895, LINE = 76.33;
export const LINAC4 = walk({ start: [-1498.705-LINE*cos(DIR), 4590.393+LINE*sin(DIR), DIR], H: 2431.16, L: LINE, bends: [], closed: false });

/** Points along a machine for a line on the map: [every so many metres, against the walk] */
export function trace(m, step, reverse) {
  const n = round(m.L/step), o = Array.from({ length: n+1 }, (_, i) => ({ ...m.at(Math.min(i*m.L/n, m.L-1e-6)), s: i*m.L/n })); if (!reverse) return o;
  return o.reverse().map(p => ({ ...p, s: m.L-p.s, hx: -p.hx, hz: -p.hz }));
}
