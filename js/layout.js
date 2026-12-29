// What stands in the straight sections, and where. Distances are in metres from the collision point (Points 1, 2, 5, 8) or the middle of the section, positive clockwise.
// From the LHC sequence files of CERN's optics repository, version YETS 2021-2022, used in Run 3
import { C, POINT, LHCB, lane, apart } from './ring.js';

const { abs, sign, max } = Math;
export const middle = k => k === 8 ? LHCB : POINT(k);
/* The arcs of the model start 264 m from each point. In the machine this differs by a few metres, so the last magnets move in by 4.8 m */
const place = (k, x) => { const shift = middle(k)-POINT(k), u = x+shift; return (POINT(k)+(abs(u) > 247 ? sign(u)*(abs(u)-4.8) : u)+C)%C; };
const pair = l => l.flatMap(([a, b, ...r]) => [[-b, -a, ...r], [a, b, ...r]]), both = l => l.flatMap(x => [-x, x]), steps = (x, d, n) => Array.from({ length: n }, (_, i) => x+i*d);

/* Vessels of the superconducting magnets: from, to, colour. blue: bending, pale: focusing, red: the strong focusing beside the experiments */
const TRIPLET = [[22.96, 29.84, 'red'], [32.05, 44.05, 'red'], [46.5, 54.3, 'red']], CROSS = [...TRIPLET, [58.38, 67.83, 'blue'], [121.68, 131.1, 'blue'], [132.06, 143.07, 'pale']];
const HIGH = pair([...TRIPLET, [153.18, 162.9, 'blue'], [163.86, 171.25, 'pale'], [193.5, 199.45, 'pale'], [225.5, 231.3, 'pale'], [259.7, 268, 'pale']]);
const VESSELS = {
  1: HIGH, 5: HIGH,
  2: [...pair(CROSS), [-268.19, -259.94, 'pale'], [-247.24, -237.58, 'pale'], [-176.2, -165.63, 'pale'], [162.24, 172.81, 'pale'], [236.49, 246.15, 'pale'], [260.51, 268.77, 'pale']],
  8: [...pair(CROSS), [-256.98, -248.72, 'pale'], [-235.66, -226, 'pale'], [-176.19, -165.62, 'pale'], [165.64, 176.21, 'pale'], [238.34, 248, 'pale'], [271.74, 280, 'pale']],
  3: pair([[196, 205.6, 'pale'], [262, 267.9, 'pale']]), 7: pair([[223.8, 233.4, 'pale'], [262, 267.9, 'pale']]),
  4: pair([[47.06, 56.51, 'blue'], [118.96, 129.3, 'blue'], [130.26, 134.32, 'pale'], [167.2, 171.7, 'pale'], [263.9, 268.4, 'pale']]), 6: pair([[169.4, 174, 'pale'], [206, 210.5, 'pale']]),
};
/** [centre, length, colour, point] */
export const COLD = Object.entries(VESSELS).flatMap(([k, l]) => l.map(([a, b, color]) => { if (abs(a+b) < 100 && (+k === 1 || +k === 5)) { a = a > 0 ? max(a, 27) : a; b = b < 0 ? -max(-b, 27) : b; } return [place(+k, (a+b)/2), b-a, color, +k]; }));
/** Where helium enters a magnet of the straight sections */
export const coldAt = COLD.filter(([s, , color]) => color === 'pale' && abs(((s+C/16)%(C/8))-C/16) < 247).map(c => c[0]);

/* Everything else: kind, point, beam (0: around both), positions */
const GEAR = [], put = (kind, k, beam, list) => { for (const [x, long = 1] of list.map(x => [x].flat())) GEAR.push({ kind, k, beam, long, s: place(k, x) }); }, mirror = (kind, k, list) => { put(kind, k, 1, list); put(kind, k, 2, list.map(x => [x].flat()).map(([x, ...r]) => [-x, ...r])); };
for (const k of [1, 5]) {
  put('feed', k, 0, both([56.43, 257.6])); put('bendD', k, 0, both(steps(61.322, 4.266, 6))); put('neutral', k, 0, both([142.6])); mirror('jawH', k, [-147.94, 150.03, 184.3, 220]); mirror('jawV', k, [-145.94]);
}
put('feed', 2, 0, [-258.2, -56.31, 56.31, 258]); put('feed', 8, 0, [-247, -56.31, 56.31, 269.2]);
mirror('jawH', 2, [-118.53]); mirror('jawV', 2, [-116.53]); mirror('jawH', 8, [-118.23]); mirror('jawV', 8, [-116.23]);
put('septumI', 2, 0, steps(-212.723, 4.45, 5)); put('kickerI', 2, 1, steps(-160.296, 3.964, 4)); put('stopper', 2, 0, [-81.163]); put('absorber', 2, 0, [-71.23, 234.4]); put('jawV', 2, 1, [71.55, 227.65]);
put('septumI', 8, 0, steps(194.923, 4.45, 5)); put('kickerI', 8, 2, steps(148.404, 3.964, 4)); put('stopper', 8, 0, [81.163]); put('absorber', 8, 0, [71.36, -223.43]); put('jawV', 8, 2, [-73.75, -216.68]);
put('feed', 3, 0, [-260.1, 259.8]); put('bendW', 3, 0, both([156.4, 160.66, 164.9, 182.9, 187.16, 191.4])); put('quadW', 3, 0, both([24.635, 28.435, 32.235, 36.035, 39.835, 47.875, 127.308, 131.108, 134.908, 138.708, 146.748, 150.548]));
mirror('jawH', 3, [-177.05, -143.73, 42.85, 54.2, 60.02, 92.5, 179.05, 250.46]); mirror('jawV', 3, [90.5]); mirror('screen', 3, [[-168.17, 1], [-153.06, 1]]);
put('feed', 7, 0, [-260.1, 259.8]); put('bendW', 7, 0, both([170.09, 175.02, 210.18, 214.41])); put('quadW', 7, 0, both([60.176, 63.976, 67.776, 71.576, 80.276, 84.076, 123.366, 127.166, 130.966, 134.766, 138.566]));
mirror('jawH', 7, [-202.98, -7, -5, 146.86, 148.86, 184.8, 218.07, 237.7]); mirror('jawV', 7, [-204.98, -76.93, 153.93, 220.07]); mirror('jawS', 7, [-98.26, 1, 108.26]); mirror('jawT', 7, [-200.98, -161.48, -102.26, -3, 92.26, 112.26, 114.26]); mirror('screen', 7, [[-177.97, 1], [-172.49, .2], [-145.16, .6]]);
put('feed', 4, 0, [-261.9, 261.6]); put('cavity', 4, 1, [-12.3, 11.8]); put('cavity', 4, 2, [-4.32, 3.96]); mirror('damper', 4, [...steps(-30.97, 1.933, 4), ...steps(25.97, 1.933, 4)]);
put('feed', 6, 0, [-258.2, 266.8]); mirror('kickerD', 6, steps(-202.93, 1.845, 15)); mirror('diluter', 6, [-42.375, -38.825, 143.24, 146.79, 150.34]); put('septumD', 6, 0, steps(-34.37, 4.91, 15)); mirror('jawH', 6, [154.25]);
/* Half length along the beam, and the radius that casts a shadow */
const SIZE = { feed: [1.4, .4], bendD: [1.9, .4], bendW: [1.9, .45], quadW: [1.7, .42], screen: [.5, -.2], septumI: [2.2, .35], septumD: [2.45, .42], cavity: [3.9, .56], neutral: [2.4, .5], kickerI: [1.95, .3], stopper: [2.5, .3], diluter: [1.7, .2], damper: [.95, .2], kickerD: [.9, .2] };
for (const g of GEAR) { const [half, r] = SIZE[g.kind] ?? [.85, -.2]; g.half = half*g.long; g.r = r; }

const apartFrom = (a, b) => { const d = abs(a-b)%C; return Math.min(d, C-d); };
const shades = [...COLD.map(([s, l]) => [s, l/2, .457]), ...GEAR.filter(g => g.r > .3).map(g => [g.s, g.half, g.r])];
/** Radius of the magnet around the beams at s in a straight section, for its shadow. Negative for bare pipes */
export function girthAt(s) { for (const [q, h, r] of shades) if (apartFrom(s, q) < h+.3) return r; return -.2; }
/* Stands under the beam pipes, wherever nothing else holds them */
for (let k = 1; k <= 8; k++) for (let x = -258, n = 0; x < 259; x += 1) {
  const s = (POINT(k)+x+C)%C, free = r => !COLD.some(([q, l]) => apartFrom(s, q) < l/2+r+.5) && !GEAR.some(g => apartFrom(s, g.s) < g.half+r); if ([1, 2, 5, 8].includes(k) && apartFrom(s, middle(k)) < 33 || !free(.7)) continue;
  GEAR.push({ kind: apart(s) < .13 ? 'standOne' : n++ % 4 === 2 && free(1) ? 'pump' : 'stand', k, beam: 0, long: 1, s, half: .2, r: -.2 }); x += 5;
}
/** Every piece with its distance outward from the middle between the beams, and its side: 1 when its own beam is the outer one */
for (const g of GEAR) { const side = g.beam ? (g.beam === 1 ? 1 : -1)*sign(lane(g.s)) : 0; g.side = side || 1; g.out = side*apart(g.s)/2; }
export { GEAR };
