// Shapes of the magnets and instruments along the lines to the experiments. Their lengths and places come from the survey, their cross-sections are estimates.
// z runs along the beam, y = 0 is the beam. Every function takes add(solid, paint), the length l, half the size of the yoke a, and the height f of the floor
import { S } from '../../shared/js/solid.js';
import { paint } from '../surface.js';

const { min, max, round, cos, sin, PI } = Math;
export const C = {
  red: paint(0xa8392a, .08, .45), blue: paint(0x2c5a94, .08, .45), green: paint(0x4f7f6a, .08, .5), ochre: paint(0xb58a34, .08, .5), coil: paint(0xb0764a, .3, .5), resin: paint(0xa9762a, .05, .42), steel: paint(0xb9bdc0, .6, .35), bright: paint(0xc9cccf, .75, .28),
  iron: paint(0x5d6266, .4, .55), dark: paint(0x33393e, .1, .6), frame: paint(0x71787d, .3, .6), box: paint(0xc4c5bd, .05, .55), pale: paint(0xd3d3cb, .05, .45), yellow: paint(0xc9a03a, .1, .5), white: paint(0xe4e5e0, .02, .5), copper: paint(0xb8734a, .7, .4),
  wall: paint(0xa9a9a1, 0, .93), roof: paint(0x7d7b73), side: paint(0x8f8e87, 0, .95), floor: paint(0x787872, 0, .85), hall: paint(0x6b6c67, 0, .9), block: paint(0xb4b1a7, 0, .92), joint: paint(0x8b887f, 0, .95), lead: paint(0x4a4e55, .3, .6), water: paint(0x4c7f99, .1, .3), mark: paint(0xd8d8d2, 0, .7), door: paint(0x4d5b66, .1, .6),
};
/** Two legs with a foot plate each, under something that ends at height y */
export function legs(add, l, w, y, f) {
  if (y-f < .12) return; const z = l > 1 ? l*.32 : 0, s = S(); for (const e of z ? [-1, 1] : [0]) { for (const u of [-w, w]) s.box(u-.05, u+.05, f, y-.06, e*z-.05, e*z+.05).box(u-.1, u+.1, f, f+.03, e*z-.1, e*z+.1); s.box(-w-.08, w+.08, y-.08, y, e*z-.08, e*z+.08); } add(s, C.frame);
}
/* Iron yoke that is open on one side, with a coil above and below the gap. up: turned by a quarter, for bends upwards or downwards */
function bend(add, l, a, f, up, color) {
  const h = l/2-min(.12, l*.12), q = (x0, x1, y0, y1, z0, z1) => up ? S().box(y0, y1, x0, x1, z0, z1) : S().box(x0, x1, y0, y1, z0, z1), w = a*1.15;
  add(q(-w, w, a*.22, a*.85, -h, h), color); add(q(-w, w, -a*.85, -a*.22, -h, h), color); add(q(-w, -w*.45, -a*.22, a*.22, -h, h), color);
  for (const e of [-1, 1]) { add(q(-w*.42, w*.98, ...e > 0 ? [a*.07, a*.21] : [-a*.21, -a*.07], -h-.06, h+.06), C.coil); add(q(-w*.42, w*.98, a*.07, a*.42, ...e > 0 ? [h, h+.1] : [-h-.1, -h]), C.coil); add(q(-w*.42, w*.98, -a*.42, -a*.07, ...e > 0 ? [h, h+.1] : [-h-.1, -h]), C.coil); }
  if (l > 1.5) for (const z of [-l*.3, l*.3]) add(q(-.06, .06, a*.85, a*.85+.05, z-.09, z+.09), C.frame); legs(add, l, a*.55, up ? -w : -a*.85, f);
}
/* Square yoke with four coils around the poles */
function quad(add, l, a, f, color) {
  const h = l/2-min(.08, l*.15), b = a*.48, g = a*.2, o = S(), c = S(); add(S().box(-a, a, b, a, -h, h).box(-a, a, -a, -b, -h, h).box(-a, -b, -b, b, -h, h).box(b, a, -b, b, -h, h), color);
  for (const x of [-1, 1]) for (const y of [-1, 1]) { const u = [x*g, x*b].sort((p, q) => p-q), v = [y*g, y*b].sort((p, q) => p-q); c.box(...u, ...v, -h-.07, h+.07); }
  for (const e of [-1, 1]) for (const x of [-1, 1]) for (const y of [-1, 1]) o.box(...[x*g*.7, x*a*.8].sort((p, q) => p-q), ...[y*g*.7, y*a*.8].sort((p, q) => p-q), ...[e*h, e*(h+.05)].sort((p, q) => p-q)); add(o, C.resin); add(c, C.coil); legs(add, l, a*.6, -a, f);
}
function six(add, l, a, f) { const h = l/2, r = a*.95; add(S().extrude(Array.from({ length: 6 }, (_, i) => [r*cos(PI/6+i*PI/3), r*sin(PI/6+i*PI/3)]), -h, h, 'z', [Array.from({ length: 12 }, (_, i) => [r*.4*cos(i*PI/6), r*.4*sin(i*PI/6)])]), C.ochre); for (let i = 0; i < 6; i++) { const t = i*PI/3; add(S().rod([r*.5*cos(t), r*.5*sin(t), -h-.05], [r*.5*cos(t), r*.5*sin(t), h+.05], r*.11, 8), C.coil); } legs(add, l, a*.4, -r*.85, f); }
export function tank(add, l, r, f, color = C.steel) { add(S().disc(r, -l/2, l/2, 28).disc(r+.04, -l/2-.02, -l/2+.03, 28).disc(r+.04, l/2-.03, l/2+.02, 28), color); add(S().rod([0, r*.8, 0], [0, r+.22, 0], r*.28, 14), C.bright); legs(add, l, r*.6, -r*.9, f); }
function steer(add, l, a, f) { const b = a*.62, h = max(.06, l/2-.05); add(S().box(-b, b, b*.5, b*.85, -h, h).box(-b, b, -b*.85, -b*.5, -h, h).box(-b, -b*.75, -b*.5, b*.5, -h, h).box(b*.75, b, -b*.5, b*.5, -h, h), C.ochre); add(S().box(-b*.72, b*.72, b*.28, b*.48, -h-.04, h+.04).box(-b*.72, b*.72, -b*.48, -b*.28, -h-.04, h+.04), C.coil); legs(add, l, b*.5, -b*.85, f); }
function watch(add, l, a, f, p) { const h = min(l, .5)/2, r = max(p*1.9, a*.2); add(S().disc(r, -h, h, 20).disc(r*1.25, -h, -h+.02, 20).disc(r*1.25, h-.02, h, 20), C.bright); add(S().rod([0, r, 0], [0, r+.3, 0], .035, 10).box(-.07, .07, r+.3, r+.46, -.07, .07), C.dark); legs(add, .2, a*.25, -r, f); }
function jaws(add, l, a, f) { const h = l/2, b = a*.7; add(S().box(-b, b, -b*.8, b*.8, -h, h), C.green); add(S().disc(b*.35, -h-.08, h+.08, 20), C.steel); for (const z of l > 1.2 ? [-h*.5, h*.5] : [0]) for (const e of [-1, 1]) add(S().rod([e*b, 0, z], [e*(b+.2), 0, z], .05, 12).box(e > 0 ? b+.2 : -b-.36, e > 0 ? b+.36 : -b-.2, -.07, .07, z-.08, z+.08), C.dark); legs(add, l, b*.6, -b*.8, f); }
function cavity(add, l, a, f) { const r = a*.9, n = max(2, round(l/.45)), s = S(); for (let i = 0; i < n; i++) { const z = -l/2+(i+.5)*l/n; s.ring(p0, r, z-l/n*.36, z+l/n*.36, 28); } add(s, C.copper); add(S().box(-a*.5, a*.5, r, r+.45, -min(.35, l*.3), min(.35, l*.3)), C.box); legs(add, l, r*.6, -r*.9, f); }
const p0 = .06;
export function coil(add, l, r, f, color = C.white, hole = .12) { add(S().ring(hole, r, -l/2, l/2, 32), color); add(S().ring(hole*1.05, r*1.06, -l/2-.03, -l/2+.03, 32).ring(hole*1.05, r*1.06, l/2-.03, l/2+.03, 32), C.steel); legs(add, l, r*.6, -r*.92, f); }
/** One piece of equipment of a line. kind: as in table.js. pipe: radius of the beam pipe. sps: painted like the magnets of the SPS */
export function piece(add, kind, l, a, f, pipe, sps) {
  if (kind === 'H' || kind === 'V') bend(add, l, a, f, kind === 'V', sps ? C.red : C.blue); else if (kind === 'Q') quad(add, l, a, f, sps ? C.blue : C.red); else if (kind === 'S') six(add, l, a, f); else if (kind === 'C') steer(add, l, a, f);
  else if (kind === 'K') tank(add, l, a*.75, f); else if (kind === 'R') cavity(add, l, a, f); else if (kind === 'O') coil(add, l, a*.8, f); else if (kind === 'L') jaws(add, l, a, f); else watch(add, l, a, f, pipe);
}
