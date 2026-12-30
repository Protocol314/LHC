// Shapes of the magnets and instruments along the lines to the experiments. Their lengths and places come from the survey, their cross-sections are estimates.
// z runs along the beam, y = 0 is the beam. Every function takes add(solid, paint), the length l, half the size of the yoke a, the height f of the floor, and small(solid, paint) for parts that are only seen from close by
import * as THREE from 'three';
import { S } from '../../shared/js/solid.js';
import { paint } from '../surface.js';
import { P, band, bolts, folds, turned, moved } from '../tunnel.js';
import { Q as X, chamfer, ends } from '../straights.js';
import { K } from '../chain.js';

const { min, max, round, cos, sin, abs, PI } = Math, D = PI/180;
export const C = {
  red: K.red, blue: K.blue, green: paint(0x4f7f6a, .08, .5), ochre: X.ochre, coil: paint(0xb0764a, .3, .5), resin: K.resin, steel: P.steel, bright: P.bright, tank: K.tank,
  iron: P.iron, dark: paint(0x33393e, .1, .6), frame: paint(0x71787d, .3, .6), box: paint(0xc4c5bd, .05, .55), pale: P.pale, yellow: paint(0xc9a03a, .1, .5), white: paint(0xe4e5e0, .02, .5), copper: X.copper,
  wall: paint(0xa9a9a1, 0, .93), side: K.side, hall: paint(0x6b6c67, 0, .9), slab: paint(0x5f605c, 0, .92), block: paint(0xb4b1a7, 0, .92), joint: paint(0x8b887f, 0, .95), lead: paint(0x4a4e55, .3, .6), mark: paint(0xd8d8d2, 0, .7), sign: P.sign, black: P.black,
};
const span = (a, b) => [min(a, b), max(a, b)];
/** Two legs with foot plates and adjusting screws, under something that ends at height y */
export function legs(add, l, w, y, f, small = add) {
  if (y-f < .14) return; const s = S(), k = S(); for (const z of l > 1 ? [-l*.32, l*.32] : [0]) { for (const u of [-w, w]) { s.box(u-.05, u+.05, f, y-.17, z-.05, z+.05).box(u-.1, u+.1, f, f+.025, z-.1, z+.1); k.rod([u, y-.17, z], [u, y-.08, z], .03, 10); } s.box(-w-.08, w+.08, y-.08, y, z-.07, z+.07); } add(s, C.iron); small(k, C.steel);
}
/* Dipole with an iron yoke that is open on one side, and a coil above and below the gap. up: turned by a quarter, for bends upwards or downwards */
function open(add, l, a, f, up, color, small) {
  const h = l/2-min(.12, l*.14), w = a*1.15, g = a*.24, t = a*.88, m = up ? turned(PI/2) : new THREE.Matrix4(), put = (s, p, to = add) => to(S().add(s, m), p), c = .02, x0 = -w*.42, W = w*1.36, r = min(.12, a*.3);
  put(S().extrude([[-w+c, -t], [w-c, -t], [w, -t+c], [w, -g], [x0, -g], [x0, g], [w, g], [w, t-c], [w-c, t], [-w+c, t], [-w, t-c], [-w, -t+c]], -h, h), color);
  for (const e of [-1, 1]) { const y = e*g*.52, d = g*.4; put(S().race(x0+W/2+.01, 0, W-.05, 2*h+.16, r, [[-.02, y-d], [.05, y-d], [.05, y+d], [-.02, y+d]], { cs: 5 }), C.resin); }
  for (const e of [-1, 1]) put(S().box(-w*.7, w*.7, t*.45, t*.85, ...span(e*h, e*(h+.012))).box(-w*.7, w*.7, -t*.85, -t*.45, ...span(e*h, e*(h+.012))), C.iron, small);
  put(ends(2*h, (o, e, z) => o.rod([w*.96, -g*.5, z(.05)], [w*.96, g*.5, z(.05)], .012, 8).rod([w*.96, g*.5, z(.05)], [w*1.1, g*.5, z(.05)], .01, 8).rod([w*.96, -g*.5, z(.05)], [w*1.1, -g*.5, z(.05)], .01, 8)), C.copper, small);
  put(S().box(-w-.12, -w, -.09, .09, -h*.2-.1, -h*.2+.1), C.box, small); if (l > .7) for (const z of l > 1.5 ? [-l*.3, l*.3] : [0]) put(S().box(-.05, .05, t, t+.05, z-.08, z+.08), color, small);
  put(S().box(-w-.008, -w, -t*.5, -t*.5+.09, h*.3, h*.3+min(.3, l*.2)), C.sign, small); legs(add, l, a*.55, up ? -w : -t, f, small);
}
/* Dipole of the SPS type: a closed block with the coils sticking out at both ends */
function closed(add, l, a, f, up, color, small) {
  const w = a > .33 ? .8 : .5, h = a > .33 ? .448 : .36, b = l-.24, m = turned(up ? PI/2 : 0), put = (s, p, to = add) => to(S().add(s, m), p); put(S().extrude(chamfer(w/2, h/2, .022), -b/2, b/2), color);
  put(ends(b, (o, e, z) => { for (const y of [-1, 1]) o.box(-w*.36, w*.36, ...span(y*.035, y*h*.3), ...span(z(0), z(.1))); for (const x of [-1, 1]) o.box(...span(x*w*.2, x*w*.36), -h*.3, h*.3, ...span(z(0), z(.085))); }), C.resin);
  put(ends(b, (o, e, z) => o.rod([-w*.42, -h*.3, z(.05)], [-w*.42, h*.36, z(.05)], .014, 8).rod([-w*.42, h*.36, z(.05)], [-w*.3, h*.36, z(.05)], .012, 8).rod([-w*.42, -h*.3, z(.05)], [-w*.3, -h*.26, z(.05)], .012, 8)), C.copper, small);
  for (const z of l > 4 ? [-l*.3, l*.3] : [-l*.24, l*.24]) put(S().box(-.05, .05, h/2, h/2+.03, z-.08, z+.08), color, small); put(S().box(-w/2-.012, -w/2, -.03, .08, b*.3, b*.3+.32), C.sign, small); legs(add, l, .16, up ? -w/2 : -h/2, f, small);
}
/* Quadrupole: four poles in a square yoke, with a round coil on each */
function quad(add, l, a, f, color, small) {
  const h = l/2-min(.07, l*.2), big = a > .15; add(S().extrude(chamfer(a, a, a*.22), -h, h, 'z', [chamfer(a*.2, a*.2, a*.08)]), color); const coils = ends(2*h, (o, e, z) => { for (let i = 0; i < 4; i++) { const t = (45+90*i)*D; o.add(S().ring(a*.16, a*.4, ...span(z(.003), z(min(.06, l*.18))), big ? 20 : 12), moved(a*.46*cos(t), a*.46*sin(t), 0)); } }); add(coils, C.resin);
  if (big) { small(ends(2*h, (o, e, z) => { const r = a*.88, p = [[-r, -r*.5], [-r, r*.5], [-r*.5, r], [r*.5, r], [r, r*.5]]; p.forEach((q, i) => { if (i) o.rod([...p[i-1], z(.045)], [...q, z(.045)], .01, 8); }); }), C.copper); small(S().box(-a-.012, -a, -.03, .07, -min(.15, l*.3), min(.15, l*.3)).box(-.05, .05, a, a+.04, -.07, .07), C.sign); }
  legs(add, l, a*.6, -a, f, small);
}
function six(add, l, a, f, small) {
  const h = l/2-min(.03, l*.15), r = a*.95, n = 6; add(S().extrude(Array.from({ length: n }, (_, i) => [r*cos(PI/6+i*PI/3), r*sin(PI/6+i*PI/3)]), -h, h, 'z', [Array.from({ length: 12 }, (_, i) => [r*.3*cos(i*PI/6), r*.3*sin(i*PI/6)])]), C.ochre);
  add(ends(2*h, (o, e, z) => { for (let i = 0; i < n; i++) { const t = i*PI/3; o.add(S().ring(r*.09, r*.22, ...span(z(.002), z(.035)), 14), moved(r*.58*cos(t), r*.58*sin(t), 0)); } }), C.coil); legs(add, l, a*.4, -r*.87, f, small);
}
/** Vacuum vessel with round ends, flanges and a pump on top */
export function tank(add, l, r, f, color = C.tank, small = add) {
  const h = l/2; add(S().revolve([[.05, -h], [r*.7, -h+.01], [r, -h+.07], [r, h-.07], [r*.7, h-.01], [.05, h]], 32), color); add(S().add(band(r-.01, r+.035, -h+.1, .035), new THREE.Matrix4()).add(band(r-.01, r+.035, h-.1, .035), new THREE.Matrix4()), C.steel);
  small(S().add(bolts(r+.02, 18, -h+.1, .06, .008), new THREE.Matrix4()).add(bolts(r+.02, 18, h-.1, .06, .008), new THREE.Matrix4()), C.iron); add(S().rod([0, r*.8, 0], [0, r+.16, 0], r*.24, 18).rod([0, r+.16, 0], [0, r+.19, 0], r*.32, 18), C.bright); add(S().box(-r*.3, r*.3, r+.19, r+.42, -r*.3, r*.3), C.box); legs(add, l, r*.6, -r*.9, f, small);
}
function steer(add, l, a, f, small) {
  const b = a*.62, h = max(.05, l/2-.05), c = b*.16; add(S().extrude(chamfer(b, b*.86, c), -h, h, 'z', [chamfer(b*.7, b*.52, c)]), C.ochre); for (const e of [-1, 1]) add(S().extrude([[-b*.6, e*b*.24], [b*.6, e*b*.24], [b*.6, e*b*.5], [-b*.6, e*b*.5]], -h-.045, h+.045), C.coil);
  small(ends(2*h, (o, e, z) => o.box(-b*.3, b*.3, b*.86, b*.86+.02, ...span(z(-.06), z(-.02)))), C.sign); legs(add, l, b*.5, -b*.86, f, small);
}
/* Instrument in a wider piece of pipe between two flanges, with cables coming out on two sides */
function watch(add, l, a, f, p, small) {
  const h = min(l, .5)/2, r = max(p*1.9, a*.2); add(S().ring(p*.9, r, -h+.015, h-.015, 24), C.steel); add(S().ring(p*.9, r*1.3, -h, -h+.022, 24).ring(p*.9, r*1.3, h-.022, h, 24), C.bright); small(S().add(bolts(r*1.17, 8, -h+.01, .045, .006), new THREE.Matrix4()).add(bolts(r*1.17, 8, h-.01, .045, .006), new THREE.Matrix4()), C.iron);
  add(S().rod([0, r*.9, 0], [0, r+.12, 0], r*.35, 14).rod([0, r+.12, 0], [0, r+.14, 0], r*.55, 14), C.steel); add(S().rod([0, r+.14, 0], [0, r+.32, 0], r*.3, 12), C.dark); small(S().rod([-r, 0, 0], [-r-.07, 0, 0], .016, 10).rod([r, 0, 0], [r+.07, 0, 0], .016, 10), C.copper); legs(add, .2, a*.25, -r, f, small);
}
/* Collimator: a tank with two jaws and the motors that move them */
function jaws(add, l, a, f, small) {
  const h = max(.12, l/2-.12), b = a*.62, z = h > .5 ? [-h*.55, h*.55] : [0]; add(S().extrude(chamfer(b, b*.8, .03), -h, h), C.green); add(ends(2*h, (o, e, z) => o.ring(.04, b*.5, ...span(z(0), z(.03)), 24).ring(.04, b*.3, ...span(z(.03), z(.12)), 24)), C.bright);
  for (const c of z) for (const e of [-1, 1]) add(S().rod([e*b, 0, c], [e*(b+.16), 0, c], .035, 14).box(...span(e*(b+.16), e*(b+.32)), -.055, .055, c-.055, c+.055), C.black); small(S().box(-b*.9, b*.9, b*.8, b*.8+.02, -h*.9, h*.9), C.steel); small(S().box(-.06, .06, b*.8+.02, b*.8+.06, -.05, .05), C.iron); legs(add, l, b*.6, -b*.8, f, small);
}
function cavity(add, l, a, f, small) { const r = a*.9, n = max(2, round(l/.45)), s = S(); for (let i = 0; i < n; i++) { const z = -l/2+(i+.5)*l/n; s.revolve([[.06, z-l/n*.36], [r-.03, z-l/n*.36], [r, z-l/n*.3], [r, z+l/n*.3], [r-.03, z+l/n*.36], [.06, z+l/n*.36]], 32); } add(s, C.copper); add(S().box(-a*.5, a*.5, r, r+.45, -min(.35, l*.3), min(.35, l*.3)), C.box); add(S().rod([a*.2, r+.2, 0], [a*1.6, r+.2, 0], .05, 14), C.copper); legs(add, l, r*.6, -r*.9, f, small); }
/** Solenoid: a cylinder with thick end plates */
export function coil(add, l, r, f, color = C.white, hole = .12, small = add) { add(S().ring(hole, r, -l/2+.03, l/2-.03, 40), color); add(S().ring(hole*1.05, r*1.05, -l/2-.02, -l/2+.03, 40).ring(hole*1.05, r*1.05, l/2-.03, l/2+.02, 40), C.steel); small(S().add(bolts(r*.94, 20, -l/2-.02, .03, .012), new THREE.Matrix4()).add(bolts(r*.94, 20, l/2+.02, .03, .012), new THREE.Matrix4()), C.iron); legs(add, l, r*.6, -r*.92, f, small); }
/** One piece of equipment of a line. kind: as in table.js. pipe: radius of the beam pipe. sps: magnets like those of the SPS */
export function piece(add, kind, l, a, f, pipe, sps, small = add) {
  if (kind === 'H' || kind === 'V') (sps ? closed : open)(add, l, a, f, kind === 'V', sps ? C.red : C.blue, small); else if (kind === 'Q') quad(add, l, a, f, sps ? C.blue : C.red, small); else if (kind === 'S') six(add, l, a, f, small); else if (kind === 'C') steer(add, l, a, f, small);
  else if (kind === 'K') tank(add, l, a*.75, f, C.tank, small); else if (kind === 'R') cavity(add, l, a, f, small); else if (kind === 'O') coil(add, l, a*.8, f, C.white, pipe*1.3, small); else if (kind === 'L') jaws(add, l, a, f, small); else watch(add, l, a, f, pipe, small);
}
/** Flanges with a bellows between them in the beam pipe */
export function bellows(add, r) { add(folds(r+.012, .018, -.07, .07, 6), C.bright); for (const z of [-.1, .1]) { add(S().ring(r-.005, r+.05, z-.014, z+.014, 24), C.steel); add(bolts(r+.036, 8, z, .045, .006), C.iron); } }
/** Post that carries the beam pipe: foot, column, screw and a cradle around the pipe */
export function stand(add, r, f) { if (-r-f < .1) return; const y = -r-.02; add(S().box(-.13, .13, f, f+.02, -.13, .13).box(-.035, .035, f, y-.12, -.035, .035), C.iron); add(S().rod([0, y-.12, 0], [0, y-.03, 0], .016, 10), C.steel); add(S().box(-r*.9-.03, r*.9+.03, y-.03, y, -.04, .04).ring(r, r+.018, -.025, .025, 20), C.steel); }
