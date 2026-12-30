// Where the lead ions start: Linac3, the line around to LEIR, and the Low Energy Ion Ring.
// Places, lengths and order of the magnets come from CERN's public optics and survey files. Shapes and colours are simplified
import * as THREE from 'three';
import { S, circle } from '../shared/js/solid.js';
import { scene } from './view.js';
import { walk, height, PS } from './survey.js';
import { person } from './machine.js';
import { paint, Kit } from './surface.js';
import { along } from './tunnel.js';
import { plain } from './works.js';
import { NEAR, ROOMS, hallAt } from './areas/rooms.js';
import { spare } from './areas/placed.js';

const { PI, cos, sin, hypot, atan2, atan } = Math;
const H = 2434.06, B0 = 78.5437, ARC = 6.69, back = s => B0-s;
/* The ions run anticlockwise. The walk goes the other way round, like that of the Booster, so that "outward" means the same everywhere */
export const LEIR = walk({ start: [-1431.393, 4597.264, -2.2001486+PI], H, L: B0, bends: [75.205, 55.565, 35.93, 16.295].map(s => [back(s), ARC]) });
/* Line from Linac3 to LEIR: [x, z, height above 2400 m]. It turns back on itself before it reaches the ring */
const NODES = [[-1441.85, 4540.19, 33.66], [-1440.11, 4527.74, 33.66], [-1440.66, 4523.34, 33.66], [-1439.76, 4522.44, 33.66], [-1437.3, 4522.78, 33.66], [-1436.68, 4523.9, 33.66], [-1438.43, 4527.98, 33.66], [-1439.5, 4535.65, 33.66], [-1439.43, 4537.99, 33.66], [-1429.48, 4587.73, 34.06], [-1429.45, 4588.34, 34.06], [-1429.68, 4590.71, 34.06], [-1429.99, 4591.85, 34.06], [-1433.93, 4600.46, 34.1], [-1435.46, 4602.78, 34.06]];
const QUADS = [.1, .9, 1.7, 9.7, 10.4, 10.9, 14.7, 16.4, 19.5, 22.6, 24.3, 37.3, 43.6, 54.6, 63.6, 75.1, 78.1, 89.6, 94.6, 97.1, 98.6], BENDS = [[12.8, .48], [17.6, 1.48], [21.4, 1.48], [26.2, .48], [35.4, 2.35], [42.7, .56], [84.8, .56], [87.6, .61], [90.9, 1.18], [101.3, .83]], BOXES = [15.9, 23.1, 28.4, 45, 47.3, 51.6, 55.3, 64.2, 67.7, 75.7, 79.8, 83.6];
const legs = NODES.slice(1).map((b, i) => ({ a: NODES[i], b, l: hypot(b[0]-NODES[i][0], b[1]-NODES[i][1]) })); { let s = 0; for (const g of legs) { g.s = s; s += g.l; } }
const frame = (x, z, y, hx, hz) => ({ x, y, z, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: -atan(.010913*hx+.008833*hz), r: 0 });
export function lineAt(s) { const g = legs.findLast(g => g.s <= s) ?? legs[0], t = (s-g.s)/g.l, x = g.a[0]+(g.b[0]-g.a[0])*t, z = g.a[1]+(g.b[1]-g.a[1])*t; return frame(x, z, height(x, z, 2400+g.a[2]+(g.b[2]-g.a[2])*t), (g.b[0]-g.a[0])/g.l, (g.b[1]-g.a[1])/g.l); }
lineAt.L = legs.at(-1).s+legs.at(-1).l;
/** Linac3: straight ahead of the first magnet of the line. at(0) is the entrance of the first accelerating structure */
const first = lineAt(0);
export const LINAC3 = { at: s => { const d = s-23.8, x = first.x+first.hx*d, z = first.z+first.hz*d; return { ...first, x, z, y: height(x, z, 2433.66) }; } };
/** Places of the line for the map */
export const ionLine = [LINAC3.at(-5), LINAC3.at(23)].map(p => [p.x, p.y, p.z]).concat(NODES.map(([x, z, h]) => [x, height(x, z, 2400+h), z]));

/* One floor for the whole hall: height of the floor under p, measured from the pipe */
const FLOOR_H = ROOMS.leir.H, under = p => height(p.x, p.z, FLOOR_H)-p.y, P = {
  iron: paint(0x3f6c94, .1, .5), quad: paint(0xb4483b, .1, .5), coil: paint(0xb87447, .3, .5), steel: paint(0xb9bdc0, .6, .35), frame: paint(0x71787d, .3, .6), box: paint(0xc4c5bd), dark: paint(0x3a4045), green: paint(0x4f7f6a, .1, .5), floor: paint(0x86867f), wall: paint(0xa9a9a1), kerb: paint(0xc2c3bd), yellow: paint(0xc9a03a, .1, .5),
};
let group = null;
function build() {
  const g = new THREE.Group(), kit = new Kit(), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const put = (p, solid, color, out = 0) => kit.add(S().add(solid, M.compose(new THREE.Vector3(p.x+p.ox*out, p.y, p.z+p.oz*out), Q.setFromEuler(E.set(p.pitch, p.turn, 0, 'YXZ')), one)), color);
  const feet = (p, half, low = -.5, F = under(p)) => put(p, S().box(-.34, .34, F, F+.08, -half, half).box(-.22, .22, F, low, -half*.75, -half*.45).box(-.22, .22, F, low, half*.45, half*.75), P.frame);
  const pipe = (list, r = .07) => along([{ line: circle(r, 14), paint: P.steel, round: [0, 0, 1] }], list, g, plain);
  /* Quadrupole: four poles in a square yoke, with a coil around each */
  const quad = (p, l, k = 1) => { const a = .42*k, b = .2*k, h = l/2; put(p, S().box(-a, a, b, a, -h, h).box(-a, a, -a, -b, -h, h).box(-a, -b, -b, b, -h, h).box(b, a, -b, b, -h, h), P.quad); put(p, S().box(-b, b, .09*k, b, -h-.07, h+.07).box(-b, b, -b, -.09*k, -h-.07, h+.07).box(-b, -.09*k, -b, b, -h-.07, h+.07).box(.09*k, b, -b, b, -h-.07, h+.07), P.coil); feet(p, h, -a); };
  const tank = (p, r, l) => { put(p, S().disc(r, -l/2, l/2, 32).disc(r+.05, -l/2-.03, -l/2+.03, 32).disc(r+.05, l/2-.03, l/2+.03, 32), P.steel); feet(p, l/2, -r*.8); };
  const span = (a, b, step) => Array.from({ length: Math.ceil((b-a)/step)+1 }, (_, i, l) => a+(b-a)*i/Math.max(1, Math.ceil((b-a)/step)));

  /* ----- LEIR ----- */
  const at = s => LEIR.at(back(s)), F = s => ({ ...at(s), r: 0 });
  pipe(span(0, B0, .55).map(s => ({ ...LEIR.at(Math.min(s, B0-1e-6)), r: 0 })), .08);
  const sec = [[-1.02, -.74], [.34, -.74], [.34, -.1], [-.3, -.1], [-.3, -.36], [-.54, -.36], [-.54, .36], [-.3, .36], [-.3, .1], [.34, .1], [.34, .74], [-1.02, .74]], coils = [1, -1].flatMap(e => [[.34, .56], [-.54, -.32]].map(([a, b]) => [[a, e*.12], [b, e*.12], [b, e*.36], [a, e*.36]]));
  for (const c of [16.295, 35.93, 55.565, 75.205]) {
    /* Four blocks in each corner. The two in the middle do most of the bending */
    for (const [from, to] of [[-3.345, -2.23], [-2.15, -.07], [.07, 2.15], [2.23, 3.345]]) along([{ line: sec, paint: P.iron }], span(back(c+to), back(c+from), .3).map(s => ({ ...LEIR.at(s), r: 0 })), g, plain);
    along(coils.map(line => ({ line, paint: P.coil })), span(back(c+3.45), back(c-3.45), .3).map(s => ({ ...LEIR.at(s), r: 0 })), g, plain);
    for (const e of [-1, 1]) put(at(c+e*3.5), S().box(-.54, .56, .12, .5, -.1, .1).box(-.54, .56, -.5, -.12, -.1, .1), P.coil);
    for (const d of [-2.8, -1.1, 1.1, 2.8]) put(at(c+d), S().box(-.85, .15, under(at(c+d)), -.74, -.3, .3), P.frame);
  }
  for (const s of [1.31, 2.31, 10.64, 11.64, 20.44, 21.36, 22.2, 30, 30.87, 31.8, 40.58, 41.58, 49.91, 50.92, 59.71, 60.63, 61.63, 69.14, 70.14, 71.06]) quad(at(s), .46, 1.25);
  /* Electron cooler: a cold beam of electrons runs beside the ions through the long solenoid. It enters and leaves through the towers */
  { const c = 26.115, p = at(c); put(p, S().ring(.16, .52, -1.12, 1.12, 40), P.green); feet(p, 1, -.5);
    for (const e of [-1, 1]) { const q = at(c+e*1.75); put(q, S().ring(.18, .62, -.42, .42, 36), P.green); put(q, S().rod([0, .3, 0], [0, 2.5, 0], .3, 28).rod([0, .75, 0], [0, .95, 0], .48, 28).rod([0, 1.3, 0], [0, 1.5, 0], .48, 28).rod([0, 1.85, 0], [0, 2.05, 0], .48, 28), P.steel); put(q, S().rod([0, 2.5, 0], [0, 3, 0], .52, 28), P.dark); feet(q, .4, -.6); put(at(c+e*3), S().ring(.1, .34, -.2, .2, 28), P.green); } }
  for (const s of [63.2, 64.3]) { put(at(s), S().box(-.62, .62, -.62, .75, -.36, .36), P.yellow); put(at(s), S().box(-.45, .45, .75, 1.05, -.25, .25), P.dark); feet(at(s), .36, -.62); } // accelerating cavities
  for (const [s, l, r] of [[4.4, 1.6, .3], [6.6, 1.7, .36], [8.7, 1.3, .3], [43.7, 1.5, .28], [45.7, 1.5, .28], [47.7, 1.3, .28], [66.2, 1, .26], [68.1, 1, .34]]) tank(at(s), r, l); // septa and kickers
  /* Concrete blocks around the ring, open where the line comes in */
  const way = span(0, lineAt.L, .5).map(lineAt).concat(span(-6, 24, .5).map(LINAC3.at)), clear = (p, out, d) => { const x = p.x+p.ox*out, z = p.z+p.oz*out, w = PS.wall(PS.nearest(x, z).s); return way.every(q => hypot(q.x-x, q.z-z) > d) && (x-w.x)*w.ox+(z-w.z)*w.oz > 2.5+d && !!hallAt(x, p.y, z); };
  for (let s = .9; s < B0; s += 1.72) { const p = at(s), f = under(p); if (clear(p, 4.3, 1.35)) put(p, S().box(3.9, 4.7, f, f+1.6, -.98, .98), P.wall); }

  /* ----- line ----- */
  const end = legs.at(-1).s+legs.at(-1).l; pipe(span(0, end-.05, .5).map(lineAt), .05);
  for (const s of QUADS) if (spare(lineAt(s), .4, .3)) quad(lineAt(s), .26, .72);
  for (const [s, l] of BENDS) { const p = lineAt(s), h = l/2; if (!spare(p, l+.18, .48)) continue; put(p, S().box(-.42, .42, .1, .44, -h, h).box(-.42, .42, -.44, -.1, -h, h).box(-.42, -.24, -.1, .1, -h, h), P.iron); put(p, S().box(-.24, .5, .1, .24, -h-.09, h+.09).box(-.24, .5, -.24, -.1, -h-.09, h+.09), P.coil); feet(p, h, -.44); }
  for (const s of BOXES) { const p = lineAt(s); if (!spare(p, .32, .2)) continue; put(p, S().disc(.15, -.16, .16, 20).box(-.05, .05, .1, .5, -.05, .05), P.steel); feet(p, .16, -.12); }
  for (let s = 30; s < 82; s += 5) if (spare(lineAt(s), .24, .34)) feet(lineAt(s), .12, -.05);

  /* ----- Linac3 ----- */
  const L = LINAC3.at; pipe([L(-4.6), L(23.9)].map(p => ({ ...p, r: 0 })), .05);
  /* Ion source on its high-voltage platform, two bending magnets that pick one charge state */
  { const p = L(-4.7); put(p, S().box(-1.1, 1.1, -.7, -.6, -1.5, 1.1), P.frame); for (const [x, z] of [[-1, -1.4], [1, -1.4], [-1, 1], [1, 1]]) put(p, S().rod([x, under(p), z], [x, -.7, z], .06, 10), P.kerb); put(p, S().disc(.42, -1.1, -.1, 32).disc(.56, -.95, -.75, 32).disc(.56, -.45, -.25, 32), P.coil); put(p, S().box(-.95, -.5, -.6, .9, -1.3, .5), P.box); }
  for (const s of [-2.6, -1.2]) { const p = L(s); put(p, S().box(-.5, .5, .12, .55, -.42, .42).box(-.5, .5, -.55, -.12, -.42, .42).box(-.5, -.3, -.12, .12, -.42, .42), P.iron); put(p, S().box(-.3, .6, .12, .3, -.5, .5).box(-.3, .6, -.3, -.12, -.5, .5), P.coil); feet(p, .42, -.55); }
  quad(L(-.5), .26, .72); tank(L(1.3), .3, 2.6); for (const s of [2.9, 3.3, 3.7]) quad(L(s), .24, .72);
  for (const [a, b, r] of [[4.1, 7.54, .52], [8.02, 9.52, .5], [10.05, 12.05, .48]]) { const m = (a+b)/2, l = b-a; tank(L(m), r, l); const s = S(); for (let z = -l/2+.5; z < l/2-.2; z += .8) s.box(-.16, .16, r-.03, r+.12, z-.12, z+.12); put(L(m), s, P.dark); put(L(m), S().rod([.2, r, 0], [.2, r+.75, 0], .07, 14).rod([.2, r+.7, 0], [2.6, r+.7, 0], .07, 14), P.coil); }
  for (const s of [7.78, 9.78, 12.4, 12.8, 13.2]) quad(L(s), .2, .72);
  for (const s of [15.2, 16.6, 18, 19.4]) { const p = L(s); put(p, S().box(-.3, .3, .09, .36, -.25, .25).box(-.3, .3, -.36, -.09, -.25, .25).box(-.3, -.16, -.09, .09, -.25, .25), P.iron); feet(p, .25, -.36); } // four magnets that let one charge state through
  put(L(14.2), S().box(-.2, .2, -.2, .5, -.2, .2), P.steel); for (const s of [21, 21.6, 22.8]) quad(L(s), .24, .72);
  /* Amplifiers and power supplies in rows */
  for (let s = 1; s < 13; s += .95) { const f = under(L(s)); if (clear(L(s), 3, .8)) put(L(s), S().box(2.6, 3.4, f, f+2.1, -.44, .44), P.box); }
  for (let s = 56; s < 78; s++) if (s % 9 > 1.5 && clear(lineAt(s), 4.6, 1)) { const f = under(lineAt(s)); put(lineAt(s), S().box(4.2, 5, f, f+2.1, -.46, .46), P.box); }

  /* The floor belongs to the hall, see js/areas/halls.js */
  const y = (x, z) => height(x, z, FLOOR_H); g.add(new THREE.Mesh(kit.geo(), plain));
  for (const [p, out, a] of [[LEIR.at(20), -4, .5], [LEIR.at(21), -4.4, -2.1], [LEIR.at(66), 2.3, 1], [LINAC3.at(9), 1.7, 2]]) { const x = p.x+p.ox*out, z = p.z+p.oz*out; g.add(person(x, y(x, z), z, a)); }
  scene.add(g); return g;
}
/** Show the ion machines when the target is near them. They are built the first time */
export function stepIons(target, mpp, hide) {
  const on = !hide && mpp < NEAR && hypot(target.x+1433, target.z-4575) < 160; if (on) group ??= build(); if (group) group.visible = on; return on;
}
