// The experimental halls around the PS and the SPS, cut open above the machines: floor, walls and what stands on the floor.
// Outlines come from CERN's site maps, the lines in them from the survey. Everything else in the halls is simplified, and its place is an example
import * as THREE from 'three';
import { S } from '../../shared/js/solid.js';
import { scene } from '../view.js';
import { height } from '../survey.js';
import { person } from '../machine.js';
import { Kit } from '../surface.js';
import { plain } from '../works.js';
import { WAYS, ROOMS, SECTION, NEAR, piecesOf } from './rooms.js';
import { placer, turn } from './beamlines.js';
import { C, piece, coil, tank, legs } from './shapes.js';

const { PI, hypot, atan2, max, abs, sin, cos } = Math, THICK = .4;
const end = id => WAYS[id].at(WAYS[id].L), floorAt = (id, x, z) => height(x, z, Array.isArray(ROOMS[id].H) ? ROOMS[id].low : ROOMS[id].H);

/* Row of concrete blocks: from z0 to z1 beside or across the beam */
function blocks(add, x0, x1, y0, y1, z0, z1, step = 1.6) { add(S().box(x0, x1, y0, y1, z0, z1), C.block); const s = S(), long = abs(z1-z0) > abs(x1-x0); if (long) for (let z = z0+step; z < z1-.3; z += step) s.box(x0-.012, x1+.012, y0, y1+.012, z-.02, z+.02); else for (let x = x0+step; x < x1-.3; x += step) s.box(x-.02, x+.02, y0, y1+.012, z0-.012, z1+.012); for (let y = y0+1; y < y1-.2; y += 1) s.box(x0-.012, x1+.012, y-.012, y+.012, z0-.012, z1+.012); add(s, C.joint); }
/* Racks with electronics, their fronts to the beam */
function racks(add, x, f, z0, z1) { for (let z = z0; z < z1; z += .8) { add(S().box(x-.4, x+.4, f, f+2, z-.36, z+.36), C.box); add(S().box(x-.42, x+.42, f+.3, f+1.8, z-.28, z+.28), C.dark); } }
/* Frames with thin detector planes across the beam */
function planes(add, f, list) { for (const [z, w, h, up = 0] of list) { add(S().box(-w/2, w/2, up-h/2, up+h/2, z-.05, z+.05), C.pale); add(S().box(-w/2-.12, -w/2, f, up+h/2+.12, z-.1, z+.1).box(w/2, w/2+.12, f, up+h/2+.12, z-.1, z+.1).box(-w/2, w/2, up+h/2, up+h/2+.12, z-.1, z+.1).box(-w/2, w/2, up-h/2-.12, up-h/2, z-.1, z+.1), C.iron); } }
/* Block with a hole that takes what is left of the beam */
const dump = (add, f, z, w = 1.2, l = 3) => { blocks(add, -w, w, f, w*.8, z, z+l); add(S().box(-.35, .35, -.35, .35, z-.02, z+.4), C.iron); };
/* Large dipole of an experiment, with an opening of w by h */
function gate(add, f, z, w, h, l) { const t = max(.6, w*.35); add(S().box(-w/2-t, w/2+t, h/2, h/2+t, z-l/2, z+l/2).box(-w/2-t, w/2+t, -h/2-t, -h/2, z-l/2, z+l/2).box(-w/2-t, -w/2, -h/2, h/2, z-l/2, z+l/2).box(w/2, w/2+t, -h/2, h/2, z-l/2, z+l/2), C.blue); for (const e of [-1, 1]) add(S().box(-w/2-.1, w/2+.1, h/2-.3, h/2+.15, z+e*l/2-.22, z+e*l/2+.22).box(-w/2-.1, w/2+.1, -h/2-.15, -h/2+.3, z+e*l/2-.22, z+e*l/2+.22), C.coil); if (-h/2-t > f) add(S().box(-w/2-t*.8, w/2+t*.8, f, -h/2-t, z-l*.4, z+l*.4), C.frame); }
/* Bridge crane across a hall: along the frame p, w wide */
function crane(at, p, w, y) { const add = at(p, { level: true }); add(S().box(-w/2, w/2, y, y+.7, -.9, -.45).box(-w/2, w/2, y, y+.7, .45, .9), C.yellow); add(S().box(-1.1, 1.1, y+.7, y+1.3, -1, 1), C.dark); add(S().rod([0, y, 0], [0, y-1.6, 0], .03, 8).box(-.15, .15, y-2, y-1.6, -.12, .12), C.iron); }
/* Simple beam pipe on stands between two places of a frame */
function duct(add, f, a, b, r = .05) { add(S().rod(a, b, r, 12), C.bright); const l = hypot(b[0]-a[0], b[2]-a[2]); for (let d = 1; d < l; d += 2.5) { const t = d/l, x = a[0]+(b[0]-a[0])*t, z = a[2]+(b[2]-a[2])*t; add(S().box(x-.03, x+.03, f, a[1]-r, z-.03, z+.03), C.frame); } }

/* What stands in each hall. at: places solids at a frame, people: [frame, metres to the left, metres on, turn] */
const FILL = {
  ad(at, people) {
    for (let i = 1; i < 8; i++) { const p = end(`lne${i}`), f = floorAt('ad', p.x, p.z)-p.y, add = at(p), big = i%2; coil(at(p, { on: 1.1 }), big ? 1.7 : 1.2, big ? .62 : .48, f, i%3 ? C.white : C.steel, .07); add(S().rod([0, big ? .6 : .45, 1.1], [0, 1.5, 1.1], .13, 16).disc(.2, .25, .4, 20), C.steel); racks(add, 1.5, f, .2, 2.4); add(S().box(-1.5, -.85, f, f+.85, .3, 2).box(-1.55, -.8, f+.85, f+.9, .25, 2.05), C.box); }
    { const p = WAYS.lne1.at(17), q = WAYS.lne3.at(10); for (const c of [p, q]) { const f = floorAt('ad', c.x, c.z)-c.y, add = at(c, { level: true }); add(S().box(-1.7, 2.2, -1.42, -1.3, -1.4, 3.6), C.frame); for (const x of [-1.6, 2.1]) for (const z of [-1.3, 1, 3.5]) add(S().box(x-.07, x+.07, f, -1.42, z-.07, z+.07), C.frame); } }
    const r = WAYS.ad; for (const s of [110, 150]) at(r.at(s), { out: 5 })(S().box(-.5, .5, -1.3, .8, -1.6, 1.6), C.box); people.push([WAYS.elena.at(4), -2.2, 0, 1], [r.at(40), -4.2, 0, 2], [r.at(120), 5.5, 3, -1]);
  },
  east(at, people) {
    for (const [id, n] of [['t9', 0], ['t10', 1]]) { const p = end(id), f = floorAt('east', p.x, p.z)-p.y, add = at(p, { level: true }); planes(add, f, [[1.6, 1, 1], [2.6, 1, 1], [4.2, 1.4, 1.4], [6.2, 1.8, 1.8]]); add(S().box(-.7, .7, f, -.6, 7.2, 9.4), C.frame); add(S().box(-.65, .65, -.6, .6, 7.2, 9.4), n ? C.green : C.ochre); dump(add, f, 11, 1.4, 3.2); racks(add, -3.4, f, 1, 6); people.push([p, 2.6, 4+n*2, 2]); }
    const t = end('east'), f = floorAt('east', t.x, t.z)-t.y, add = at(t, { level: true }); add(S().box(-.3, .3, -.3, .3, -1.1, -.3), C.lead); racks(add, 5.2, f, 6, 14);
    /* the irradiation room, a thick shield around the beam */
    const w = WAYS.t9.at(8), g = floorAt('east', w.x, w.z)-w.y, b = at(w, { out: 9, on: 14, level: true }); blocks(b, -3, 3, g, g+2.6, -5, -4.2); blocks(b, -3, 3, g, g+2.6, 4.2, 5); blocks(b, 3, 3.8, g, g+2.6, -5, 5); b(S().box(-.8, .8, g, g+.9, -1.5, 1.5), C.frame); b(S().box(-.35, .35, g+.9, g+1.3, -.6, .6), C.lead);
  },
  isolde(at, people) {
    /* Two targets. Each one feeds a magnet that sorts the ions by mass, and the lines cross the hall to the experiments */
    for (const [id, big] of [['gps', 0], ['hrs', 1]]) { const p = end(id), f = floorAt('isolde', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().disc(.3, .1, .75, 24).disc(.42, .72, .8, 24), C.steel); add(S().box(-.5, .5, f, -.42, -.1, 1), C.frame); add(S().box(-.85, -.45, -.5, .6, -.2, 1), C.dark); blocks(add, -2, -1.2, f, .9, -1.6, 2); blocks(add, 1.2, 2, f, .9, -1.6, .2); }
    const o = ROOMS.isolde.points[1], q = ROOMS.isolde.points[0], a = atan2(o[0]-q[0], o[2]-q[2]), y = floorAt('isolde', -1343, 4312), h = { x: -1346.5, z: 4336, y, hx: sin(a), hz: cos(a), ox: cos(a), oz: -sin(a), turn: a, pitch: 0 }, add = at(h);
    const bow = (x, z, r, from, to) => { const pts = Array.from({ length: 13 }, (_, i) => { const t = from+(to-from)*i/12; return [cos(t), sin(t)]; }), ring = [...pts.map(([c, s]) => [x+(r+.75)*c, z+(r+.75)*s]), ...pts.reverse().map(([c, s]) => [x+(r-.75)*c, z+(r-.75)*s])]; add(S().extrude(ring, .75, 1.32, 'y'), C.blue); add(S().extrude(ring, 1.58, 2.15, 'y'), C.blue); add(S().extrude(ring.map(([u, v]) => [x+(u-x)*.97, z+(v-z)*.97]), 1.36, 1.54, 'y'), C.coil); const u = x+r*cos((from+to)/2), v = z+r*sin((from+to)/2); add(S().box(u-.5, u+.5, 0, .75, v-.4, v+.4), C.frame); };
    bow(-3.2, 1, 2.6, 0, 1.2); bow(3.6, 4, 2.6, 1.9, 3.1); duct(add, 0, [0, 1.45, 6], [0, 1.45, 56]); duct(add, 0, [-.6, 1.45, 0], [0, 1.45, 8]); duct(add, 0, [1.1, 1.45, 5], [0, 1.45, 8]);
    [[14, -1, 7], [21, 1, 8], [28, -1, 8], [35, 1, 7], [43, -1, 6], [50, 1, 5]].forEach(([z, e, l], i) => { duct(add, 0, [0, 1.45, z], [e*l, 1.45, z+l*.55]); add(S().box(-.28, .28, 1.17, 1.73, z-.35, z+.35), C.ochre); const x = e*l, w = z+l*.55; if (i%3 === 0) add(S().ring(.25, .75, w-.6, w+.6, 28).box(x-.01, x+.01, 0, .02, w, w+.01), C.steel); add(S().box(x-.8, x+.8, 0, .75, w-.8, w+.8), C.frame); add(S().box(x-.55, x+.55, .8, 1.9, w-.55, w+.55), [C.steel, C.green, C.white][i%3]); add(S().box(x+e*1.4-.4, x+e*1.4+.4, 0, 2, w-1.2, w+1.2), C.box); });
    people.push([h, 2.2, 25, 1], [h, -2.4, 37, -1]);
  },
  targets(at, people) {
    for (const [id, s] of [['h2', 2], ['h6', 2], ['m2', 2]]) { const p = WAYS[id].at(s), f = floorAt('targets', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().box(-.45, .45, -.35, .45, -1, 1), C.lead); add(S().box(-.6, .6, f, -.35, -1.2, 1.2), C.frame); }
    const p = WAYS.h2.at(24), add = at(p, { out: -9, level: true }), f = floorAt('targets', p.x, p.z)-p.y; blocks(add, -.6, .6, f, f+2.4, -14, 14); people.push([p, -6.5, 6, 1]); crane(at, WAYS.h2.at(74), 17, f+6);
  },
  ehn1(at, people) {
    for (const [id, i] of [['h2', 0], ['h4', 1], ['h6', 2]]) {
      const w = WAYS[id], f = s => { const p = w.at(s); return floorAt('ehn1', p.x, p.z)-p.y; }, from = w.L-150, p = w.at(from), add = at(p, { level: true });
      for (let k = 0; k < 4; k++) { const q = w.at(w.L-205+k*48), b = at(q, { level: true }), g = f(w.L-205+k*48); blocks(b, 2.4, 3.2, g, .9, 0, 26); blocks(b, -3.2, -2.4, g, .9, 5, 31); }
      const e = w.at(w.L-34), x = at(e, { level: true }), g = f(w.L-34); if (i === 0) { gate(x, g, 1, 2.2, 1, 3.2); gate(x, g, 7.5, 2.2, 1, 3.2); x(S().box(-3.6, 3.6, -1, 1.4, 11, 14.5).box(-3.6, 3.6, -1, 1.4, 16, 19.5), C.pale); planes(x, g, [[-2, 1.2, 1], [21, 6, 2.4], [24, 6.4, 2.8]]); }
      else if (i === 1) { x(S().box(-3.5, 3.5, g, .6, 0, 9), C.steel); x(S().box(-3.8, 3.8, .6, 1, -.3, 9.3), C.red); gate(x, g, -5, 1.4, .8, 2.4); racks(x, 5.4, g, 0, 8); } else { planes(x, g, [[0, 1, 1], [3, 1.2, 1.2], [6, 1.2, 1.2], [12, 2, 2]]); x(S().box(-1, 1, g, -.6, 7.5, 10.5), C.frame); x(S().box(-.9, .9, -.6, .9, 7.5, 10.5), C.green); racks(x, 3.6, g, 0, 12); }
      dump(x, g, 28, 1.8, 4); people.push([e, 4.4, -4, 1], [e, -4.4, 5, 2]); if (!i) crane(at, w.at(w.L-90), 40, g+8);
    }
  },
  ehn2(at, people) {
    /* A spectrometer with two large magnets. The beam passes a target and then planes of detectors, calorimeters and a muon filter */
    const p = end('m2'), f = floorAt('ehn2', p.x, p.z)-p.y, add = at(p, { level: true }); add(S().disc(.5, -2.6, -.4, 28).box(-.6, .6, f, -.48, -2.4, -.6), C.steel); planes(add, f, [[.8, 1.2, 1], [1.8, 1.4, 1.2]]); gate(add, f, 4, 2, 1.5, 1.2); planes(add, f, [[6, 2.4, 1.8], [7.4, 2.8, 2], [9, 3.2, 2.4]]);
    add(S().box(-3.2, 3.2, f, 2.6, 11, 14.4), C.pale); planes(add, f, [[16, 4, 3]]); gate(add, f, 20, 2.2, 1.2, 4); planes(add, f, [[24, 4, 3], [27, 4.4, 3.2], [30, 4.6, 3.2]]); add(S().box(-2.2, 2.2, f, 1.6, 33, 34.4), C.green); add(S().box(-2.6, 2.6, f, 1.9, 36, 38), C.ochre); blocks(add, -3, 3, f, 2.2, 40, 42.4); planes(add, f, [[44, 5, 3.4], [46, 5, 3.4]]); racks(add, -7, f, 5, 13); people.push([p, 4.6, 8, 1], [p, -5, 18, -1], [p, 5, 31, 2]);
  },
  awake(at, people) {
    /* The proton bunch enters a 10 m long column of plasma. Electrons are led in from the side, and a magnet spreads them out behind it */
    const p = end('awake'), f = floorAt('awake', p.x, p.z)-p.y, add = at(p, { level: true }), F = f; planes(add, F, []); duct(add, F, [0, 0, 0], [0, 0, 24]); add(S().disc(.22, 24, 34, 28).disc(.34, 23.6, 24, 28).disc(.34, 34, 34.4, 28), C.copper); for (const z of [25, 27, 29, 31, 33]) add(S().ring(.22, .27, z-.08, z+.08, 28).box(-.25, .25, F, -.24, z-.08, z+.08), C.dark); add(S().box(-.45, .45, F, F+.12, 23.6, 34.4), C.frame);
    duct(add, F, [0, 0, 34.4], [0, 0, 60]); duct(add, F, [1.7, 0, 5], [1.7, 0, 16], .04); duct(add, F, [1.7, 0, 16], [0, 0, 23], .04); piece(at(p, { out: 1.7, on: 16, level: true }), 'H', .5, .2, F, .04); for (const z of [7, 9, 11, 13]) piece(at(p, { out: 1.7, on: z, level: true }), 'Q', .3, .16, F, .04);
    for (const z of [38, 40.5]) piece(at(p, { on: z, level: true }), 'Q', 1, .28, F, .05); gate(add, F, 45, .7, .25, 1.4); add(S().box(-1.6, -.1, -.4, .4, 47.6, 47.7), C.pale); add(S().box(.5, 1.2, F, F+1.6, 50, 53), C.box); racks(add, -2.4, F, 25, 34); dump(add, F, 100, 1.3, 4); people.push([p, 1.5, 28, 2]);
  },
  leir() {}, fork() {},
};
/* Things that stand at the ends of the lines without a hall */
const LOOSE = {
  ntof(at, people) {
    /* Target of lead, and the pipe of the neutrons with its collimators. The second experiment lies straight above */
    const p = end('ntof'), f = SECTION.ntof.box[2], add = at(p, { level: true }), w = WAYS.ear1; add(S().disc(.75, -.35, .35, 32), C.steel); add(S().disc(.6, -.4, .4, 32), C.lead); add(S().box(-.8, .8, f, -.7, -.6, .6), C.frame); add(S().ring(.3, .42, 20, 20.3, 3).rod([0, .7, 0], [0, 19, 0], .22, 16), C.steel); add(S().box(-3.4, 3.4, 18.6, 19, -3.4, 3.4), C.block); add(S().box(-1, 1, 19, 20.2, -1, 1), C.frame); racks(add, 2.6, 19, -2.4, 2.4);
    for (const s of [40, 100, 137, 178]) at(w.at(s), { level: true })(S().ring(.3, .85, -1, 1, 28).box(-.9, .9, -1.25, -.8, -.9, .9), s%2 ? C.iron : C.lead); const q = w.at(182), b = at(q, { level: true }); b(S().box(-.45, .45, -1.25, -.4, -1.2, 1.2), C.frame); b(S().disc(.4, -.5, .5, 24), C.ochre); people.push([w.at(176), 1, 0, 1]);
  },
  hiradmat(at, people) { const w = WAYS.hiradmat, f = SECTION.hiradmat.box[2]; [14, 6].forEach((d, i) => { const add = at(w.at(w.L-d), { level: true }); add(S().box(-.55, .55, f, -.45, -1.05, 1.05), C.frame); add(S().box(-.5, .5, -.45, -.38, -1, 1), C.steel); add(S().box(-.3, .3, -.38, .35, -.9, .9), [C.steel, C.ochre][i]); }); dump(at(end('hiradmat'), { level: true }), f, 6, 1.1, 5); people.push([w.at(w.L-10), 1.1, 0, 2]); },
  fta(at) { const p = WAYS.fta.at(WAYS.fta.L-1.1), f = SECTION.fta.box[2], add = at(p, { level: true }); add(S().disc(.28, -.6, .2, 24), C.lead); add(S().revolve([[.12, .4], [.5, .4], [.7, 1], [.1, 1]], 28), C.copper); add(S().box(-.8, .8, f, -.5, -.9, 1.1), C.frame); blocks(at(p, { level: true }), -2, -1.3, f, 1.1, -2.6, 2.4); blocks(at(p, { level: true }), 1.4, 2.1, f, 1.1, -2.6, 2.4); },
};

function build(id) {
  const g = new THREE.Group(), kit = new Kit(), at = placer(kit), people = [], r = ROOMS[id]; g.name = `hall.${id}`;
  if (r) {
    const pos = [], n = r.points.length, tris = THREE.ShapeUtils.triangulateShape(r.line.map(p => new THREE.Vector2(...p)), []), s = S(), low = .45, top = p => [p[0], p[1]-.015, p[2]], bottom = p => [p[0], p[1]-low, p[2]]; for (const t of tris) { const [a, b, c] = t.map(i => r.points[i]); s.tri(top(a), top(b), top(c), [0, 1, 0], [0, 1, 0], [0, 1, 0]); }
    r.points.forEach((a, i) => { const b = r.points[(i+1)%n], l = hypot(b[0]-a[0], b[2]-a[2]), nx = (b[2]-a[2])/l, nz = -(b[0]-a[0])/l; s.quad(top(a), top(b), bottom(b), bottom(a), [nx, 0, nz]); s.quad(top(a), top(b), bottom(b), bottom(a), [-nx, 0, -nz]); }); kit.add(s, C.hall);
    r.points.forEach((a, i) => { const b = r.points[(i+1)%n], l = hypot(b[0]-a[0], b[2]-a[2]), f = { hx: (b[0]-a[0])/l, hz: (b[2]-a[2])/l }, area = r.line.reduce((o, p, k) => { const q = r.line[(k+1)%n]; return o+p[0]*q[1]-q[0]*p[1]; }, 0), e = area > 0 ? 1 : -1; if (id === 'leir' && i < 9 || id === 'fork' && i < 7) return; // the wall of the PS stands here
      const walls = piecesOf(id, i), sill = [0, ...walls.flat(), l].reduce((o, v, k, all) => k%2 && v-all[k-1] > .05 ? [...o, [all[k-1], v]] : o, []);
      for (const [p, q, door] of [...walls, ...sill.map(d => [...d, 1])]) { const m = (p+q)/2/l, w = { x: a[0]+(b[0]-a[0])*m, y: a[1]+(b[1]-a[1])*m, z: a[2]+(b[2]-a[2])*m, ...f, ox: f.hz, oz: -f.hx, turn: atan2(f.hx, f.hz), pitch: -Math.atan((b[1]-a[1])/l) }, h = (q-p)/2, x = e > 0 ? [0, THICK] : [-THICK, 0]; if (door) at(w)(S().box(e > 0 ? -.2 : -1.1, e > 0 ? 1.1 : .2, -low, -.035, -h, h), C.hall); else at(w)(S().box(...x, -low, r.top, -h-(p < .01 ? THICK : 0), h), C.wall); } });
  }
  (FILL[id] ?? LOOSE[id])?.(at, people); if (kit.p.length) g.add(new THREE.Mesh(kit.geo(), plain));
  for (const [p, out, on, turn] of people) { const x = p.x+p.ox*out+p.hx*on, z = p.z+p.oz*out+p.hz*on; g.add(person(x, r ? floorAt(id, x, z) : p.y+SECTION[id].box[2], z, turn)); } scene.add(g); return g;
}
const all = [...Object.keys(ROOMS), ...Object.keys(LOOSE)].map(id => ({ id, box: ROOMS[id]?.box ?? (id === 'ntof' ? [...WAYS.ntof.box.slice(0, 0), ...[0, 1, 2, 3].map(i => (i%2 ? max : Math.min)(WAYS.ntof.box[i], WAYS.ear1.box[i]))] : WAYS[id].box), y: ROOMS[id] ? ROOMS[id].points[0][1] : end(id).y, g: null }));
/** Show the halls near the place the viewer looks at. Each one is built the first time */
export function stepHalls(target, mpp, skip) {
  for (const h of all) { const off = (v, a, b) => max(a-v, v-b, 0), on = mpp < NEAR && !skip && hypot(off(target.x, h.box[0], h.box[1]), off(target.z, h.box[2], h.box[3]), target.y-h.y) < 60+700*mpp; if (on) h.g ??= turn.make(() => build(h.id)); if (h.g) h.g.visible = on; }
}
