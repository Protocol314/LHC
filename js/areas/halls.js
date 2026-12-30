// The experimental halls around the PS and the SPS, cut open above the machines: floor, walls and what stands on the floor.
// Outlines come from CERN's site maps, the lines in them from the survey. Everything else in the halls is simplified, and its place is an example
import * as THREE from 'three';
import { S } from '../../shared/js/solid.js';
import { scene } from '../view.js';
import { height } from '../survey.js';
import { person } from '../machine.js';
import { Kit } from '../surface.js';
import { plain } from '../works.js';
import { circle } from '../../shared/js/solid.js';
import { along } from '../tunnel.js';
import { WAYS, ROOMS, PORTALS, THICK, NEAR, piecesOf, wallOf, floorOf } from './rooms.js';
import { courseOf, rounded } from './courses.js';
import { placer, turn, follow } from './beamlines.js';
import { C, piece, coil, tank, legs, bellows, stand } from './shapes.js';

const { PI, hypot, atan2, max, min, abs, sin, cos } = Math;
const end = id => WAYS[id].at(WAYS[id].L), floorAt = (id, x, z) => height(x, z, Array.isArray(ROOMS[id].H) ? ROOMS[id].low : ROOMS[id].H);

/* Row of concrete blocks: from z0 to z1 beside or across the beam */
function blocks(add, x0, x1, y0, y1, z0, z1, step = 1.6) { add(S().box(x0, x1, y0, y1, z0, z1), C.block); const s = S(), long = abs(z1-z0) > abs(x1-x0); if (long) for (let z = z0+step; z < z1-.3; z += step) s.box(x0-.012, x1+.012, y0, y1+.012, z-.02, z+.02); else for (let x = x0+step; x < x1-.3; x += step) s.box(x-.02, x+.02, y0, y1+.012, z0-.012, z1+.012); for (let y = y0+1; y < y1-.2; y += 1) s.box(x0-.012, x1+.012, y-.012, y+.012, z0-.012, z1+.012); add(s, C.joint); }
/* Racks with electronics, their fronts to the beam */
function racks(add, x, f, z0, z1) { for (let z = z0; z < z1; z += .8) { add(S().box(x-.4, x+.4, f, f+2, z-.36, z+.36), C.box); add(S().box(x-.42, x+.42, f+.3, f+1.8, z-.28, z+.28), C.dark); } }
/* Frames with thin detector planes across the beam, their strips, and the cables that leave them at the top */
function planes(add, f, list) {
  for (const [z, w, h, up = 0] of list) {
    add(S().box(-w/2, w/2, up-h/2, up+h/2, z-.03, z+.03), C.pale); add(S().box(-w/2-.12, -w/2, f, up+h/2+.12, z-.1, z+.1).box(w/2, w/2+.12, f, up+h/2+.12, z-.1, z+.1).box(-w/2, w/2, up+h/2, up+h/2+.12, z-.1, z+.1).box(-w/2, w/2, up-h/2-.12, up-h/2, z-.1, z+.1).box(-w/2-.22, -w/2+.02, f, f+.05, z-.35, z+.35).box(w/2-.02, w/2+.22, f, f+.05, z-.35, z+.35), C.iron);
    const s = S(), n = max(4, Math.round(w/.3)); for (let i = 1; i < n; i++) { const x = -w/2+w*i/n; s.box(x-.008, x+.008, up-h/2, up+h/2, z-.038, z+.038); } add(s, C.frame); const k = S(); for (let i = 0; i < n; i++) { const x = -w/2+w*(i+.5)/n; k.box(x-.05, x+.05, up+h/2+.12, up+h/2+.2, z-.07, z+.07); } add(k, C.green); add(S().rod([-w/2, up+h/2+.24, z], [w/2, up+h/2+.24, z], .03, 8).rod([w/2, up+h/2+.24, z], [w/2+.2, f+.1, z], .03, 8), C.black);
  }
}
/* Calorimeter or filter: a block built up of many modules, on a steel frame */
function modules(add, f, x0, x1, y0, y1, z0, z1, color, step = .4) { add(S().box(x0, x1, y0, y1, z0, z1), color); const s = S(); for (let x = x0+step; x < x1-.1; x += step) s.box(x-.01, x+.01, y0, y1+.012, z0-.012, z1+.012); for (let y = y0+step; y < y1-.1; y += step) s.box(x0-.012, x1+.012, y-.01, y+.01, z0-.012, z1+.012); add(s, C.dark); add(S().box(x0-.1, x0, f, y1+.1, z0, z0+.12).box(x1, x1+.1, f, y1+.1, z0, z0+.12).box(x0-.1, x0, f, y1+.1, z1-.12, z1).box(x1, x1+.1, f, y1+.1, z1-.12, z1).box(x0-.1, x1+.1, y1, y1+.1, z0, z0+.12).box(x0-.1, x1+.1, y1, y1+.1, z1-.12, z1), C.iron); if (y0 > f+.02) add(S().box(x0, x1, f, y0, z0+.1, z1-.1), C.frame); }
/* Large vessel filled with gas, with ribs and windows */
function vessel(add, f, x0, x1, y1, z0, z1, color) { add(S().box(x0, x1, f+.25, y1, z0, z1), color); const s = S(); for (let z = z0+.1; z < z1; z += (z1-z0-.2)/4-1e-6) s.box(x0-.07, x1+.07, f+.2, y1+.07, z-.05, z+.05); add(s, C.steel); add(S().box(x0+.6, x1-.6, f+.7, y1-.5, z0-.03, z0).box(x0+.6, x1-.6, f+.7, y1-.5, z1, z1+.03), C.box); for (const x of [x0+.3, x1-.3]) add(S().box(x-.15, x+.15, f, f+.25, z0+.1, z1-.1), C.frame); add(S().rod([x0+.5, y1, z1-.6], [x0+.5, y1+.6, z1-.6], .1, 14).rod([x0+.5, y1+.6, z1-.6], [x0-.6, y1+.6, z1-.6], .1, 14), C.bright); }
/* Block with a hole that takes what is left of the beam */
const dump = (add, f, z, w = 1.2, l = 3) => { blocks(add, -w, w, f, w*.8, z, z+l); add(S().box(-.35, .35, -.35, .35, z-.02, z+.4), C.iron); };
/* Large dipole of an experiment, with an opening of w by h: yoke of steel plates, and a coil on each pole that stands out at both ends */
function gate(add, f, z, w, h, l) {
  const t = max(.6, w*.35), W = w/2+t, H = h/2+t, c = .06; add(S().extrude([[-W+c, -H], [W-c, -H], [W, -H+c], [W, H-c], [W-c, H], [-W+c, H], [-W, H-c], [-W, -H+c]], z-l/2, z+l/2, 'z', [[[-w/2, -h/2], [w/2, -h/2], [w/2, h/2], [-w/2, h/2]]]), C.blue); const s = S(); for (let k = 1; k < l/.4; k++) s.box(-W-.008, W+.008, -H-.008, H+.008, z-l/2+k*.4-.008, z-l/2+k*.4+.008); add(s, C.dark);
  for (const e of [-1, 1]) { const y = e*(h/2-.16), d = .13; add(S().race(0, z, w-.12, l+.7, min(.35, w*.2), [[-.26, y-d], [0, y-d], [0, y+d], [-.26, y+d]], { cs: 6 }), C.resin); add(S().rod([W-.3, H, z+e*l*.25], [W-.3, H+.12, z+e*l*.25], .05, 12), C.steel); } add(S().box(-W-.3, -W, -.4, .3, z-.3, z+.3), C.box); add(S().rod([-W-.15, -.4, z], [-W-.15, f+.05, z], .06, 10), C.black);
  if (-H > f) add(S().box(-W*.8, W*.8, f, -H, z-l*.4, z+l*.4), C.frame);
}
/* Bridge crane across a hall: along the frame p, w wide */
function crane(at, p, w, y) { const add = at(p, { level: true }); add(S().box(-w/2, w/2, y, y+.7, -.9, -.45).box(-w/2, w/2, y, y+.7, .45, .9), C.yellow); add(S().box(-1.1, 1.1, y+.7, y+1.3, -1, 1), C.dark); add(S().rod([0, y, 0], [0, y-1.6, 0], .03, 8).box(-.15, .15, y-2, y-1.6, -.12, .12), C.iron); }
/* Simple beam pipe on stands between two places of a frame */
function duct(add, f, a, b, r = .05) { add(S().rod(a, b, r, 14), C.bright); const l = hypot(b[0]-a[0], b[2]-a[2]), u = atan2(b[0]-a[0], b[2]-a[2]), put = (x, z) => (s, p) => add(S().add(s, new THREE.Matrix4().makeRotationY(u).setPosition(x, a[1], z)), p); for (let d = 1; d < l; d += 2.5) { const t = d/l, x = a[0]+(b[0]-a[0])*t, z = a[2]+(b[2]-a[2])*t; stand(put(x, z), r, f-a[1]); if (d+1.2 < l) bellows(put(x+Math.sin(u)*1.2, z+Math.cos(u)*1.2), r); } }

/* What stands in each hall. at: places solids at a frame, people: [frame, metres to the left, metres on, turn] */
const FILL = {
  ad(at, people) {
    /* Each line ends at an experiment: traps in strong magnets, held cold and fed from above */
    const cooler = (add, x, y, z, h = .7) => { add(S().rod([x, y, z], [x, y+h, z], .09, 18).rod([x, y+h*.45, z], [x, y+h*.52, z], .15, 18), C.steel); add(S().rod([x, y+h, z], [x, y+h+.22, z], .12, 18), C.dark); add(S().rod([x+.09, y+h+.1, z], [x+.5, y+h+.3, z], .025, 8), C.black); };
    const magnet = (add, f, l, r, color) => { add(S().rod([0, 0, 0], [0, 0, l+.9], .045, 14), C.bright); coil((s, p) => { const m = S(); m.p = s.p.slice(); m.n = s.n.slice(); for (let i = 2; i < m.p.length; i += 3) m.p[i] += .45+l/2; add(m, p); }, l, r, f, color, .09); cooler(add, 0, r*.95, .45+l*.3); cooler(add, 0, r*.95, .45+l*.75, .55); add(S().ring(.045, .1, .2, .23, 24).ring(.045, .1, l+.6, l+.63, 24), C.steel); planes(add, f, [[l+1.05, .5, .5]]); };
    const tower = (add, f, h, r) => { add(S().rod([0, 0, 0], [0, 0, 1], .045, 14), C.bright); add(S().rod([0, f+.5, 1], [0, f+.5+h, 1], r, 36), C.steel); for (const y of [.5, .5+h*.5, .5+h]) add(S().rod([0, f+y-.03, 1], [0, f+y+.03, 1], r+.05, 36), C.iron); for (const x of [-r, r]) for (const z of [1-r, 1+r]) add(S().box(x-.04, x+.04, f, f+h+.2, z-.04, z+.04), C.frame); add(S().box(-r-.04, r+.04, f+h+.16, f+h+.24, 1-r-.04, 1+r+.04), C.frame); cooler(add, 0, f+h+.5, 1, .6); };
    const vessels = (add, f) => { add(S().rod([0, 0, 0], [0, 0, 4.4], .045, 14), C.bright); for (const [z, l, r] of [[1, 1.1, .42], [2.35, 1.2, .5], [3.7, 1, .36]]) { add(S().ring(.06, r, z-l/2, z+l/2, 32), C.pale); add(S().ring(.06, r+.05, z-l/2, z-l/2+.04, 32).ring(.06, r+.05, z+l/2-.04, z+l/2, 32), C.steel); add(S().box(-r*.7, r*.7, f, -r*.85, z-.1, z+.1), C.frame); cooler(add, 0, r, z, .45); } };
    const KIND = { 1: (add, f) => magnet(add, f, 1.2, .5, C.steel), 2: (add, f) => vessels(add, f), 3: (add, f) => magnet(add, f, 1.6, .62, C.white), 4: (add, f) => magnet(add, f, 1.8, .6, C.pale), 5: (add, f) => tower(add, f, 2.7, .42), 6: (add, f) => magnet(add, f, 1.5, .55, C.white), 7: (add, f) => vessels(add, f) };
    for (let i = 1; i < 8; i++) { const p = end(`lne${i}`), high = i === 1 || i === 3, f = high ? -1.35 : floorAt('ad', p.x, p.z)-p.y, add = at(p, { level: true }); KIND[i](add, f); const g = floorAt('ad', p.x, p.z)-p.y; racks(add, 1.7, high ? f : g, .2, 2.4); if (!high) { add(S().box(-1.9, -1.2, f+.82, f+.87, .3, 2).box(-1.85, -1.8, f, f+.82, .35, .4).box(-1.85, -1.8, f, f+.82, 1.9, 1.95).box(-1.3, -1.25, f, f+.82, .35, .4).box(-1.3, -1.25, f, f+.82, 1.9, 1.95), C.frame); add(S().box(-1.7, -1.35, f+.87, f+1.2, .7, 1.1), C.dark); }
      if (high) { add(S().box(-1.5, 2.3, f-.12, f, -1, 3.6), C.frame); for (const x of [-1.4, 2.2]) for (const z of [-.9, 1.3, 3.5]) add(S().box(x-.07, x+.07, g, f-.12, z-.07, z+.07), C.frame); for (const x of [-1.45, 2.25]) { for (let z = -.95; z < 3.7; z += 1.13) add(S().box(x-.02, x+.02, f, f+1.1, z-.02, z+.02), C.yellow); add(S().box(x-.02, x+.02, f+1.06, f+1.1, -.97, 3.6).box(x-.02, x+.02, f+.5, f+.53, -.97, 3.6), C.yellow); } } }
    const r = WAYS.ad; for (const s of [110, 150]) at(r.at(s), { out: 5 })(S().box(-.5, .5, -1.3, .8, -1.6, 1.6), C.box); people.push([WAYS.elena.at(4), -2.2, 0, 1], [r.at(40), -4.2, 0, 2], [r.at(120), 5.5, 3, -1]);
  },
  east(at, people) {
    for (const [id, n] of [['t9', 0], ['t10', 1]]) { const p = end(id), f = floorAt('east', p.x, p.z)-p.y, add = at(p, { level: true }); planes(add, f, [[1.6, 1, 1], [2.6, 1, 1], [4.2, 1.4, 1.4], [6.2, 1.8, 1.8]]); add(S().box(-.7, .7, f, -.6, 7.2, 9.4), C.frame); modules(add, f, -.65, .65, -.6, .6, 7.2, 9.4, n ? C.green : C.ochre, .26); dump(add, f, 11, 1.4, 3.2); racks(add, n ? 3.6 : -3.4, f, 1, 6); people.push([p, 2.6, 4+n*2, 2]); }
    const t = end('east'), f = floorAt('east', t.x, t.z)-t.y, add = at(t, { level: true }); add(S().box(-.3, .3, -.3, .3, -1.1, -.3), C.lead); racks(add, 5.2, f, 6, 14);
    /* the irradiation room, a thick shield around the beam */
    const w = WAYS.t9.at(8), g = floorAt('east', w.x, w.z)-w.y, b = at(w, { out: 9, on: 14, level: true }); blocks(b, -3, 3, g, g+2.6, -5, -4.2); blocks(b, -3, 3, g, g+2.6, 4.2, 5); blocks(b, 3, 3.8, g, g+2.6, -5, 5); b(S().box(-.8, .8, g, g+.9, -1.5, 1.5), C.frame); b(S().box(-.35, .35, g+.9, g+1.3, -.6, .6), C.lead);
  },
  isolde(at, people, g) {
    /* Two targets. The ions drawn out of them pass magnets that sort them by mass, then both ways lead into one line through the hall, and from there to the experiments */
    const w = wallOf('isolde', 0), UP = 1.3, spot = ([u, v, r]) => { const x = w.a[0]+w.hx*u+w.hz*v, z = w.a[2]+w.hz*u-w.hx*v; return [x, floorAt('isolde', x, z)+UP, z, r]; }, way = (nodes, R, from) => courseOf(rounded([...from ? [[from.x, from.y, from.z]] : [], ...nodes.map(spot)], R)), tube = (c, r = .05) => along([{ line: circle(r, 14), paint: C.bright, round: [0, 0, 1] }], follow(c, 0, c.L), g, plain), F = -UP;
    const gps = end('gps'), hrs = end('hrs'), MID = -16, last = 66, from = (p, d) => { const x = p.x+p.hx*d-w.a[0], z = p.z+p.hz*d-w.a[2]; return [x*w.hx+z*w.hz, x*w.hz-z*w.hx]; };
    const one = way([[...from(gps, 5.6), 2.4], [16.5, MID, 1.8], [last, MID]], 2, gps), two = way([[...from(hrs, 5), 2.6], [24.6, -28.6, 2.6], [28, MID, 1.8], [31, MID]], 2, hrs);
    /* Magnet along a turn of the way: yokes above and below the pipe, joined on the outer side, with a coil on each pole */
    const sorter = (c, k, wide = .55) => { const a = [], p0 = c.at(0); let s0 = null, s1 = null, n = 0, side = 1; for (let s = .1; s < c.L; s += .1) { const p = c.at(s-.1), q = c.at(s), d = p.hx*q.ox+p.hz*q.oz; if (abs(d) > .01) { if (s0 === null) { s0 = s; side = d < 0 ? 1 : -1; } s1 = s; } else if (s0 !== null && s-s1 > .3) { if (n++ === k) break; s0 = null; } } if (s0 === null) return null;
      const m = steps(c, s0, s1), e = side, box = (x0, x1, y0, y1, paint) => ({ line: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], paint }), x = v => -v*e; along([box(...[x(-wide), x(wide+.3)].sort((p, q) => p-q), .2, .62, C.blue), box(...[x(-wide), x(wide+.3)].sort((p, q) => p-q), -.62, -.2, C.blue), box(...[x(wide), x(wide+.3)].sort((p, q) => p-q), -.2, .2, C.blue)], m, g, plain);
      along([box(...[x(-wide-.12), x(-wide+.14)].sort((p, q) => p-q), .08, .19, C.resin), box(...[x(-wide-.12), x(-wide+.14)].sort((p, q) => p-q), -.19, -.08, C.resin)], steps(c, s0-.14, s1+.14), g, plain); for (const s of [s0-.08, s1+.08]) at(c.at(s))(S().box(-wide, wide, .08, .42, -.08, .08).box(-wide, wide, -.42, -.08, -.08, .08), C.resin); for (const t of [.2, .8]) at(c.at(s0+(s1-s0)*t), { level: true })(S().box(-.45, .45, F, -.62, -.2, .2), C.frame); return [s0, s1]; };
    for (const c of [one, two]) { tube(c); const n = c === one ? 1 : 2, busy = []; for (let k = 0; k < n; k++) { const r = sorter(c, k); if (r) busy.push([r[0]-.5, r[1]+.5]); } for (let s = 1.6; s < (c === one ? 17 : c.L-3); s += 1.15) { if (busy.some(([a, b]) => s > a-.3 && s < b+.3)) continue; const i = Math.round(s/1.15)%4, add = at(c.at(s)); if (i === 1 || i === 2) piece(add, 'Q', .32, .2, F, .05); else if (i === 3) piece(add, 'M', .3, .2, F, .05); else { bellows(add, .05); stand(add, .05, F); } } }
    /* Target units: the hot target in its vessel, the high voltage plate it stands on, and a shield of concrete blocks around it */
    for (const [p, big] of [[gps, 0], [hrs, 1]]) { const f = floorAt('isolde', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().disc(.3, -.15, .35, 32), C.steel); add(S().ring(.06, .4, .35, .41, 32).ring(.06, .4, -.21, -.15, 32), C.bright); add(S().ring(.06, .24, .41, .9, 28), C.pale); add(S().ring(.06, .3, .9, .95, 28), C.steel); add(S().box(-.55, .55, f+.55, f+.62, -.5, 1.1), C.steel); for (const x of [-.45, .45]) for (const z of [-.4, 1]) { add(S().rod([x, f, z], [x, f+.55, z], .06, 14), C.white); add(S().rod([x, f+.18, z], [x, f+.21, z], .09, 14).rod([x, f+.34, z], [x, f+.37, z], .09, 14), C.white); } add(S().box(-.3, .3, f+.62, -.3, -.15, .35), C.frame); add(S().rod([0, .28, .1], [0, 1.1, .1], .07, 16), C.copper); add(S().box(-.95, -.65, f+.62, .5, -.3, .8), C.dark); blocks(add, -2.1, -1.3, f, .9, -1.8, 1.9); blocks(add, 1.3, 2.1, f, .9, -1.8, 1.9); }
    /* Lines to the experiments. Each one is bent out of the common line between curved plates */
    const c0 = one, uOf = u => c0.nearest(...(([x, , z]) => [x, z])(spot([u, MID]))).s, benches = [[33, 1, 8, 'array'], [38.5, -1, 7, 'trap'], [44, 1, 7, 'drum'], [50, 1, 9, 'array'], [56, 1, 7, 'trap'], [61, 1, 6, 'drum']];
    for (const [i, [u, e, l, kind]] of benches.entries()) {
      const q = c0.at(uOf(u)); at(q)(S().box(-.3, .3, -.3, .3, -.45, .75), C.steel); at(q)(S().box(-.33, .33, -.33, .33, -.48, -.44).box(-.33, .33, -.33, .33, .74, .78), C.bright); at(q, { level: true })(S().box(-.25, .25, F, -.3, -.2, .5), C.frame);
      const c = way([[u-.3, MID], [u+.1, MID, 1.2], [u+.1+l*.7, MID+e*l*.7, 1.2], [u+l*.7+2.2, MID+e*l*.7]], 1.2); tube(c); for (const t of [.3, .37, .62, .69]) piece(at(c.at(c.L*t)), 'Q', .26, .17, F, .05); piece(at(c.at(c.L*.5)), 'M', .3, .18, F, .05); stand(at(c.at(c.L*.85)), .05, F);
      const p = c.at(c.L), add = at(p, { level: true });
      if (kind === 'array') { add(S().rod([0, 0, 0], [0, 0, .75], .05, 14), C.bright); add(S().disc(.17, .55, .95, 28), C.steel); const s = S(), k = S(); for (const [n, tilt] of [[8, 0], [5, .7], [5, -.7]]) for (let j = 0; j < n; j++) { const a = 2*PI*(j+.5)/n, d = [cos(a)*cos(tilt), sin(a)*cos(tilt), sin(tilt)], o = r => [d[0]*r, d[1]*r, .75+d[2]*r]; s.rod(o(.24), o(.62), .085, 14); k.rod(o(.62), o(.95), .13, 14); } add(s, C.steel); add(k, C.green); add(S().ring(1, 1.08, .69, .81, 48).box(-.9, .9, F, F+.1, .45, 1.05).box(-1.08, -.98, F, .2, .65, .85).box(.98, 1.08, F, .2, .65, .85), C.frame); }
      else if (kind === 'trap') { add(S().rod([0, 0, 0], [0, 0, .5], .05, 14), C.bright); add(S().rod([0, F+.35, 1.1], [0, 1.35, 1.1], .58, 36), C.white); add(S().rod([0, 1.35, 1.1], [0, 1.42, 1.1], .62, 36).rod([0, F+.3, 1.1], [0, F+.37, 1.1], .62, 36), C.steel); for (const a of [.5, 2.6, 4.7]) add(S().rod([.35*cos(a), 1.42, 1.1+.35*sin(a)], [.35*cos(a), 1.75, 1.1+.35*sin(a)], .07, 14), C.bright); for (const x of [-.45, .45]) add(S().box(x-.06, x+.06, F, F+.32, .7, 1.5), C.frame); }
      else { add(S().rod([0, 0, 0], [0, 0, .4], .05, 14), C.bright); add(S().ring(.08, .62, .4, 1.9, 40), C.pale); add(S().ring(.08, .68, .36, .42, 40).ring(.08, .68, 1.88, 1.94, 40), C.steel); for (let j = 0; j < 10; j++) { const a = 2*PI*j/10; add(S().rod([.62*cos(a), .62*sin(a), 1.15], [.82*cos(a), .82*sin(a), 1.15], .06, 12), C.copper); } add(S().box(-.5, .5, F, -.6, .6, .8).box(-.5, .5, F, -.6, 1.5, 1.7), C.frame); }
      racks(add, e*1.9, F, -.4, 1.5); if (i%2) people.push([p, -e*1.6, .4, 1+i]);
    }
    /* A second accelerator brings some of the ions to a higher energy: a row of cold vessels with cavities inside */
    const fast = way([[35.4, MID], [35.8, MID, 1.4], [42.6, -24.4, 1.4], [last+3, -24.4]], 1.4); tube(fast); at(c0.at(uOf(35.8)))(S().box(-.3, .3, -.3, .3, -.35, .5), C.steel); { const k = fast.L, t0 = k-24.5; for (let i = 0; i < 4; i++) { const p = fast.at(t0+2+i*3.1), add = at(p, { level: true }); add(S().box(-.75, .75, F+.35, 1.1, -1.2, 1.2), C.steel); add(S().box(-.8, .8, 1.1, 1.18, -1.25, 1.25).box(-.8, .8, F+.27, F+.35, -1.25, 1.25), C.iron); for (const z of [-.7, 0, .7]) add(S().rod([0, 1.18, z], [0, 1.5, z], .09, 16), C.bright); for (const x of [-.65, .65]) for (const z of [-1, 1]) add(S().box(x-.07, x+.07, F, F+.27, z-.07, z+.07), C.frame); piece(at(fast.at(t0+3.55+i*3.1)), 'Q', .24, .2, F, .05); } for (const d of [3.2, 4.4, 6.4]) piece(at(fast.at(d)), 'Q', .28, .18, F, .05); for (const d of [9, 7.4]) piece(at(fast.at(k-d)), 'Q', .4, .22, F, .05);
      const p = fast.at(k), add = at(p, { level: true }); add(S().ring(.12, .75, -4.6, -2, 44), C.white); add(S().ring(.12, .82, -4.66, -4.56, 44).ring(.12, .82, -2.04, -1.94, 44), C.steel); add(S().box(-.6, .6, F, -.7, -4.2, -3.8).box(-.6, .6, F, -.7, -2.8, -2.4), C.frame); planes(add, F, [[-1.3, .8, .8]]); dump(add, F, -.5, .7, 1.2); }
    for (let u = 20; u < last; u += 2.6) if (!benches.some(([b]) => abs(b-u) < 1.1) && abs(u-35.8) > .9) { const p = c0.at(uOf(u)), i = Math.round(u/2.6)%3; if (i === 1) piece(at(p), 'M', .3, .2, F, .05); else piece(at(p), 'Q', .3, .2, F, .05); }
    { const add = at(c0.at(c0.L), { level: true }); add(S().ring(.05, .25, -.1, .5, 24), C.steel); add(S().box(-.2, .2, F, -.25, .05, .35), C.frame); } people.push([c0.at(uOf(47)), -2.2, 0, 1]);
  },
  targets(at, people) {
    for (const [id, s] of [['h2', 2], ['h6', 2], ['m2', 2]]) { const p = WAYS[id].at(s), f = floorAt('targets', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().box(-.45, .45, -.35, .45, -1, 1), C.lead); add(S().box(-.6, .6, f, -.35, -1.2, 1.2), C.frame); }
    const p = WAYS.h2.at(24), add = at(p, { out: -9, level: true }), f = floorAt('targets', p.x, p.z)-p.y; blocks(add, -.6, .6, f, f+2.4, -14, 14); people.push([p, -6.5, 6, 1]); crane(at, WAYS.h2.at(74), 17, f+6);
  },
  ehn1(at, people) {
    for (const [id, i] of [['h2', 0], ['h4', 1], ['h6', 2]]) {
      const w = WAYS[id], f = s => { const p = w.at(s); return floorAt('ehn1', p.x, p.z)-p.y; }, from = w.L-150, p = w.at(from), add = at(p, { level: true });
      for (let k = 0; k < 4; k++) { const q = w.at(w.L-205+k*48), b = at(q, { level: true }), g = f(w.L-205+k*48); blocks(b, 2.4, 3.2, g, .9, 0, 26); blocks(b, -3.2, -2.4, g, .9, 5, 31); }
      const e = w.at(w.L-34), x = at(e, { level: true }), g = f(w.L-34); if (i === 0) { gate(x, g, 1, 2.2, 1, 3.2); gate(x, g, 7.5, 2.2, 1, 3.2); for (const z of [11, 16]) vessel(x, g, -3.6, 3.6, 1.4, z, z+3.5, C.pale); planes(x, g, [[-2, 1.2, 1], [21, 6, 2.4], [24, 6.4, 2.8]]); }
      else if (i === 1) { x(S().box(-3.5, 3.5, g, .6, 0, 9), C.steel); x(S().box(-3.8, 3.8, .6, 1, -.3, 9.3), C.red); gate(x, g, -5, 1.4, .8, 2.4); racks(x, 5.4, g, 0, 8); } else { planes(x, g, [[0, 1, 1], [3, 1.2, 1.2], [6, 1.2, 1.2], [12, 2, 2]]); x(S().box(-1, 1, g, -.6, 7.5, 10.5), C.frame); modules(x, g, -.9, .9, -.6, .9, 7.5, 10.5, C.green, .3); racks(x, 3.6, g, 0, 12); }
      dump(x, g, 28, 1.8, 4); people.push([e, 4.4, -4, 1], [e, -4.4, 5, 2]); if (!i) crane(at, w.at(w.L-90), 40, g+8);
    }
  },
  ehn2(at, people) {
    /* A spectrometer with two large magnets. The beam passes a target and then planes of detectors, calorimeters and a muon filter */
    const p = end('m2'), f = floorAt('ehn2', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().disc(.5, -2.6, -.4, 28).box(-.6, .6, f, -.48, -2.4, -.6), C.steel); planes(add, f, [[.8, 1.2, 1], [1.8, 1.4, 1.2]]); gate(add, f, 4, 2, 1.5, 1.2); planes(add, f, [[6, 2.4, 1.8], [7.4, 2.8, 2], [9, 3.2, 2.4]]);
    vessel(add, f, -3.2, 3.2, 2.6, 11, 14.4, C.pale); planes(add, f, [[16, 4, 3]]); gate(add, f, 20, 2.2, 1.2, 4); planes(add, f, [[24, 4, 3], [27, 4.4, 3.2], [30, 4.6, 3.2]]); modules(add, f, -2.2, 2.2, f+.3, 1.6, 33, 34.4, C.green, .3); modules(add, f, -2.6, 2.6, f+.3, 1.9, 36, 38, C.ochre, .5); blocks(add, -3, 3, f, 2.2, 40, 42.4); planes(add, f, [[44, 5, 3.4], [46, 5, 3.4]]); racks(add, -7, f, 5, 13); people.push([p, 4.6, 8, 1], [p, -5, 18, -1], [p, 5, 31, 2]);
  },
  awake(at, people) {
    /* The proton bunch enters a 10 m long column of plasma. Electrons are led in from the side, and a magnet spreads them out behind it */
    const p = end('awake'), f = floorAt('awake', p.x, p.z)-p.y, add = at(p, { level: true }), F = f; planes(add, F, []); duct(add, F, [0, 0, 0], [0, 0, 24]); add(S().disc(.22, 24, 34, 28).disc(.34, 23.6, 24, 28).disc(.34, 34, 34.4, 28), C.copper); for (const z of [25, 27, 29, 31, 33]) add(S().ring(.22, .27, z-.08, z+.08, 28).box(-.25, .25, F, -.24, z-.08, z+.08), C.dark); add(S().box(-.45, .45, F, F+.12, 23.6, 34.4), C.frame);
    duct(add, F, [0, 0, 34.4], [0, 0, 60]); duct(add, F, [1.7, 0, 5], [1.7, 0, 16], .04); duct(add, F, [1.7, 0, 16], [0, 0, 23], .04); piece(at(p, { out: 1.7, on: 16, level: true }), 'H', .5, .2, F, .04); for (const z of [7, 9, 11, 13]) piece(at(p, { out: 1.7, on: z, level: true }), 'Q', .3, .16, F, .04);
    for (const z of [38, 40.5]) piece(at(p, { on: z, level: true }), 'Q', 1, .28, F, .05); gate(add, F, 45, .7, .25, 1.4); add(S().box(-1.6, -.1, -.4, .4, 47.6, 47.7), C.pale); add(S().box(.5, 1.2, F, F+1.6, 50, 53), C.box); racks(add, -2.4, F, 25, 34); dump(add, F, 100, 1.3, 4); people.push([p, 1.5, 28, 2]);
  },
  leir() {}, yard(at, people) { people.push([WAYS.btp.at(24), -3.4, 0, 1]); },
};
/* Things that stand at the ends of the lines without a hall */
const LOOSE = {
  ntof(at, people) {
    /* Target of lead, and the pipe of the neutrons with its collimators. The second experiment lies straight above */
    const p = end('ntof'), f = floorOf('ntof', p), add = at(p, { level: true }), w = WAYS.ear1; add(S().disc(.75, -.35, .35, 32), C.steel); add(S().disc(.6, -.4, .4, 32), C.lead); add(S().box(-.8, .8, f, -.7, -.6, .6), C.frame); add(S().ring(.3, .42, 20, 20.3, 3).rod([0, .7, 0], [0, 19, 0], .22, 16), C.steel); add(S().box(-3.4, 3.4, 18.6, 19, -3.4, 3.4), C.block); add(S().box(-1, 1, 19, 20.2, -1, 1), C.frame); racks(add, 2.6, 19, -2.4, 2.4);
    for (const s of [40, 100, 137, 178]) at(w.at(s), { level: true })(S().ring(.3, .85, -1, 1, 28).box(-.9, .9, -1.25, -.8, -.9, .9), s%2 ? C.iron : C.lead); const q = w.at(182), b = at(q, { level: true }); b(S().box(-.45, .45, -1.25, -.4, -1.2, 1.2), C.frame); b(S().disc(.4, -.5, .5, 24), C.ochre); people.push([w.at(176), 1, 0, 1]);
  },
  hiradmat(at, people) { const w = WAYS.hiradmat, f = floorOf('hiradmat', w.at(w.L-8)); [14, 6].forEach((d, i) => { const add = at(w.at(w.L-d), { level: true }); add(S().box(-.55, .55, f, -.45, -1.05, 1.05), C.frame); add(S().box(-.5, .5, -.45, -.38, -1, 1), C.steel); add(S().box(-.3, .3, -.38, .35, -.9, .9), [C.steel, C.ochre][i]); }); dump(at(end('hiradmat'), { level: true }), f, 6, 1.1, 5); people.push([w.at(w.L-10), 1.1, 0, 2]); },
  fta(at) { const p = WAYS.fta.at(WAYS.fta.L-1.1), f = floorOf('fta', p), add = at(p, { level: true }); add(S().disc(.28, -.6, .2, 24), C.lead); add(S().revolve([[.12, .4], [.5, .4], [.7, 1], [.1, 1]], 28), C.copper); add(S().box(-.8, .8, f, -.5, -.9, 1.1), C.frame); blocks(at(p, { level: true }), -1.95, -1.3, f, 1.1, -2.6, 2.4); blocks(at(p, { level: true }), 1.35, 1.95, f, 1.1, -2.6, 2.4); },
};

/* Frames along a part of a way, for magnets that follow its turn */
const steps = (c, a, b) => follow(c, max(0, a), Math.min(c.L, b), 1).map(p => ({ ...p, r: 0 }));

function build(id) {
  const g = new THREE.Group(), kit = new Kit(), at = placer(kit), people = [], r = ROOMS[id]; g.name = `hall.${id}`;
  if (r) {
    const pos = [], n = r.points.length, tris = THREE.ShapeUtils.triangulateShape(r.line.map(p => new THREE.Vector2(...p)), []), s = S(), low = .45, top = p => [p[0], p[1]-.015, p[2]], bottom = p => [p[0], p[1]-low, p[2]]; for (const t of tris) { const [a, b, c] = t.map(i => r.points[i]); s.tri(top(a), top(b), top(c), [0, 1, 0], [0, 1, 0], [0, 1, 0]); }
    r.points.forEach((a, i) => { const b = r.points[(i+1)%n], l = hypot(b[0]-a[0], b[2]-a[2]), nx = (b[2]-a[2])/l, nz = -(b[0]-a[0])/l; s.quad(top(a), top(b), bottom(b), bottom(a), [nx, 0, nz]); s.quad(top(a), top(b), bottom(b), bottom(a), [-nx, 0, -nz]); }); kit.add(s, C.hall);
    r.points.forEach((_, i) => {
      const { a, b, l, hx, hz, open } = wallOf(id, i), e = r.turn; if (open) return;      // the wall of a ring stands here
      const frame = m => ({ x: a[0]+hx*m, y: a[1]+(b[1]-a[1])*m/l, z: a[2]+hz*m, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: -Math.atan((b[1]-a[1])/l) }), x = (p, q) => e > 0 ? [p, q] : [-q, -p], arches = PORTALS.filter(p => p.hall === id && p.wall === i), walls = piecesOf(id, i), all = [...walls, ...arches.map(p => [p.from-.5, p.to+.5])].sort((p, q) => p[0]-q[0]), sill = []; let s = 0; for (const [p, q] of [...all, [l, l]]) { if (p > s+.05) sill.push([s, p]); s = max(s, q); }
      for (const [p, q] of sill) at(frame((p+q)/2))(S().box(...x(-.2, 1.1), -low, -.035, -(q-p)/2, (q-p)/2), C.hall);
      for (const [p, q] of walls) { const h = (q-p)/2, add = at(frame((p+q)/2)), z0 = -h-(p < .01 ? THICK : 0); add(S().box(...x(0, THICK), -low, r.top, z0, h), C.wall); const line = S(), k = S(); for (let d = 5*Math.ceil(p/5); d < q-.4; d += 5) if (d > p+.4) k.box(...x(-.14, 0), -.02, r.top, d-(p+q)/2-.2, d-(p+q)/2+.2); for (let y = 1.25; y < r.top-.3; y += 1.25) line.box(...x(-.02, .01), y-.014, y+.012, -h, h); k.box(...x(-.05, THICK+.05), r.top, r.top+.08, z0, h); add(line, C.joint); add(k, C.side); }
      for (const p of arches) { const m = (p.from+p.to)/2, top = max(r.top, p.top+.5), add = at(frame(m)), hole = p.line.map(([u, v]) => [v, u-m]), grown = p.line.map(([u, v]) => [p.up+(v-p.up)*1.13, (u-m)*1.13]); add(S().extrude([[-low, p.from-.5-m], [top, p.from-.5-m], [top, p.to+.5-m], [-low, p.to+.5-m]], ...x(0, THICK), 'x', [hole]), C.wall); const foot = Math.min(...hole.map(q => q[0])); add(S().extrude([...grown.map(([v, u], k) => k === 0 || k === grown.length-1 ? [foot, u] : [max(foot, v), u]), ...hole.slice().reverse()], ...x(-.12, .02), 'x'), C.side); add(S().box(...x(-.05, THICK+.05), top, top+.08, p.from-.5-m, p.to+.5-m), C.side); }
    });
    /* joints between the slabs of the floor */
    { const w = wallOf(id, r.line.reduce((o, _, i) => wallOf(id, i).l > wallOf(id, o).l ? i : o, 0)), s = S(), t = [w.hz, -w.hx], cast = (o, d) => { const hits = []; r.points.forEach((_, i) => { const { a, b } = wallOf(id, i), ex = b[0]-a[0], ez = b[2]-a[2], q = d[0]*ez-d[1]*ex; if (abs(q) < 1e-9) return; const v = ((a[0]-o[0])*ez-(a[2]-o[1])*ex)/q, u = ((a[0]-o[0])*d[1]-(a[2]-o[1])*d[0])/q; if (u >= 0 && u < 1) hits.push(v); }); return hits.sort((p, q) => p-q); }, lift = (x, z) => (Array.isArray(r.H) ? null : floorAt(id, x, z)-.005);
      if (!Array.isArray(r.H)) for (const [d, o] of [[[w.hx, w.hz], t], [t, [w.hx, w.hz]]]) for (let k = -80; k < 80; k++) { const p = [w.a[0]+o[0]*k*6+d[0]*1e-3, w.a[2]+o[1]*k*6+d[1]*1e-3], hits = cast(p, d); for (let j = 0; j+1 < hits.length; j += 2) { const q = [hits[j], hits[j+1]].map(v => [p[0]+d[0]*v, p[1]+d[1]*v]), c = q.map(([x, z]) => [[x-o[0]*.015, z-o[1]*.015], [x+o[0]*.015, z+o[1]*.015]].map(([x, z]) => [x, lift(x, z), z])); s.quad(c[0][0], c[0][1], c[1][1], c[1][0], [0, 1, 0]); } } if (s.p.length) kit.add(s, C.slab); }
  }
  (FILL[id] ?? LOOSE[id])?.(at, people, g); if (kit.p.length) g.add(new THREE.Mesh(kit.geo(), plain));
  for (const [p, out, on, turn] of people) { const x = p.x+p.ox*out+p.hx*on, z = p.z+p.oz*out+p.hz*on; g.add(person(x, r ? floorAt(id, x, z) : p.y+(id === 'ntof' ? -1.25 : floorOf(id, WAYS[id].at(WAYS[id].L-8))), z, turn)); } scene.add(g); return g;
}
const all = [...Object.keys(ROOMS), ...Object.keys(LOOSE)].map(id => ({ id, box: ROOMS[id]?.box ?? (id === 'ntof' ? [...WAYS.ntof.box.slice(0, 0), ...[0, 1, 2, 3].map(i => (i%2 ? max : Math.min)(WAYS.ntof.box[i], WAYS.ear1.box[i]))] : WAYS[id].box), y: ROOMS[id] ? ROOMS[id].points[0][1] : end(id).y, g: null }));
/** Show the halls near the place the viewer looks at. Each one is built the first time */
export function stepHalls(target, mpp, skip) {
  turn.start();
  for (const h of all) { const off = (v, a, b) => max(a-v, v-b, 0), on = mpp < NEAR && !skip && hypot(off(target.x, h.box[0], h.box[1]), off(target.z, h.box[2], h.box[3]), target.y-h.y) < 60+700*mpp; if (on) h.g ??= turn.make(() => build(h.id)); if (h.g) h.g.visible = on; }
}
