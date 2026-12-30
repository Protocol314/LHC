// The four machines before the LHC, seen from inside: their tunnels and one shape for each kind of magnet, cavity and tank.
// survey.js knows where everything stands. In every shape z runs along the beam, y = 0 is the beam and x points away from the centre of the ring
import * as THREE from 'three';
import { PI, D2R, sin, cos, abs, max, hypot } from '../shared/js/util.js';
import { S, circle } from '../shared/js/solid.js';
import { scene, camera } from './view.js';
import { figure } from './machine.js';
import { paint, room, turnTo, Kit, putAt, instanced } from './surface.js';
import { P, along, band, bolts, folds, moved, tray } from './tunnel.js';
import { Q, chamfer, flange, ends } from './straights.js';
import { SPS, PS, BOOSTER, LINAC4 } from './survey.js';
import { opened, gone, withEnds, face, recess } from './transfers/junctions.js';
import { cavityGroups, around, nearby, crowd, psSide } from './injectors/catalog.js';

export const K = {
  red: paint(0xa32a18, .05, .4), blue: paint(0x1f4b8c, .05, .42), resin: paint(0xa9762a, .05, .38), rust: paint(0xa63e1c, .05, .42), lamina: paint(0x3a3e43, .25, .55), girder: paint(0xa9adad, .1, .5), mint: paint(0x62a796, .03, .45), glass: paint(0x94866a, .05, .55),
  tank: paint(0xa7abae, .85, .36), ferrite: paint(0x6d6f73, .5, .45), wall: paint(0xc3c1b8, 0, .93, 0, 1), side: paint(0xa09c92, 0, .95), ground: paint(0x94938d, 0, .68, 0, 2), beam: paint(0xe0b813, .05, .42),
};

/* ---------- tunnels ---------- */
/* Cross-sections, measured from the beam pipe. The SPS runs in a bored tunnel, the others in concrete boxes that were built in a trench.
   floor: height of the floor, bore: round lining, box: inner side, outer side and ceiling, lamp: [x, y, strength], every: distance between lamps, mark: white line on the floor */
const SHAPE = {
  sps: { floor: -1.2, bore: { x: -.58, y: -.12, r: 2.07 }, lamp: [-1.02, 1.6, 8], every: SPS.L/1728, mark: -1.25 },
  ps: { floor: -1.26, bore: { x: 0, y: 0, r: 0 }, box: [-3.3, 2.5, 3.04], lamp: [-1.75, 2.8, 15], every: PS.L/160, mark: -2.1 },
  booster: { floor: -1.26, bore: { x: 0, y: 0, r: 0 }, box: [-2.9, 2, 2.6], lamp: [-1.4, 2.36, 12], every: BOOSTER.L/40, mark: -1.6 },
  linac4: { floor: -1.25, bore: { x: 0, y: 0, r: 0 }, box: [-2.2, 2.25, 1.95], lamp: [-.55, 1.56, 7.5], every: LINAC4.L/19, mark: 60 },
};
export const all = {};                            // the four machines with their groups
function machine(id, walk) {
  const shape = SHAPE[id], group = new THREE.Group(), inner = new THREE.Group(), fine = new THREE.Group(), outer = new THREE.Group(), hung = new THREE.Group(), kerbs = [0, 1].map(() => new THREE.Group()); group.add(inner, outer, fine, ...kerbs); fine.add(hung); scene.add(group); group.visible = inner.visible = false; // outer, inner: the two halves of the walls with what is fixed to them. hung: small parts on the outer wall. kerbs: the low edge that is left of a wall
  return all[id] = { id, walk, shape, mats: room(shape), group, inner, outer, hung, kerbs, fine, windows: [], placed: [], hidden: null };
}
const sps = machine('sps', SPS), ps = machine('ps', PS), booster = machine('booster', BOOSTER), linac4 = machine('linac4', LINAC4);

/* Walls and floor in two halves. The half towards the viewer is left out, and a viewer inside sees both */
function build(m, from, to, step, shade) {
  const { floor, bore, box } = m.shape, T = .35, n = Math.ceil((to-from)/step), when = s => !opened(m.id, s), left = s => !gone(m.id, s, -1);
  const list = withEnds(m.id, Array.from({ length: n+1 }, (_, i) => from+(to-from)*i/n)).map(s => ({ ...(box && m.walk.closed ? m.walk.wall(s) : m.walk.at(s === to && m.walk.closed ? s-1e-6 : s)), s, r: shade?.(s) ?? .4, line: false }));
  let skin, back, solid, ground;
  if (box) {
    const [a, b, top] = box, cut = Math.min(a+1.9, .2), e = .004;
    skin = { line: [[cut, top], [b, top], [b, floor]], open: true }; back = { line: [[a, floor], [a, top], [cut, top]], open: true };
    solid = [{ line: [[cut, top+e], [b+e, top+e], [b+e, floor], [b+T, floor], [b+T, top+T], [cut, top+T]], paint: K.side, when }, { line: [[cut, top+e], [a-e, top+e], [a-e, floor], [a-T, floor], [a-T, top+T], [cut, top+T]].reverse(), paint: K.side, when: left }];
    [[a-T, a-e, left], [b+e, b+T, when]].forEach(([p, q, on], i) => along([{ line: [[p, floor], [q, floor], [q, floor+.3], [p, floor+.3]], paint: K.side, when: on }], list, m.kerbs[i], m.mats.swept)); ground = [[a-T, floor], [b+T, floor], [b+T, floor-.4], [a-T, floor-.4]];
  } else {
    const arc = (r, p, q, n) => Array.from({ length: n+1 }, (_, i) => { const a = (p+(q-p)*i/n)*D2R; return [bore.x+r*cos(a), bore.y+r*sin(a)]; }), LOW = Math.asin((floor-bore.y)/bore.r)/D2R, OPEN = 84, round = [bore.x, bore.y, -1];
    skin = { line: arc(bore.r, OPEN, LOW, 30), open: true, round }; back = { line: arc(bore.r, 180-LOW, OPEN, 30), open: true, round };
    solid = [{ line: [...arc(bore.r*1.003, OPEN, LOW, 30), ...arc(bore.r+.28, LOW, OPEN, 24)], paint: K.side, when }, { line: [...arc(bore.r*1.003, 180-LOW, OPEN, 30), ...arc(bore.r+.28, OPEN, 180-LOW, 24)], paint: K.side, when: left }]; along([{ line: [...arc(bore.r*1.003, LOW, -180-LOW, 14), ...arc(bore.r+.28, -180-LOW, LOW, 14)], paint: K.side }], list, m.group, m.mats.swept); ground = [[bore.x-bore.r*cos(LOW*D2R), floor], [bore.x+bore.r*cos(LOW*D2R), floor], ...arc(bore.r, LOW, -180-LOW, 14).slice(1, -1)];
  }
  along([{ line: ground, paint: K.ground }], list, m.group, m.mats.swept); along([{ ...skin, paint: K.wall, when }, solid[0]], list, m.outer, m.mats.swept); along([{ ...back, paint: K.wall, when: left }, solid[1]], list, m.inner, m.mats.swept); return list;
}
/* The beam pipe itself bends in the magnets only */
const beamFrames = (m, step) => Array.from({ length: Math.ceil(m.walk.L/step)+1 }, (_, i, l) => ({ ...m.walk.at(Math.min(i*step, m.walk.L-1e-6)), r: .4, line: false }));
export const pipe = (r, paint, x = 0, y = 0, n = 14) => ({ line: circle(r, n, x, y), paint, round: [x, y, 1] });
/* Cable tray for a curved wall: a channel turned by some angle, with cables in it */
export function channel(w, x, y, a, cables) {
  const c = cos(a*D2R), s = sin(a*D2R), at = ([u, v]) => [x+u*c-v*s, y+u*s+v*c], o = [{ line: [[-w/2, -.004], [w/2, -.004], [w/2, .07], [w/2-.004, .07], [w/2-.004, 0], [-w/2+.004, 0], [-w/2+.004, .07], [-w/2, .07]].map(at), paint: P.zinc }];
  for (let i = 0; i < cables; i++) { const r = .011+.007*((i*7)%5)/4, [u, v] = at([-w/2+.035+(w-.07)*i/(cables-1), r]); o.push(pipe(r, i%5 === 3 ? P.orange : i%4 === 1 ? P.grey : P.black, u, v, 6)); } return o;
}
/** Trays and pipes along the wall of a round tunnel, as profiles that are led along the way, so that they follow every bend. trays: [place on the wall in degrees, width, cables], tubes: heights above the middle */
export const wallLines = ({ x, y, r }, trays, tubes) => [...trays.flatMap(([deg, w, n]) => channel(w, x+(r-.07)*cos(deg*D2R), y+(r-.07)*sin(deg*D2R), deg+90, n)), ...tubes.map(v => pipe(.05, P.pale, x+Math.sqrt(r*r-v*v)-.1, y+v))];
/** The same profiles on the other side of the line x = x0 */
export const across = (list, x0) => list.map(p => ({ ...p, line: p.line.map(([x, y]) => [2*x0-x, y]).reverse(), round: p.round && [2*x0-p.round[0], p.round[1], p.round[2]] }));
/* Ceiling lamp of 1.5 m at (x, y), hung at height top */
export function lamp(k, x, y, z, top) {
  k.add(S().extrude([[x-.095, y+.03], [x-.06, y+.1], [x+.06, y+.1], [x+.095, y+.03]], z-.78, z+.78).box(x-.095, x-.085, y+.005, y+.03, z-.78, z+.78).box(x+.085, x+.095, y+.005, y+.03, z-.78, z+.78), P.pale).add(S().box(x-.083, x+.083, y+.01, y+.029, z-.768, z+.768), P.lamp);
  for (const d of [-.5, .5]) k.add(S().box(x-.012, x+.012, y+.1, top, z+d-.012, z+d+.012), P.zinc);
}

/* ---------- placing ---------- */
/** One instanced mesh for a kit. list: [[position or frame, options], ...]. parts: split a long ring, so that what is out of sight is skipped */
function set(m, kit, list, { group = m.group, parts = 1 } = {}) {
  if (!list.length) return; const g = kit.geo(), size = Math.ceil(list.length/parts);
  for (let i = 0; i < list.length; i += size) {
    const some = list.slice(i, i+size), mesh = instanced(g, some.length, m.mats.surface);
    some.forEach(([s, o], j) => { putAt(mesh, j, typeof s === 'number' ? m.walk.at(s) : s, 0, 0, { line: false, r: .4, ...o }); if (typeof s === 'number') m.placed.push({ s, mesh, j }); }); mesh.computeBoundingSphere(); group.add(mesh);
  }
}
/** Small parts of the SPS: only those within REACH of the viewer are drawn */
const REACH = 230;
function near(m, kit, list, { group = m.fine, r = .4 } = {}) {
  const mesh = instanced(kit.geo(), crowd(list, m.walk.L, REACH), m.mats.surface); mesh.frustumCulled = false; mesh.count = 0; group.add(mesh); m.windows.push({ mesh, list, r });
}
/* Steel post with a foot plate, from the floor to height top */
export const post = (k, x, z, floor, top, color = P.iron, w = .06) => k.add(S().box(x-w*1.7, x+w*1.7, floor, floor+.02, z-w*1.7, z+w*1.7).box(x-w, x+w, floor, top, z-w, z+w), color);
const people = (m, s, spots) => { figure().forEach((o, i) => { const k = new Kit(), s0 = S(); for (const [z, x, a] of spots) s0.add(o, new THREE.Matrix4().makeRotationY(a).setPosition(x, m.shape.floor, z)); set(m, k.add(s0, [P.cloth, P.vest, P.skin, P.helmet][i]), [[s, { r: .01 }]], { group: m.fine }); }); };

/* ---------- parts used in more than one machine ---------- */
/* Vacuum tank one metre long, to be stretched, and its end with a stand */
const tankKit = r => new Kit().add(S().revolve([[r-.01, -.5], [r, -.5], [r, .5], [r-.01, .5]], 32), K.tank);
function tankEnd(r, neck, floor) {
  const k = new Kit(); k.add(S().revolve([[neck, .12], [r*.8, .1], [r, 0], [r, -.03], [neck, -.03]], 32).ring(r-.02, r+.035, -.05, -.015, 32), P.steel).add(bolts(r+.016, 20, -.032, .05, .008), P.iron).add(S().ring(neck-.01, neck+.045, .14, .17, 24), P.bright);
  k.add(S().box(-r*.8, r*.8, -r-.03, -r*.7, -.23, -.13), P.iron); for (const x of [-r*.6, r*.6]) post(k, x, -.18, floor, -r*.75); return k;
}
/** Tanks with their ends. list: [position, length] */
function tanks(m, list, r, neck) { set(m, tankKit(r), list.map(([s, l]) => [s, { k: l-.3 }])); set(m, tankEnd(r, neck, m.shape.floor), list.flatMap(([s, l]) => [[s+l/2-.15, {}], [s-l/2+.15, { flip: -1 }]])); }
/* Bellows and flanges in the beam pipe */
export function joint(r, pump, floor) {
  const k = new Kit(); k.add(folds(r+.012, .018, -.07, .07, 6), P.bright); for (const z of [-.1, .1]) k.add(S().ring(r-.005, r+.05, z-.014, z+.014, 24), P.steel).add(bolts(r+.036, 8, z, .045, .006), P.iron); if (!pump) return k;
  k.add(S().rod([0, -r, .3], [0, -.42, .3], .045, 16).rod([0, -.36, .3], [0, -.39, .3], .075, 18), P.steel).add(S().box(-.14, .14, -.68, -.4, .18, .42), P.steel).add(S().box(-.18, -.14, -.66, -.42, .21, .39).box(.14, .18, -.66, -.42, .21, .39), P.black); return post(k, 0, .3, floor, -.68, P.iron, .05);
}

/* ---------- SPS ---------- */
{
  const m = sps, F = m.shape.floor, { bore } = m.shape, H = SPS.L/216, bare = s => { const h = Math.floor(s/H)%36; return h > 15 && h < 20; };
  // inside the accelerating cavities the protons fly from one drift tube to the next, without a pipe
  const free = cavityGroups(SPS.cavities).map(g => [g[0]-2.03, g.at(-1)+2.03]), tubes = list => free.reduce((o, [a, b]) => { const l = o.at(-1); if (a < l[0].s || b > l.at(-1).s) return o; const put = s => ({ ...m.walk.at(s), s, r: .4, line: false }); return [...o.slice(0, -1), [...l.filter(p => p.s < a), put(a)], [put(b), ...l.filter(p => p.s > b)]]; }, [list]);
  const out = new THREE.Group(); m.group.add(out); for (let k = 0; k < 6; k++) { const g = new THREE.Group(); build({ ...m, group: g }, k*SPS.L/6, (k+1)*SPS.L/6, 6.4, s => bare(s) ? -.1 : .4).forEach((q, i, l) => { if (!i) for (const part of tubes(l)) along([pipe(.06, P.bright)], part, g, m.mats.swept); }); out.add(g); }
  // bending magnet: 800 × 448 mm, 6.26 m long with the coil ends that rise around the beam pipe on both sides
  const L = 6.02, body = new Kit().add(S().extrude(chamfer(.4, .224, .025), -L/2, L/2), K.red), fine = new Kit(), arch = S();
  set(m, body, SPS.bends.map(([s]) => [s]), { parts: 12 });
  for (const e of [-1, 1]) for (const u of [0, PI]) { const a = e*(L/2+.005), b = e*(L/2+.135); arch.add(S().ring(.09, .225, Math.min(a, b), max(a, b), 20, u, u+PI), moved(0, u ? -.022 : .022, 0)); }
  fine.add(arch, K.resin).add(ends(L, (o, e, z) => { for (const x of [-.26, -.095]) o.box(x-.03 < -.2 ? -.225 : -.1, x-.03 < -.2 ? -.2 : -.09, -.02, .02, Math.min(z(.01), z(.13)), max(z(.01), z(.13))); }), K.resin);
  fine.add(ends(L, (o, e, z) => { o.rod([-.29, -.15, z(.06)], [-.29, .15, z(.06)], .016, 8).rod([-.29, .15, z(.06)], [-.2, .17, z(.06)], .012, 8).rod([-.29, -.15, z(.06)], [-.2, -.17, z(.06)], .012, 8).rod([-.33, -.1, z(.03)], [-.33, .16, z(.03)], .016, 8).rod([-.33, .16, z(.03)], [-.2, .2, z(.08)], .012, 8); }), Q.copper);
  for (const x of [-1, 1]) fine.add(S().box(Math.min(x*.4, x*.412), max(x*.4, x*.412), -.055, .055, -L/2, L/2), K.red); for (let z = -2.8; z < 2.9; z += .4) fine.add(S().box(-.412, -.4, .15, .19, z-.07, z+.07), K.red);
  for (const z of [-2.05, 2.05]) { fine.add(S().box(-.36, .36, -.33, -.224, z-.1, z+.1), P.iron); for (const x of z < 0 ? [-.27, .27] : [0]) { post(fine, x, z, F, -.5, P.grey, .075); fine.add(S().rod([x, -.52, z], [x, -.33, z], .04, 14).rod([x, -.45, z], [x, -.41, z], .07, 6), P.steel); } fine.add(S().box(-.05, .05, .224, .25, z-.09, z+.09), K.red).add(S().rod([0, .25, z], [0, .29, z], .03, 14), P.steel); }
  fine.add(S().box(-.415, -.4, -.02, .1, 2.2, 2.55), P.sign).add(S().rod([-.44, -.2, -3], [-.44, -.2, 3], .012, 6).rod([-.46, -.23, -3], [-.46, -.23, 3], .01, 6), P.black);
  near(m, fine, SPS.bends.map(b => b[0]));
  // quadrupole: a square block with four round coils
  const q = new Kit().add(S().extrude(chamfer(.4, .4, .085), -1.42, 1.42), K.blue), qf = new Kit(); set(m, q, SPS.quads.map(s => [s]), { parts: 6 });
  qf.add(ends(2.84, (o, e, z) => { for (let i = 0; i < 4; i++) { const a = (45+90*i)*D2R; o.add(S().ring(.055, .15, Math.min(z(.004), z(.1)), max(z(.004), z(.1)), 24), moved(.178*cos(a), .178*sin(a), 0)); } }), K.resin).add(ends(2.84, (o, e, z) => { const r = .345, p = [[-r, -.2], [-r, .2], [-.2, r], [.2, r], [r, .2], [r, -.2]]; p.forEach((a, i) => { if (i) o.rod([...p[i-1], z(.06)], [...a, z(.06)], .013, 8); }); for (const x of [-1, 1]) for (const y of [-1, 1]) o.rod([x*r, y*.14, z(.06)], [x*.27, y*.16, z(.06)], .009, 6); }), Q.copper);
  for (const e of [-1, 1]) for (const [x, y] of [[-.33, -.33], [.33, -.33], [.33, .33], [-.33, .33]]) qf.add(S().rod([x*1.02, y*1.02, e*1.415], [x*1.02, y*1.02, e*1.44], .018, 8), P.iron);
  for (const z of [-1, 1]) { qf.add(S().box(-.34, .34, -.5, -.4, z-.09, z+.09), P.iron); for (const x of [-.26, .26]) { post(qf, x, z, F, -.62, P.grey, .075); qf.add(S().rod([x, -.64, z], [x, -.5, z], .04, 14), P.steel); } qf.add(S().rod([0, .4, z], [0, .45, z], .03, 14), P.steel); } qf.add(S().box(-.415, -.4, -.04, .1, .6, .95), P.sign);
  near(m, qf, SPS.quads);
  // the small lenses and steering magnets in front of each quadrupole
  const lens = (r, l, color, y = r) => { const k = new Kit().add(S().extrude(chamfer(r, y, r*.4), -l/2, l/2), color).add(ends(l, (o, e, z) => { for (let i = 0; i < 6; i++) { const a = i*PI/3; o.add(S().box(-.035, .035, r*.32, r*.72, Math.min(z(.003), z(.04)), max(z(.003), z(.04))), moved(0, 0, 0, a)); } }), Q.coil); k.add(S().box(-r*.7, r*.7, -y-.05, -y, -l*.35, l*.35), P.iron); return post(k, 0, 0, F, -y-.05, P.grey, .06); };
  near(m, lens(.27, .36, Q.ochre), SPS.sextupoles); near(m, lens(.24, .5, Q.teal), SPS.octupoles); near(m, lens(.21, .28, P.grey, .17), SPS.steerers);
  const gaps = SPS.bends.flatMap(([s], i) => (SPS.bends[i+1]?.[0]-s < 7 ? [s+(SPS.bends[i+1][0]-s)/2] : [])); near(m, joint(.06), gaps); near(m, joint(.06, true, F), SPS.quads.map(s => s+1.98)); near(m, joint(.06), SPS.quads.flatMap(s => bare(s) ? [s+8, s+16, s+24] : []));
  // accelerating cavities of 200 MHz: sections of 4.1 m with 11 cells each. Coaxial lines bring the power in at their ends
  const cav = new Kit().add(S().ring(.375, .395, -2.03, 2.03, 40), K.tank); for (let i = 0; i <= 11; i++) cav.add(S().ring(.395, .418, -2.03+i*.369-.012, -2.03+i*.369+.012, 40), P.steel);
  for (const e of [-1, 1]) cav.add(S().ring(.06, .44, e*2.04-.018, e*2.04+.018, 40), P.steel).add(bolts(.42, 28, e*2.03, .07, .009), P.iron); for (let i = 0; i < 11; i++) cav.add(S().rod([0, .39, -1.845+i*.369], [0, .47, -1.845+i*.369], .035, 14).rod([0, .47, -1.845+i*.369], [0, .485, -1.845+i*.369], .055, 14), Q.copper);
  for (const z of [-1.4, 1.4]) { cav.add(S().extrude([[-.36, -.62], [.36, -.62], [.36, -.2], [.3, -.26], [.15, -.37], [-.15, -.37], [-.3, -.26], [-.36, -.2]], z-.05, z+.05), K.girder); for (const x of [-.28, .28]) post(cav, x, z, F, -.62, K.girder, .05); } cav.add(S().rod([-.44, -.12, -2], [-.44, -.12, 2], .022, 10).rod([-.44, -.2, -2], [-.44, -.2, 2], .022, 10), Q.copper);
  set(m, cav, SPS.cavities.map(s => [s])); const feed = new Kit().add(S().rod([-.35, .1, 0], [-.35, 1.36, 0], .085, 24).rod([.3, .2, 0], [.3, 1.2, 0], .085, 24).rod([-.35, 1.3, 0], [.62, 1.3, 0], .085, 24), Q.copper).add(S().rod([-.35, .62, 0], [-.35, .66, 0], .115, 24).rod([.3, .62, 0], [.3, .66, 0], .115, 24), P.steel).add(S().box(-.42, .4, -.12, .12, -.14, .14), P.steel);
  set(m, feed, cavityGroups(SPS.cavities).flatMap(g => [[g[0]-2.35], [g.at(-1)+2.35]]));
  tanks(m, SPS.landau.map(s => [s, 3.5]), .2, .06); tanks(m, SPS.kickers, .3, .07);
  // extraction septum, and the block that stops a beam nobody wants
  const sept = new Kit().add(S().extrude(chamfer(.32, .26, .05, .08), -1.05, 1.05), Q.teal).add(ends(2.1, (o, e, z) => o.box(-.1, .2, -.12, .12, Math.min(z(0), z(.09)), max(z(0), z(.09)))), Q.coil).add(S().box(-.2, .36, -.32, -.26, -.9, .9), P.iron); for (const z of [-.7, .7]) for (const x of [-.12, .28]) post(sept, x, z, F, -.32, P.grey, .06); sept.add(S().rod([.45, -.1, -1], [.45, -.1, 1], .03, 10).rod([.45, .05, -1], [.45, .05, 1], .03, 10), Q.copper); set(m, sept, SPS.septa.map(s => [s]));
  const dump = new Kit().add(S().box(-.85, .75, F, .72, -3.1, 3.1), Q.dump).add(S().box(-.95, .85, F, .82, -3.6, -3.1).box(-.95, .85, F, .82, 3.1, 3.6), Q.concrete).add(ends(7.2, (o, e, z) => o.ring(.07, .2, Math.min(z(0), z(.05)), max(z(0), z(.05)), 24)), P.steel); for (const z of [-1.55, 0, 1.55]) dump.add(S().box(-.86, .76, F, .725, z-.012, z+.012), P.black); set(m, dump, [[SPS.dump]]);
  // services, repeated every 8 m
  const E = m.shape.every, wall = new Kit(), roof = new Kit(), on = (deg, r = bore.r-.08) => moved(bore.x+r*cos(deg*D2R), bore.y+r*sin(deg*D2R), 0, (deg+90)*D2R), quarter = [-1.5, -.5, .5, 1.5].map(i => i*E);
  for (const [deg, w, n] of [[62, .45, 13], [47, .45, 13], [33, .4, 11]]) { tray(wall, w, .08, on(deg), n, [-E, E]); for (const z of quarter) wall.add(S().add(S().box(-w/2-.05, w/2+.05, -.045, -.005, z-.02, z+.02), on(deg)), P.zinc); }
  for (const [x, y, r, p] of [[1.22, .42, .11, P.pale], [1.27, .13, .11, P.pale], [1.36, -.16, .045, P.steel], [1.33, -.3, .045, P.steel]]) { wall.add(S().rod([x, y, -E], [x, y, E], r, 20), p); for (const z of [quarter[0], quarter[2]]) wall.add(S().add(S().ring(r-.003, r+.009, z-.025, z+.025, 20), moved(x, y, 0)).box(x, x+.2, y-.012, y+.012, z-.02, z+.02), P.zinc); }
  for (const z of [-E/2, E/2]) { lamp(roof, ...m.shape.lamp.slice(0, 2), z, 1.88); roof.add(S().rod([-2.61, -.12, z], [-2.66, -.12, z], .045, 10), P.zinc); }
  for (const [deg, w, n] of [[128, .3, 9], [141, .3, 9]]) { tray(roof, w, .06, on(deg), n, [-E, E]); for (const z of quarter) roof.add(S().add(S().box(-w/2-.03, w/2+.03, -.035, -.004, z-.018, z+.018), on(deg)), P.zinc); }
  roof.add(S().rod([-.62, 1.74, -E], [-.62, 1.74, E], .1, 22), P.zinc).add(S().rod([-2.6, -.1, -E], [-2.6, -.1, E], .03, 12), P.red);
  const spots = Array.from({ length: Math.round(SPS.L/2/E) }, (_, i) => (2*i+1)*E); near(m, wall, spots.filter(s => ![-E, 0, E].some(d => opened('sps', s+d))), { group: m.hung }); near(m, roof, spots, { group: m.inner }); people(m, 104*H, [[-.2, -1.75, 2.8], [7.4, -1.6, .3]]);
}

/* ---------- PS ---------- */
{
  const m = ps, F = m.shape.floor, [a, b, top] = m.shape.box, frames = build(m, 0, PS.L, 3.15, () => .55);
  along([pipe(.075, P.bright)], beamFrames(m, 1.5), m.group, m.mats.swept); along([...channel(.6, b-.36, 2.35, 0, 15), ...channel(.6, b-.36, 1.95, 0, 15), ...channel(.45, b-.3, 1.55, 0, 11), pipe(.11, P.pale, b-.22, 1.08), pipe(.11, P.pale, b-.22, .76), pipe(.05, P.steel, b-.14, .5), pipe(.16, P.zinc, .7, top-.26)].map(p => ({ ...p, when: s => !opened('ps', s) })), frames, m.outer, m.mats.swept);
  along([...channel(.5, a+.32, 2.35, 0, 12), pipe(.05, P.red, a+.12, 1.9)], frames, m.inner, m.mats.swept);
  const unit = new Kit(), section = open => { const [i, o] = open ? [.035, .1] : [.1, .035]; return [[-.87, -.625], [.25, -.625], [.25, -.31], [.235, -o], [-.2, -i], [-.27, -.13], [-.27, -.31], [-.565, -.31], [-.565, .31], [-.27, .31], [-.27, .13], [-.2, i], [.235, o], [.25, .31], [.25, .625], [-.87, .625]]; };
  // ten iron blocks of 417 mm, five with the gap open to the outside and five to the inside, between two coils
  for (let i = 0; i < 10; i++) { const z = -2.1+i*.4205; unit.add(S().extrude(section(i < 5), z, z+.402), K.lamina); unit.add(S().box(.05, .2, .625, .665, z+.12, z+.28), P.zinc); }
  for (const u of [-1, 1]) for (const [p, q] of [[.15, .222], [.236, .308]]) unit.add(S().race(-.01, 0, .54, 4.26, .1, [[0, u*p], [.272, u*p], [.272, u*q], [0, u*q]], { cs: 5 }), K.rust);
  for (const u of [-1, 1]) { unit.add(S().box(.545, .6, Math.min(u*.14, u*.31), max(u*.14, u*.31), -2.02, 2.02), K.girder); for (const z of [-1.89, -1.05, -.21, .63, 1.47, 1.89]) unit.add(S().extrude([[.25, u*.6], [.27, u*.6], [.6, u*.31], [.6, u*.14], [.545, u*.14], [.545, u*.31], [.25, u*.5]], z-.012, z+.012).box(.5, .62, Math.min(u*.12, u*.33), max(u*.12, u*.33), z-.05, z-.03), P.zinc); }
  for (const x of [-.8, .16]) unit.add(S().extrude([[-.64, -2.15], [-.64, 2.15], [-.78, 2.15], [-1.0, 1.1], [-1.0, -1.1], [-.78, -2.15]], x-.03, x+.03, 'x'), K.girder); unit.add(S().box(-.83, .19, -.665, -.625, -2.12, 2.12), K.girder);
  for (const z of [-1.55, 1.55]) { unit.add(S().box(-.86, .22, -.9, -.8, z-.12, z+.12), K.girder); for (const x of [-.7, .06]) { post(unit, x, z, F, -1.02, P.yellow, .08); unit.add(S().rod([x, -1.04, z], [x, -.88, z], .05, 14), P.steel); } }
  unit.add(S().box(-.882, -.87, .1, .28, -.3, .1), P.sign).add(S().rod([-.92, -.4, -2], [-.92, -.4, 2], .025, 8).rod([-.92, -.48, -2], [-.92, -.48, 2], .025, 8), Q.copper);
  // copper bars that carry the current from magnet to magnet
  for (const y of [.42, .5]) unit.add(S().rod([-.93, y, -2.2], [-.93, y, 2.2], .02, 8), P.black);
  set(m, unit, PS.units.map(([s, , t]) => [s, { flip: psSide(t), r: .6 }]), { parts: 5 });
  // cavities with ferrite rings, tuned from 2.8 to 10 MHz: two drums on a table, with the amplifier below
  const c = new Kit(); for (const z of [-.56, .56]) { c.add(S().ring(.1, .43, z-.46, z+.46, 40), K.ferrite); for (const d of [-.47, -.235, 0, .235, .47]) c.add(S().ring(.43, .455, z+d-.02, z+d+.02, 40), Q.copper); c.add(S().rod([-.3, .44, z], [-.3, .72, z], .03, 12).rod([.3, .44, z], [.3, .72, z], .03, 12), Q.copper); }
  c.add(S().box(-.5, .5, .72, .76, -1.05, 1.05).box(-.42, .42, .76, .92, -.9, -.2), P.zinc).add(S().ring(.08, .2, -.08, .08, 30), Q.ceramic).add(S().box(-.5, .5, -.6, -.52, -1.08, 1.08), K.girder).add(S().box(-.42, .42, -1.16, -.62, -.62, .62), P.box).add(S().box(-.43, -.42, -1.08, -.7, -.5, -.05).box(-.43, -.42, -1.08, -.7, .05, .5), P.iron); for (const x of [-.44, .44]) for (const z of [-1, 1]) post(c, x, z, F, -.6, K.girder, .045); for (const z of [-1.1, 1.1]) c.add(flange(.13, z), P.bright);
  set(m, c, PS.cavities.map(s => [s]));
  // copper-plated tanks for 20, 40 and 80 MHz, with the amplifier on top
  const t = new Kit().add(S().revolve([[.08, -.42], [.42, -.42], [.5, -.34], [.5, .34], [.42, .42], [.08, .42]], 40), Q.copper).add(S().ring(.5, .53, -.02, .02, 40), P.steel).add(S().rod([0, .48, 0], [0, .7, 0], .14, 24), P.steel).add(S().box(-.26, .26, .7, 1.45, -.28, .28), P.box).add(S().box(-.27, -.26, .8, 1.35, -.2, .2), P.iron).add(S().box(-.4, .4, -.62, -.48, -.3, .3), K.girder); for (const x of [-.3, .3]) post(t, x, 0, F, -.62, K.girder, .07); for (const z of [-.46, .46]) t.add(flange(.13, z), P.bright);
  set(m, t, PS.tanks.map(([s]) => [s])); tanks(m, PS.kickers.map(([s, l]) => [s, max(l, .7)]), .3, .08);
  const used = [...PS.cavities, ...PS.tanks.map(q => q[0]), ...PS.kickers.map(q => q[0])], rest = PS.gaps.filter(([s]) => !used.includes(s)); set(m, joint(.08, true, F), rest.map(([s]) => [s-.32]), { group: m.fine });
  const small = new Kit().add(S().extrude(chamfer(.24, .24, .08), -.08, .08), K.blue).add(ends(.16, (o, e, z) => { for (let i = 0; i < 4; i++) o.add(S().box(-.05, .05, .1, .18, Math.min(z(.002), z(.04)), max(z(.002), z(.04))), moved(0, 0, 0, (45+90*i)*D2R)); }), Q.coil).add(S().box(-.2, .2, -.3, -.24, -.08, .08), P.iron); post(small, 0, 0, F, -.3, P.grey, .05); set(m, small, rest.map(([s]) => [s+.38]), { group: m.fine });
  lights(m, 160, [[2.35, .68], [1.95, .68], [1.55, .55], [.97, .33], [.65, .33]]); people(m, PS.view, [[1.2, -2.2, 2.6], [5.2, -2.5, -.5]]);
}

/* ---------- Booster ---------- */
{
  const m = booster, F = m.shape.floor, [a, b, top] = m.shape.box, frames = build(m, 0, BOOSTER.L, 1.2, () => .4), rings = [-.72, -.36, 0, .36];
  along(rings.map(y => pipe(.062, P.bright, 0, y)), beamFrames(m, .4), m.group, m.mats.swept); along([...channel(.5, b-.32, 2.05, 0, 13), ...channel(.5, b-.32, 1.7, 0, 13), pipe(.1, P.pale, b-.2, 1.25), pipe(.1, P.pale, b-.2, .98), pipe(.045, P.steel, b-.12, .76)].map(p => ({ ...p, when: s => !opened('booster', s) })), frames, m.outer, m.mats.swept); along([...channel(.4, a+.28, 2.05, 0, 10), pipe(.045, P.red, a+.12, 1.6)], frames, m.inner, m.mats.swept);
  // bending magnet for four beams: one iron block with four gaps, closed by steel plates on the side of the passage
  const k = new Kit(), L = 1.5, x0 = -.265, slots = rings.flatMap(y => [[x0, y-.036], [.245, y-.036], [.245, y+.036], [x0, y+.036]]); k.add(S().extrude([[.507, .59], [.507, -.95], [x0, -.95], ...slots, [x0, .59]], -L/2, L/2), K.mint);
  k.add(S().box(.507, .53, -.4, -.2, -L/2, L/2).box(.507, .53, .1, .3, -L/2, L/2).box(-.1, .4, .59, .62, -.5, .5), K.mint);
  for (const y of rings) {
    k.add(S().box(-.29, x0, y-.125, y+.125, -L/2+.03, L/2-.03), K.lamina); for (const u of [-.07, .07]) for (let z = -.65; z < .7; z += .13) k.add(S().rod([-.33, y+u, z], [-.29, y+u, z], .011, 6).rod([-.305, y+u, z], [-.29, y+u, z], .02, 6), P.steel);
    k.add(S().box(-.245, -.13, y-.032, y+.032, -L/2-.02, L/2+.02).box(.13, .245, y-.032, y+.032, -L/2-.02, L/2+.02), K.glass);
    k.add(ends(L, (o, e, z) => { for (const u of [-1, 1]) for (const x of [-.187, .187]) o.rod([x, y+u*.016, z(0)], [x, y+u*.03, z(.05)], .036, 10).rod([x, y+u*.03, z(.05)], [x*.9, y+u*.125, z(.1)], .036, 10).rod([x*.9, y+u*.125, z(.1)], [0, y+u*.13, z(.115)], .036, 10); }), K.glass);
  }
  for (const z of [-.5, .5]) { k.add(S().box(-.24, .48, -1.03, -.95, z-.1, z+.1), P.iron); for (const x of [-.16, .4]) post(k, x, z, F, -1.03, P.grey, .08); } k.add(S().box(-.28, -.264, -.55, -.52, -.3, .3), P.sign); k.add(S().rod([-.42, -.9, -.8], [-.42, .55, -.8], .022, 10).rod([.42, -.9, .8], [.42, .55, .8], .022, 10), Q.copper);
  set(m, k, BOOSTER.bends.map(([s]) => [s, { r: .5 }]), { parts: 4 });
  // quadrupoles, also four on top of each other
  for (const len of [.504, .879]) {
    const q = new Kit(), l = len-.12, w = .34; q.add(S().extrude([[-w+.04, -.95], [w-.04, -.95], [w, -.91], [w, .55], [w-.04, .59], [-w+.04, .59], [-w, .55], [-w, -.91]], -l/2, l/2, 'z', rings.map(y => circle(.075, 20, 0, y))), K.mint); for (const y of [-.54, -.18, .18]) q.add(S().box(-w-.012, w+.012, y-.012, y+.012, -l/2-.006, l/2+.006), P.zinc);
    q.add(ends(l, (o, e, z) => { for (const y of rings) for (let i = 0; i < 4; i++) { const g = (45+90*i)*D2R; o.add(S().ring(.018, .058, Math.min(z(0), z(.055)), max(z(0), z(.055)), 14), moved(.128*cos(g), y+.128*sin(g)*.98, 0)); } }), Q.coil).add(S().box(-w-.03, -w, -.86, .5, -.05, .05), Q.copper); for (const x of [-.24, .24]) post(q, x, 0, F, -.95, P.grey, .08);
    set(m, q, BOOSTER.quads.filter(n => n[1] === len).map(([s]) => [s, { r: .42 }]));
  }
  // cavities filled with rings of magnetic tape, a pair of cells for each beam in one rack
  const c = new Kit(); for (const z of [-.53, .53]) for (const y of rings) { c.add(S().box(-.33, .33, y-.155, y+.155, z-.43, z+.43), P.pale); for (let i = 0; i < 6; i++) c.add(S().box(-.345, .345, y-.165, y+.165, z-.44+i*.17, z-.42+i*.17), P.zinc); c.add(S().box(-.42, -.345, y-.1, y+.06, z-.3, z+.3), P.box).add(S().rod([-.42, y, z-.2], [-.5, y-.1, z-.2], .014, 8).rod([-.42, y, z+.2], [-.5, y-.1, z+.2], .014, 8), P.black); }
  for (const x of [-.38, .38]) for (const z of [-1.02, 0, 1.02]) c.add(S().box(x-.025, x+.025, F, .6, z-.025, z+.025), K.girder); c.add(S().box(-.4, .4, .56, .6, -1.04, 1.04).box(-.4, .4, -.93, -.89, -1.04, 1.04), K.girder); set(m, c, BOOSTER.cavities.map(s => [s, { r: .42 }]));
  // kickers and septa: four small tanks in a frame
  const h = new Kit(), g = new Kit(); for (const y of rings) { h.add(S().add(S().ring(.145, .155, -.5, .5, 26), moved(0, y, 0)), K.tank); g.add(S().add(S().ring(.055, .172, -.02, .02, 26), moved(0, y, 0)), P.steel); }
  for (const x of [-.24, .24]) g.add(S().box(x-.025, x+.025, F, .58, -.1, -.05), K.girder); for (const y of [-.9, -.54, -.18, .18, .55]) g.add(S().box(-.24, .24, y-.012, y+.012, -.1, -.05), K.girder); set(m, h, BOOSTER.tanks.map(([s, l]) => [s, { k: l-.2 }])); set(m, g, BOOSTER.tanks.flatMap(([s, l]) => [[s+l/2-.1], [s-l/2+.1, { flip: -1 }]]));
  lights(m, 40, [[2.05, .59], [1.7, .59], [1.15, .3], [.88, .3]]); people(m, BOOSTER.L/16*5.35, [[.2, -1.9, 2.2], [3.2, -2.1, -.8]]);
}

/* ---------- Linac4 ---------- */
{
  const m = linac4, F = m.shape.floor, [a, b, top] = m.shape.box, frames = build(m, -9, LINAC4.L+15, 4.05, () => .3);
  along([...channel(.6, .27, 1.66, 0, 14), ...channel(.55, .98, 1.66, 0, 13), ...channel(.4, .88, .45, 0, 9), ...channel(.4, .88, .66, 0, 9), pipe(.15, P.pale, .85, .06), pipe(.15, P.pale, 1.19, .06), pipe(.05, P.red, 2.15, -1.1), pipe(.03, P.steel, 2.17, -.8), pipe(.03, P.steel, 2.17, -.64), pipe(.02, P.steel, 2.18, -.32)], frames, m.outer, m.mats.swept);
  along([pipe(.035, P.bright)], frames.filter(q => q.s > 2.5 && q.s < LINAC4.L+12), m.group, m.mats.swept); along([...channel(.3, a+.3, 1.62, 0, 8), pipe(.03, P.black, a+.05, 1.4)], frames, m.inner, m.mats.swept);
  const one = (k, s, o) => set(m, k, [[s, { r: .3, ...o }]]), stand = (k, z, top, x = .24) => { for (const u of [-x, x]) post(k, u, z, F, top, K.beam, .055); return k.add(S().box(-x-.08, x+.08, top-.1, top, z-.06, z+.06), K.beam); };
  // racks between the machine and the pipes on the far side
  const rack = new Kit().add(S().box(.57, .62, F, top, -.025, .025).box(.57, 1.3, .4, .44, -.02, .02).box(.57, 1.35, -.14, -.1, -.02, .02), P.zinc); set(m, rack, Array.from({ length: 38 }, (_, i) => [1+i*2]), { group: m.hung });
  { // ion source in its cage, two solenoids, then the quadrupole that bunches the beam: 3 m of copper
    const k = new Kit().add(S().ring(.05, .36, -.75, .1, 32), P.steel).add(S().ring(.36, .4, -.1, .1, 32).disc(.3, -.8, -.75, 32), P.bright).add(S().rod([0, 0, -1.1], [0, 0, -.8], .13, 24), Q.ceramic).add(S().box(-.3, .3, -.12, .5, -1.7, -1.12), P.box).add(S().box(-.66, .5, F, -.62, -1.9, .3), K.beam);
    for (const x of [-.62, .46]) for (const z of [-1.9, .25]) k.add(S().box(x-.02, x+.02, -.62, .8, z-.02, z+.02), P.zinc); k.add(S().box(-.64, .48, .78, .82, -1.92, -1.88).box(-.64, .48, .78, .82, .23, .27).box(-.64, -.6, .78, .82, -1.9, .25).box(.44, .48, .78, .82, -1.9, .25), P.zinc);
    for (const z of [.75, 2.05]) k.add(S().ring(.06, .27, z-.2, z+.2, 32), Q.ochre).add(S().ring(.05, .29, z-.22, z-.2, 32).ring(.05, .29, z+.2, z+.22, 32), P.steel); k.add(S().ring(.05, .15, 1.05, 1.75, 24), P.steel).add(S().rod([0, 0, 1.4], [0, .5, 1.4], .08, 18).rod([0, 0, 1.4], [0, -.45, 1.4], .1, 18), P.steel).add(S().box(-.3, .3, -.5, -.42, .4, 2.4), K.beam); for (const z of [.6, 2.2]) stand(k, z, -.5); one(k, 1.4);
    const r = new Kit(); for (let i = 0; i < 3; i++) { const z = -1.5+i*1.02; r.add(S().extrude(chamfer(.2, .2, .075), z, z+.98), Q.copper).add(S().ring(.12, .27, z-.02, z+.015, 28).ring(.12, .27, z+.965, z+1, 28), P.steel); for (let j = 0; j < 4; j++) { const d = (45+90*j)*D2R; for (const u of [.25, .73]) r.add(S().rod([.19*cos(d), .19*sin(d), z+u], [.36*cos(d), .36*sin(d), z+u], .065, 18).rod([.33*cos(d), .33*sin(d), z+u], [.36*cos(d), .36*sin(d), z+u], .09, 18), P.steel); } for (const y of [-1, 1]) r.add(S().rod([-.2, y*.13, z+.05], [-.2, y*.13, z+.93], .014, 8), P.black); }
    r.add(S().box(-.45, -.22, .12, .6, -.35, .1), P.black).add(S().box(-.2, .2, -.52, -.42, -1.4, 1.4), K.beam).add(S().rod([-.3, -.3, -.6], [-.3, -.75, -.6], .1, 20).rod([-.3, -.3, .5], [-.3, -.75, .5], .1, 20), P.steel); for (const z of [-1.1, 1.1]) stand(r, z, -.52); one(r, 4.5);
    const c = new Kit(); for (const z of [-1.35, .1, 1.45]) c.add(S().ring(.05, .3, z-.09, z+.09, 36), P.steel).add(S().ring(.3, .33, z-.02, z+.02, 36), P.bright).add(S().rod([0, .28, z], [0, .42, z], .06, 16).rod([0, .42, z], [-.14, .55, z], .05, 16), P.steel); for (const z of [-1.7, -1.05, -.8, -.45, -.2, .45, .75, 1.1, 1.72]) c.add(S().ring(.05, .13, z-.045, z+.045, 26), Q.teal).add(S().ring(.13, .15, z-.012, z+.012, 26), Q.copper).add(S().box(-.05, .05, -.32, -.12, z-.04, z+.04), Q.ochre);
    c.add(S().box(-.2, .2, -.4, -.32, -1.85, 1.85), K.girder).add(S().box(-.15, -.11, -.62, -.4, -1.85, 1.85).box(.11, .15, -.62, -.4, -1.85, 1.85), K.beam); for (const z of [-1.3, 0, 1.3]) stand(c, z, -.62, .13); one(c, 7.95);
  }
  // drift tube linac: three steel tanks. A drift tube hangs under every fitting on top
  [[3.896, 39, 12, 2], [7.341, 42, 20, 4], [7.255, 30, 17, 4]].reduce((s, [L, cells, ports, segs]) => {
    const k = new Kit().add(S().ring(.26, .31, -L/2, L/2, 44), P.steel); for (let i = 0; i <= segs; i++) k.add(band(.3, .355, -L/2+.03+i*(L-.06)/segs, .05, 44), P.steel); for (const e of [-1, 1]) k.add(S().ring(.04, .31, e*L/2-.02, e*L/2+.02, 44), P.bright);
    k.add(S().box(-.09, .09, .3, .36, -L/2+.08, L/2-.08), P.pale); for (let i = 1; i < cells; i++) { const z = -L/2+L*(i/cells)**(cells === 39 ? 1.35 : 1.06); k.add(S().rod([0, .36, z], [0, .4, z], .026, 12).rod([0, .4, z], [0, .43, z], .014, 8), Q.copper); }
    for (let i = 0; i < ports; i++) { const z = -L/2+L*(i+.5)/ports, d = (i%2 ? 172 : 196)*D2R; k.add(S().rod([.3*cos(d), .3*sin(d), z], [.335*cos(d), .335*sin(d), z], .055, 20).rod([.335*cos(d), .335*sin(d), z], [.36*cos(d), .36*sin(d), z], .03, 12), Q.copper); if (i%3 === 1) k.add(S().rod([.36*cos(d), .36*sin(d), z], [-.42, .22, z+.05], .016, 8).rod([-.42, .22, z+.05], [-.12, .42, z+.08], .016, 8), P.black); }
    for (let i = 0; i < segs; i++) { const z = -L/2+(i+.5)*L/segs; stand(k, z-.5, -.36, .2); k.add(S().rod([0, -.3, z], [0, -.56, z], .1, 22).rod([0, -.56, z], [0, -.6, z], .14, 22), P.steel).add(S().box(-.16, .16, -.88, -.6, z-.14, z+.14), P.grey); } arm(k, -L/2+.5); arm(k, L/2-.5); one(k, s+L/2); return s+L+.17;
  }, 9.9);
  // CCDTL: seven modules of three short tanks, joined by coupling cells above and below. The magnets stand between the tanks. The cells get longer as the protons get faster
  { const tank = new Kit(), cell = new Kit(), quad = new Kit(), beam = new Kit(), tanksAt = [], cells = [], quads = [], beams = []; let s = 29.25;
    tank.add(S().revolve([[.05, -.36], [.24, -.36], [.29, -.31], [.29, .31], [.24, .36], [.05, .36]], 44), P.steel).add(band(.28, .335, -.02, .035, 44), P.bright).add(band(.28, .335, .025, .035, 44), P.bright); for (const z of [-.18, .18]) tank.add(S().rod([-.28, .06, z], [-.34, .06, z], .05, 18), Q.copper).add(S().rod([0, .28, z], [0, .33, z], .03, 12), Q.copper); tank.add(S().rod([-.34, .06, .18], [-.4, -.16, .22], .014, 8).rod([-.4, -.16, .22], [-.3, -.4, .24], .014, 8), P.black);
    cell.add(S().revolve([[0, -.21], [.12, -.21], [.15, -.17], [.15, .17], [.12, .21], [0, .21]], 32), P.steel).add(band(.145, .185, 0, .03, 32), P.bright); quad.add(S().extrude(chamfer(.1, .1, .03), -.05, .05), Q.teal).add(S().box(-.03, .03, -.3, -.1, -.03, .03), P.iron);
    beam.add(S().extrude([[-.36, -1.7], [-.36, 1.7], [-.5, 1.7], [-.5, 1.25], [-.66, 1.05], [-.66, .75], [-.5, .5], [-.5, -.5], [-.66, -.75], [-.66, -1.05], [-.5, -1.25], [-.5, -1.7]], -.33, -.29, 'x').extrude([[-.36, -1.7], [-.36, 1.7], [-.5, 1.7], [-.5, 1.25], [-.66, 1.05], [-.66, .75], [-.5, .5], [-.5, -.5], [-.66, -.75], [-.66, -1.05], [-.5, -1.25], [-.5, -1.7]], .29, .33, 'x').box(-.33, .33, -.4, -.36, -1.7, 1.7), K.beam); for (const z of [-.9, .9]) stand(beam, z, -.64, .24); for (const z of [-1.62, 1.62]) arm(beam, z);
    for (let i = 0; i < 21; i++) { const p = .94+.33*i/20; tanksAt.push([s+p*.38, { k: p*.97 }]); if (i%3 < 2) cells.push([{ ...m.walk.at(s+p*.88), up: i%2 ? 1 : -1 }]); quads.push([s+p*.88]); if (i%3 === 1) beams.push([s+p*.4, { k: p*.93 }]); s += p; if (i%3 === 2) s += .19; }
    for (const [q] of cells) q.y += q.up*.36; set(m, tank, tanksAt); set(m, cell, cells); set(m, quad, quads); set(m, beam, beams);
  }
  // PIMS: twelve copper cavities of seven cells
  { const k = new Kit().add(S().ring(.24, .285, -.62, .62, 44), Q.copper), quad = new Kit(), at = [], quads = []; for (let i = 0; i < 8; i++) k.add(band(.28, .305, -.62+i*1.24/7, .045, 44), Q.copper); for (const e of [-1, 1]) k.add(S().ring(.04, .32, e*.66-.03, e*.66+.03, 44), P.steel);
    for (let i = 0; i < 7; i++) { const z = -.53+i*.177; k.add(S().rod([-.12, .27, z], [-.16, .4, z], .012, 8).rod([-.16, .4, z], [-.4, .3, z], .012, 8).rod([-.4, .3, z], [-.42, -.3, z], .012, 8), P.black); } k.add(S().rod([-.42, -.32, -.62], [-.42, -.32, .62], .045, 16).rod([-.42, -.45, -.62], [-.42, -.45, .62], .045, 16), P.steel).add(S().rod([0, -.28, .1], [0, -.6, .1], .08, 20), P.steel).add(S().box(-.14, .14, -.86, -.6, -.03, .23), P.grey).add(S().box(-.3, .3, -.4, -.34, -.6, .6), K.beam); for (const z of [-.48, .48]) stand(k, z, -.4, .24); arm(k, -.55);
    quad.add(S().extrude(chamfer(.17, .17, .05), -.09, .09), Q.teal).add(ends(.18, (o, e, z) => { for (let i = 0; i < 4; i++) o.add(S().box(-.035, .035, .06, .13, Math.min(z(0), z(.03)), max(z(0), z(.03))), moved(0, 0, 0, (45+90*i)*D2R)); }), Q.coil).add(S().box(-.14, .14, -.3, -.17, -.06, .06), P.iron); post(quad, 0, 0, F, -.3, K.beam, .06);
    let s = 54.35; for (let i = 0; i < 12; i++) { const l = 1.3+.26*i/11; at.push([s+l/2, { k: l/1.38 }]); quads.push([s+l+.2]); s += l+.405; } set(m, k, at); set(m, quad, quads);
    // waveguides from the klystron hall above, one for each cavity or module
    const w = new Kit(), g = [[-.29, 1.14], [-.29, .995], [.29, .995], [.29, 1.14]]; const up = new Kit().add(S().box(-1.7, -1.555, .995, top+.3, -.29, .29), P.zinc); w.add(S().box(-1.7, 0, .85, .995, -.29, .29).box(-.29, .29, .3, .995, -.073, .073), P.zinc); for (const y of [1.35, 1.75]) up.add(S().box(-1.74, -1.515, y-.012, y+.012, -.33, .33), P.steel); w.add(S().box(-.9, -.876, .81, 1.035, -.33, .33).box(-.33, .33, .55, .574, -.113, .113), P.steel);
    const places = [...[11.8, 15.9, 19.6, 23.4, 27], ...tanksCentre(), ...at.filter((_, i) => i%2 === 0).map(q => q[0])].map(s => [s, { r: .3 }]); set(m, w, places); set(m, up, places, { group: m.inner });
  }
  function tanksCentre() { const o = []; let s = 29.25; for (let i = 0; i < 21; i++) { const p = .94+.33*i/20; if (i%3 === 1) o.push(s+p*.38); s += p; if (i%3 === 2) s += .19; } return o; }
  /* Arm with a survey target */
  function arm(k, z) { k.add(S().box(-.33, -.29, .1, .52, z-.03, z+.03), K.girder).add(S().rod([-.31, .52, z], [-.31, .545, z], .06, 18), P.steel).add(S().rod([-.31, .545, z], [-.31, .6, z], .055, 18), K.blue).add(S().rod([-.31, .6, z], [-.31, .63, z], .045, 18), P.steel); }
  // end walls, and the block that takes the beam when it is not sent to the Booster
  { const k = new Kit().add(S().box(a-.35, b+.35, F-.4, top+.35, -.35, 0), K.side), d = new Kit().add(S().box(-.8, .8, F, .8, -1.1, 1.1), Q.concrete).add(S().box(-.45, .45, -.45, .45, -1.13, -1.1), P.iron).add(S().ring(.035, .16, -1.17, -1.13, 28), P.bright); set(m, k, [[-9], [LINAC4.L+15, { flip: -1 }]]); set(m, d, [[LINAC4.L+12.5]]); }
  lights(m, 19); people(m, 32.8, [[-1.2, -1.75, 2.5], [2.8, -1.6, -.4]]);
}

/** Lamps every so many metres, and wall brackets under the cable trays and pipes. arms: [height, reach] */
function lights(m, n, arms = []) { const on = i => [m.walk.closed ? m.walk.wall(i*m.shape.every) : i*m.shape.every], at = Array.from({ length: n }, (_, i) => on(i+.5));
  if (arms.length) { const k = new Kit(), b = m.shape.box[1], ys = arms.map(q => q[0]); k.add(S().box(b-.05, b, Math.min(...ys)-.1, max(...ys)+.12, -.025, .025), P.zinc); for (const [y, w] of arms) k.add(S().extrude([[b-.05, y-.006], [b-w, y-.006], [b-w, y-.03], [b-.05, y-.09]], -.02, .02), P.zinc); set(m, k, [...at, ...at.map((_, i) => on(i))].filter(([p]) => !opened(m.id, p.s ?? p)), { group: m.hung, parts: 4 }); }
  const [x, y] = m.shape.lamp, k = new Kit(), top = m.shape.box[2]; lamp(k, x, y, 0, top); set(m, k, at, { group: x < Math.min(m.shape.box[0]+1.9, .2) ? m.inner : m.outer }); }

/* ---------- one device taken out ---------- */
/** Leave out whatever stands exactly at s, so that a model that is cut open can take its place. null puts everything back */
export function leaveOut(id, s) {
  for (const m of Object.values(all)) {
    const want = m.id === id ? s : null; if (m.hidden?.s === want || !m.hidden && want === null) continue;
    for (const [{ mesh, j }, matrix] of m.hidden?.kept ?? []) { mesh.setMatrixAt(j, matrix); mesh.instanceMatrix.needsUpdate = true; } m.hidden = null; m.centre = undefined;
    if (want !== null) m.hidden = { s, kept: m.placed.filter(p => abs(p.s-s) < 1e-6).map(p => { const old = new THREE.Matrix4(); p.mesh.getMatrixAt(p.j, old); p.mesh.setMatrixAt(p.j, new THREE.Matrix4().makeScale(0, 0, 0)); p.mesh.instanceMatrix.needsUpdate = true; return [p, old]; }) };
  }
}
/** What is drawn at s: for tests */
export const drawnAt = (id, s) => { const M = new THREE.Matrix4(), m = all[id]; return m.placed.filter(p => abs(p.s-s) < 1e-6 && (p.mesh.getMatrixAt(p.j, M), abs(M.determinant()) > 1e-9)).length; };

/* ---------- what is shown ---------- */
export const chain = Object.values(all).map(m => m.group);
export const HIGH = 12;                           // the four machines lie at least 18 m above the plane of the LHC
/** Show the machine near the viewer. distance: from the camera to what it looks at. Returns true while the camera is inside one of the tunnels */
const seen = { key: '', inside: false };
export function stepChain(target, distance, mpp) {
  const on = target.y > HIGH && mpp < .9; for (const m of Object.values(all)) m.group.visible = on; if (!on) return false;
  const key = [...camera.position.toArray(), ...target.toArray(), distance < 170, ...Object.values(all).map(m => m.hidden?.s ?? '')].join(); if (key === seen.key) return seen.inside; seen.key = key; let inside = false;   // nothing has moved
  for (const m of Object.values(all)) {
    const { floor, bore, box } = m.shape, p = m.walk.nearest(camera.position.x, camera.position.z), u = (camera.position.x-p.x)*p.ox+(camera.position.z-p.z)*p.oz, v = camera.position.y-p.y, t = m.walk.nearest(target.x, target.z), beside = hypot(target.x-t.x, target.z-t.z) < 30;
    const within = abs((camera.position.x-p.x)*p.hx+(camera.position.z-p.z)*p.hz) < 1 && v > floor && (box ? u > box[0] && u < box[1] && v < box[2] : hypot(u-bore.x, v-bore.y) < bore.r); const side = face(m.id, (camera.position.x-t.x)*t.ox+(camera.position.z-t.z)*t.oz, within || recess(m.id, p.s, u, v)); m.inner.visible = within || side; m.outer.visible = m.hung.visible = within || !side; m.kerbs[0].visible = !m.inner.visible; m.kerbs[1].visible = !m.outer.visible; m.fine.visible = distance < 170; if (within) inside = true;
    if (within || beside) turnTo((within ? p : t).turn, m.mats);
    if (m.windows.length && m.fine.visible) { const c = (within ? p : t).s; if (m.centre === undefined || abs(around(c, m.centre, m.walk.L)) > 25) { m.centre = c; for (const { mesh, list, r } of m.windows) { let i = 0; for (const s of nearby(list, c, m.walk.L, REACH)) if (s !== m.hidden?.s) putAt(mesh, i++, m.walk.at(s), 0, 0, { line: false, r }); mesh.count = i; mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.place.needsUpdate = true; } } }
  }
  return seen.inside = inside;
}
