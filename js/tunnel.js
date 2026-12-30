// The LHC tunnel. What can be seen from afar is there for the whole ring, small parts only near the viewer
import * as THREE from 'three';
import { PI, D2R, sin, cos, abs, hypot } from '../shared/js/util.js';
import { S, circle } from '../shared/js/solid.js';
import { scene, camera, renderer } from './view.js';
import { rtS, fsTri, aoMat, outMat } from '../shared/js/postfx.js';
import { C, POINT, LHCB, ring, at, magnets, apart } from './ring.js';
import { girthAt, coldAt } from './layout.js';
import { figure } from './machine.js';
import { opened, withEnds, face, recess } from './transfers/junctions.js';
import { FLOOR, BORE, VESSEL, QRL, LAMP, STEP, paint, surface, swept, turnTo, Kit, putAt, instanced } from './surface.js';

export const tunnel = new THREE.Group(); scene.add(tunnel);

/* Half-width of the hall along the beam. The tunnel stops there */
const HALLS = [[POINT(1), 27], [POINT(2), 26], [POINT(5), 27], [LHCB+8, 24]];
const inHall = s => HALLS.some(([p, h]) => { const d = abs(s-p); return Math.min(d, C-d) < h; });
const inArc = s => { const t = s % (C/8); return t > 262 && t < C/8-262; };

/* Where the helium line runs. It does not pass through the warm regions of Points 3 and 7 and stops at the cavities */
const PAUSES = [[POINT(3), 207], [POINT(4), 17], [POINT(7), 235]], hasLine = s => !PAUSES.some(([p, h]) => abs(s-p) < h);
/* Radius of the magnets around the beams at s, for the shadows they cast. Negative where there are only beam pipes */
const girth = s => inArc(s) ? VESSEL : girthAt(s);
const beside = s => ({ r: girth(s), line: hasLine(s) });

export const P = {
  lining: paint(0xb4b0a4, 0, .93, 0, 1), cut: paint(0x9b978c, 0, .95), floor: paint(0x8d8c86, 0, .7, 0, 2),
  blue: paint(0x23508f, .05, .5), pale: paint(0xd3d3cb, .05, .42), red: paint(0xa8483a, .05, .45),
  steel: paint(0xb6babd, .92, .3), bright: paint(0xc6c9cc, .95, .2), zinc: paint(0xa9adae, .75, .46), iron: paint(0x5d6266, .4, .55),
  qrl: paint(0xc4c6c2, .25, .42), black: paint(0x1b1c1e, 0, .6), grey: paint(0x7d8285, .1, .55), box: paint(0xb9b9b0, .05, .5), yellow: paint(0xd9a916, 0, .42), orange: paint(0xc85a1c, 0, .5), green: paint(0x1f7a4d, 0, .5), sign: paint(0xe9ebe6, 0, .5),
  cloth: paint(0x2b3a55, 0, .85), vest: paint(0xd9691e, 0, .75), skin: paint(0xc99a78, 0, .7), helmet: paint(0xe9e6da, 0, .35), lamp: paint(0xfff3df, 0, .5, 3.2),
};

/* ---------- parts along the whole ring ---------- */
/** Sweep profiles [{ line: [[outward, up], ...], paint, open, round: centre and side of smooth normals }] along the ring, one mesh per octant.
    An open profile is visible from one side only. Closed ones get end faces. when(s): where the profile exists, shift(s): moves it to [outward, up] */
function sweep(profiles, group) {
  for (let k = 0; k < 8; k++) {
    const places = []; for (const p of ring) if (p.s >= k*C/8 && p.s <= (k+1)*C/8 && !(p.s-places.at(-1) <= 5.9)) places.push(p.s); places.push((k+1)*C/8-1e-6);
    along(profiles, withEnds('lhc', places).map(s => inHall(s) ? null : { ...at(s), ...beside(s) }), group);
  }
}
/** The same along any list of frames as given by at(), with r and line as in putAt(). null leaves a gap. Frames with up and h3 stand on the slope */
export function along(profiles, list, group, material = swept) {
  const pos = [], nor = [], col = [], sur = [], loc = [], way = [], index = [];
  const point = (q, e, nu, nv, nz, paint, by) => { if (by) e = [e[0]+by[0], e[1]+by[1]]; if (q.up) pos.push(q.x+q.ox*e[0]+q.up[0]*e[1], q.y+q.up[1]*e[1], q.z+q.oz*e[0]+q.up[2]*e[1]); else pos.push(q.x+q.ox*e[0], e[1]+(q.y ?? 0), q.z+q.oz*e[0]); if (q.up) { const [a, b, c] = q.up, [d, f, g] = q.h3; nor.push(q.ox*nu+a*nv+d*nz, b*nv+f*nz, q.oz*nu+c*nv+g*nz); } else nor.push(q.ox*nu+q.hx*nz, nv, q.oz*nu+q.hz*nz); col.push(...paint.c); sur.push(...paint.s); loc.push(e[0], e[1], q.s, q.r); way.push(q.ox, q.oz, q.line ? 1 : 0); };
  for (const { line, paint, open, round, when, shift } of profiles) {
    const runs = [[]]; for (const q of list) if (!q || when && !when(q.s)) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(q);
    const n = line.length; let area = 0; line.forEach((p, i) => { const q = line[(i+1)%n]; area += p[0]*q[1]-q[0]*p[1]; }); const f = area < 0 && !open ? line.slice().reverse() : line;
    const flat = (a, b) => { const l = hypot(b[0]-a[0], b[1]-a[1]); return [(b[1]-a[1])/l, -(b[0]-a[0])/l]; }, curved = e => { const l = hypot(e[0]-round[0], e[1]-round[1])*round[2]; return [(e[0]-round[0])/l, (e[1]-round[1])/l]; };
    const faces = open ? [] : THREE.ShapeUtils.triangulateShape(f.map(p => new THREE.Vector2(...p)), []);
    for (const run of runs) if (run.length > 1) {
      for (let i = 0; i < (open ? n-1 : n); i++) { const a = f[i], b = f[(i+1)%n], m = flat(a, b), na = round ? curved(a) : m, nb = round ? curved(b) : m;
        run.forEach((q, j) => { const by = shift?.(q.s); point(q, a, ...na, 0, paint, by); point(q, b, ...nb, 0, paint, by); if (j) { const v = pos.length/3; index.push(v-4, v-3, v-2, v-3, v-1, v-2); } }); }
      for (const [q, d] of [[run[0], -1], [run.at(-1), 1]]) { const v = pos.length/3; if (faces.length) for (const e of f) point(q, e, 0, 0, d, paint, shift?.(q.s)); for (const t of faces) index.push(...(d > 0 ? t : [t[0], t[2], t[1]]).map(i => v+i)); }
    }
  }
  const g = new THREE.BufferGeometry(), set = (name, a, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  set('position', pos, 3); set('normal', nor, 3); set('color', col, 3); set('surf', sur, 4); set('loc', loc, 4); set('way', way, 3); g.setIndex(index); group.add(new THREE.Mesh(g, material));
}
const arc = (r, from, to, n) => Array.from({ length: n+1 }, (_, i) => { const a = (from+(to-from)*i/n)*D2R; return [BORE.x+r*cos(a), BORE.y+r*sin(a)]; });
const walled = s => !opened('lhc', s);             // the outer wall is missing where the injection lines come in
/** The two halves of the lining with what is fixed to them. The one towards the viewer is left out, and a viewer inside sees both */
export const outer = new THREE.Group(), inner = new THREE.Group(); tunnel.add(outer, inner);
const OPEN = 84, LOW = Math.asin((FLOOR-BORE.y)/BORE.r)/D2R, EDGE = .51, DITCH = -1.41, foot = Math.asin((DITCH-BORE.y)/BORE.r)/D2R; // the lining is cut open from the top to the floor on the inner side
{
  const shell = (from, to, n) => ({ line: [...arc(BORE.r*1.004, from, to, n), ...arc(BORE.r+.28, to, from, n)], paint: P.cut });
  sweep([{ line: arc(BORE.r, OPEN, foot, 34), paint: P.lining, open: true, round: [BORE.x, BORE.y, -1], when: walled }, { ...shell(OPEN, foot, 34), when: walled }], outer);
  sweep([
    shell(foot, -180-LOW, 14),
    { line: [[BORE.x-BORE.r*cos(LOW*D2R), FLOOR], [EDGE, FLOOR], [EDGE, DITCH], ...arc(BORE.r, foot, -180-LOW, 14)], paint: P.floor },
    { line: circle(QRL.r, 30, QRL.x, QRL.y), paint: P.qrl, round: [QRL.x, QRL.y, 1], when: hasLine },
    ...[-1, 1].map(e => ({ line: circle(.04, 12), paint: P.bright, round: [0, 0, 1], when: s => !inArc(s) && apart(s) > .13, shift: s => [e*apart(s)/2, 0] })), // two beam pipes through the straight sections
    { line: circle(.106, 20), paint: P.steel, round: [0, 0, 1], when: s => !inArc(s) && apart(s) < .15 },                                                       // one for both beams beside the experiments
  ], tunnel);
}
sweep([{ line: arc(BORE.r, 180-LOW, OPEN, 30), paint: P.lining, open: true, round: [BORE.x, BORE.y, -1] }, { line: [...arc(BORE.r*1.004, 180-LOW, OPEN, 30), ...arc(BORE.r+.28, OPEN, 180-LOW, 30)], paint: P.cut }], inner);

/* One instanced mesh per octant, so that parts out of sight are skipped. list: [path position, stretch] */
function everywhere(kit, list) {
  const g = kit.geo();
  for (let k = 0; k < 8; k++) {
    const part = list.filter(([s]) => Math.floor((s%C)/(C/8)) === k); if (!part.length) continue;
    const m = instanced(g, part.length); part.forEach(([s, stretch = 1], i) => putAt(m, i, s, 0, 0, { k: stretch })); m.computeBoundingSphere(); tunnel.add(m);
  }
}
const GAP = .48, dipoles = magnets.dipole.map(d => d[0]), quads = magnets.quad.map(([s, , rest]) => [s, rest]);
everywhere(new Kit().add(S().ring(.12, VESSEL, -7.35, 7.35, 40), P.blue), dipoles.map(s => [s]));
everywhere(new Kit().add(S().ring(.12, VESSEL, -1, 1, 40), P.pale), quads.map(([s, rest]) => [s, rest/2-GAP]));
const joints = [...new Set([...dipoles.flatMap(s => [s-7.83, s+7.83]), ...quads.flatMap(([s, r]) => [s-r/2, s+r/2])].map(s => s.toFixed(2)))].map(Number).sort((a, b) => a-b).filter((s, i, l) => !i || s-l[i-1] > .1);

/* ---------- small parts, near the viewer only ---------- */
export const turned = a => new THREE.Matrix4().makeRotationZ(a), moved = (x, y, z, a = 0) => turned(a).setPosition(x, y, z);
/* Ring around the beam axis with z running along the beam */
export const band = (r0, r1, z, w, seg = 40) => S().ring(r0, r1, z-w/2, z+w/2, seg);
export const bolts = (r, n, z, len, size) => { const o = S(); for (let i = 0; i < n; i++) { const a = 2*PI*(i+.5)/n; o.rod([r*cos(a), r*sin(a), z-len/2], [r*cos(a), r*sin(a), z+len/2], size, 6); } return o; };
/* Bellows: a pipe folded n times */
export function folds(r, h, z0, z1, n) { const o = [[r-.02, z0]]; for (let i = 0; i < n; i++) { const a = z0+(z1-z0)*i/n, w = (z1-z0)/n; o.push([r, a], [r+h, a+w*.25], [r+h, a+w*.6], [r, a+w*.85]); } o.push([r, z1], [r-.02, z1]); return S().revolve(o, 40); }
/* Adjustable jack between the floor and a magnet foot */
export const jack = (x, z, top = -.655) => S().box(x-.11, x+.11, FLOOR, FLOOR+.025, z-.11, z+.11).rod([x, FLOOR, z], [x, top-.1, z], .07, 14).rod([x, top-.1, z], [x, top-.06, z], .092, 6).rod([x, top-.06, z], [x, top, z], .045, 12);
/* Saddle under a vacuum vessel */
export const saddle = (z, w = .34) => { const o = S(), a = []; for (let i = 0; i <= 12; i++) { const t = (-158+136*i/12)*D2R; a.push([(VESSEL-.004)*cos(t), (VESSEL-.004)*sin(t)]); } return o.extrude([...a, [.4, -.655], [-.4, -.655]], z-w/2, z-w/2+.03).extrude([...a, [.4, -.655], [-.4, -.655]], z+w/2-.03, z+w/2).box(-.41, .41, -.655, -.61, z-w/2, z+w/2).box(-.4, -.37, -.62, -.2, z-w/2, z+w/2).box(.37, .4, -.62, -.2, z-w/2, z+w/2); };
const crate = (z, w = .56) => S().box(-.27, .27, FLOOR+.03, FLOOR+.29, z-w/2, z+w/2);

export const jointKit = new Kit();
const dipoleKit = new Kit(), quadKit = new Kit(), jumperKit = new Kit(), wallKit = new Kit(), lineKit = new Kit(), roofKit = new Kit(), figureKit = new Kit();
{ // dipole: end flanges, three supports, survey targets, cables along the vessel, electronics below
  const k = dipoleKit, z3 = [-5.4, 0, 5.4];
  for (const z of [-7.33, 7.33]) k.add(band(.45, .505, z, .035), P.blue);
  for (const z of z3) { k.add(band(.45, .472, z-.2, .03), P.blue).add(band(.45, .472, z+.2, .03), P.blue).add(saddle(z), P.blue); for (const x of z ? [-.28, .28] : [0]) k.add(jack(x, z), P.iron); }
  for (const z of [-6.4, 6.4]) k.add(S().rod([-.17, .42, z], [-.17, .53, z], .022, 10).rod([-.17, .53, z], [-.17, .55, z], .04, 12), P.steel);
  for (const z of [-3.6, 3.6]) k.add(S().box(-.05, .05, .44, .5, z-.09, z+.09), P.blue).add(S().rod([-.03, .515, z-.06], [-.03, .515, z+.06], .014, 8), P.steel);
  k.add(S().rod([0, .43, 1.9], [0, .56, 1.9], .055, 18).rod([0, .56, 1.9], [0, .585, 1.9], .085, 18), P.steel);
  k.add(S().box(-.462, -.445, -.06, .06, -6.95, -6.7), P.sign).add(S().box(-.462, -.445, -.06, .06, 6.6, 6.95), P.sign);
  k.add(S().rod([-.33, -.36, -7.2], [-.33, -.36, 7.2], .013, 6).rod([-.355, -.335, -7.2], [-.355, -.335, 7.2], .009, 6), P.black).add(S().rod([-.31, -.38, -7.2], [-.31, -.38, 7.2], .01, 6), P.orange);
  for (let z = -6.6; z < 7; z += 1.32) k.add(S().box(-.375, -.3, -.4, -.325, z-.012, z+.012), P.zinc);
  k.add(crate(1.35), P.box).add(crate(2.02), P.box); for (const z of [1.35, 2.02]) k.add(S().box(-.276, -.27, FLOOR+.06, FLOOR+.26, z-.24, z+.24), P.iron).add([-.16, -.05, .06, .17].reduce((o, d) => o.box(-.29, -.276, FLOOR+.07, FLOOR+.25, z+d-.045, z+d+.045), S()), P.grey);
  k.add(S().rod([-.29, FLOOR+.2, 1.5], [-.34, FLOOR+.42, 1.62], .009, 6).rod([-.34, FLOOR+.42, 1.62], [-.335, -.36, 1.7], .009, 6).rod([-.29, FLOOR+.16, 2], [-.35, FLOOR+.4, 2.05], .009, 6).rod([-.35, FLOOR+.4, 2.05], [-.335, -.36, 2.1], .009, 6), P.black);
}
{ // quadrupole: two supports, cable and valve boxes, six beam loss monitors (yellow) and the corrector current leads
  const k = quadKit;
  for (const z of [-2.73, 2.73]) k.add(band(.45, .505, z, .035), P.pale);
  for (const z of [-1.75, 1.75]) { k.add(band(.45, .472, z-.2, .03), P.pale).add(band(.45, .472, z+.2, .03), P.pale).add(saddle(z), P.pale); for (const x of z < 0 ? [-.28, .28] : [0]) k.add(jack(x, z), P.iron); }
  k.add(S().box(-.2, .21, .4, .47, .85, 1.55), P.pale).add(S().rod([0, .47, 1], [0, .66, 1], .06, 18).rod([0, .66, 1], [0, .69, 1], .095, 18), P.steel);
  for (const z of [-.75, -.45]) k.add(S().rod([-.2, .4, z], [-.35, .66, z], .05, 16).rod([-.35, .66, z], [-.365, .686, z], .075, 16), P.steel).add(S().rod([-.365, .686, z], [-.395, .738, z], .04, 12), P.black);
  k.add(crate(-.55), P.box).add(crate(.12), P.box).add(S().box(-.276, -.27, FLOOR+.06, FLOOR+.26, -.79, -.31).box(-.276, -.27, FLOOR+.06, FLOOR+.26, -.12, .36), P.iron);
  for (const x of [-1, 1]) for (const z of [-2.25, 0, 2.2]) k.add(S().rod([x*.515, .02, z-.25], [x*.515, .02, z+.25], .045, 16), P.yellow).add(S().rod([x*.515, .02, z-.268], [x*.515, .02, z-.25], .049, 16).rod([x*.515, .02, z+.25], [x*.515, .02, z+.268], .049, 16).box(Math.min(x*.44, x*.515), Math.max(x*.44, x*.515), -.03, -.02, z-.15, z-.12).box(Math.min(x*.44, x*.515), Math.max(x*.44, x*.515), -.03, -.02, z+.12, z+.15), P.steel);
  k.add(S().rod([-.33, -.36, -2.7], [-.33, -.36, 2.7], .013, 6).rod([-.515, .02, 2.468], [-.45, -.3, 2.5], .008, 6).rod([-.515, .02, .268], [-.45, -.3, .32], .008, 6).rod([-.515, .02, -1.982], [-.45, -.3, -1.95], .008, 6), P.black);
  k.add(S().box(-.462, -.445, -.05, .07, .9, 1.25), P.sign);
}
{ // service module of the helium line, with its valves, and the connection to the magnets. Once in every cell
  const k = jumperKit, { x, y } = QRL, about = (r, z0, z1) => S().add(S().ring(QRL.r-.01, r, z0, z1, 40), moved(x, y, 0));
  k.add(about(.366, -2.6, 2.6), P.qrl); for (const z of [-3.05, -2.6, 2.6, 3.05]) k.add(about(.385, z-.03, z+.03), P.steel);
  k.add(S().box(x-.23, x+.24, y+.2, .5, -.55, .55), P.qrl).add(S().box(x-.25, x+.26, .5, .53, -.57, .57), P.steel);
  for (let i = 0; i < 6; i++) { const z = -2.2+i*.3-(i > 2 ? -2.6 : 0), a = [1.12, -.22, z], b = [.86, .72, z], c = [.82, .86, z], d = [.797, .945, z]; k.add(S().rod(a, b, .075, 18), P.steel).add(S().rod([.872, .676, z], b, .105, 18), P.bright).add(S().rod(b, c, .085, 18), P.grey).add(S().rod(c, d, .05, 14), P.black); }
  k.add(S().rod([x, .3, 0], [x, .71, 0], .2, 28).rod([x+.2, .71, 0], [.12, .71, 0], .2, 28), P.qrl).add(S().rod([.52, .71, 0], [.46, .71, 0], .27, 28).rod([.4, .71, 0], [.34, .71, 0], .27, 28), P.steel).add(S().rod([.46, .71, 0], [.4, .71, 0], .23, 28), P.bright);
  k.add(S().box(-.2, .2, .38, .9, -.24, .24), P.pale).add(S().box(-.22, .22, .9, .93, -.26, .26), P.steel).add(S().rod([-.02, .93, .02], [-.02, 1.05, .02], .06, 18).rod([-.02, 1.05, .02], [-.02, 1.075, .02], .09, 18), P.steel);
}
{ // joint between two magnets: stainless steel sleeve with bellows and clamped flanges
  const k = jointKit;
  k.add(band(.12, .47, -.435, .09), P.steel).add(band(.12, .47, .435, .09), P.steel);
  for (const z of [-.42, .42]) k.add(band(.46, .53, z, .045), P.bright).add(bolts(.515, 24, z, .075, .009), P.iron);
  k.add(S().ring(.46, .495, -.4, .02, 40), P.steel).add(folds(.485, .032, .04, .36, 9), P.bright).add(band(.47, .515, .03, .03), P.bright).add(band(.47, .515, .37, .03), P.bright);
  for (const a of [35, 145, 215, 325]) k.add(S().rod([.55*cos(a*D2R), .55*sin(a*D2R), -.44], [.55*cos(a*D2R), .55*sin(a*D2R), .44], .011, 8), P.zinc).add(S().add(S().box(-.03, .03, -.015, .07, -.445, -.42).box(-.03, .03, -.015, .07, .42, .445), moved(.5*cos(a*D2R), .5*sin(a*D2R), 0, (a-90)*D2R)), P.zinc);
}
/* Open cable tray, with y towards the open side */
let seed = 7; const chance = () => (seed = seed*16807%2147483647)/2147483647;
export function tray(kit, w, h, m, cables, ends = [-STEP/2, STEP/2]) {
  const [a, b] = ends, put = (o, p) => kit.add(S().add(o, m), p);
  put(S().box(-w/2, w/2, -.004, 0, a, b).box(-w/2-.003, -w/2, -.004, h, a, b).box(w/2, w/2+.003, -.004, h, a, b), P.zinc);
  for (let x = -w/2+.025, i = 0; x < w/2-.02; i++) { const r = .007+.01*chance(), c = chance(), p = c < .68 ? P.black : c < .9 ? P.grey : c < .96 ? P.orange : P.blue; if (i < cables) put(S().rod([x+r, r, a], [x+r, r, b], r, 7), p); if (i < cables && chance() > .45) put(S().rod([x+r*.4, r*2.7, a], [x+r*.4, r*2.7, b], r*.8, 7), chance() > .7 ? P.grey : P.black); x += 2.2*r; }
}
const onWall = (deg, r) => moved(BORE.x+r*cos(deg*D2R), BORE.y+r*sin(deg*D2R), 0, (deg+90)*D2R);
const quarter = [-3, -1, 1, 3].map(i => i*STEP/8);
{ // outer wall: cable trays above the helium line, helium pipes, supports of the line, drain
  const k = wallKit;
  for (const [deg, w] of [[57, .42], [42.5, .42]]) { const m = onWall(deg, 1.8); tray(k, w, .08, m, 12); for (const z of quarter) k.add(S().add(S().box(-w/2-.05, w/2+.05, -.045, -.005, z-.02, z+.02).box(-w/2+.02, -w/2+.06, -.12, -.04, z-.02, z+.02).box(w/2-.06, w/2-.02, -.12, -.04, z-.02, z+.02), m), P.zinc); }
  tray(k, .31, .08, moved(.1, 1.63, 0), 9); for (const z of quarter) k.add(S().box(-.08, .28, 1.585, 1.622, z-.02, z+.02).box(-.075, -.045, 1.6, 1.95, z-.018, z+.018), P.zinc);
  for (const [x, y, r] of [[1.384, .06, .083], [1.395, .32, .055], [1.37, .5, .045], [1.327, .65, .037]]) { k.add(S().rod([x, y, -STEP/2], [x, y, STEP/2], r, 18), r > .06 ? P.pale : P.steel); for (const z of [quarter[0], quarter[2]]) k.add(S().add(S().ring(r-.003, r+.007, z-.02, z+.02, 18), moved(x, y, 0)).box(x, x+.17, y-.012, y+.012, z-.015, z+.015), P.zinc); }
  tray(k, .14, .06, onWall(27, 1.84), 4);
  const ring = (r0, r1, z0, z1) => S().add(S().ring(r0, r1, z0, z1, 30), moved(QRL.x, QRL.y, 0));
  lineKit.add(ring(.32, .34, -.17, .17), P.steel).add(ring(.32, .347, -.2, -.17), P.zinc).add(ring(.32, .347, .17, .2), P.zinc);
  for (const z of [quarter[0], quarter[3]]) lineKit.add(S().box(.7, 1.12, -.93, -.905, z-.13, z+.13).box(.73, .77, -.91, -.76, z-.1, z+.1).box(1.05, 1.09, -.91, -.76, z-.1, z+.1).box(.7, .76, DITCH, -.93, z-.05, z+.05).box(.76, 1.3, -.985, -.93, z-.05, z+.05), P.iron);
  k.add(S().rod([.6, DITCH+.07, -STEP/2], [.6, DITCH+.07, STEP/2], .055, 14), P.grey);
}
{ // ceiling and inner wall: lamps, cooling water pipes, monorail, cable trays
  const k = roofKit, h = STEP/2;
  for (const z of [-STEP/4, STEP/4]) {
    const { x, y } = LAMP; k.add(S().extrude([[x-.095, y+.03], [x-.06, y+.1], [x+.06, y+.1], [x+.095, y+.03]], z-.78, z+.78).box(x-.095, x-.085, y+.005, y+.03, z-.78, z+.78).box(x+.085, x+.095, y+.005, y+.03, z-.78, z+.78).box(x-.085, x+.085, y+.005, y+.03, z-.78, z-.77).box(x-.085, x+.085, y+.005, y+.03, z+.77, z+.78), P.pale).add(S().box(x-.083, x+.083, y+.01, y+.029, z-.768, z+.768), P.lamp);
    k.add(S().box(-.75, -.17, 1.575, 1.61, z-.03, z+.03).box(-.48, -.44, 1.6, 1.96, z-.02, z+.02).box(-.56, -.36, 1.93, 1.955, z-.08, z+.08).box(x-.012, x+.012, y+.1, 1.58, z-.02, z+.02), P.zinc);
  }
  for (const x of [-.31, -.616]) { k.add(S().rod([x, 1.745, -h], [x, 1.745, h], .13, 26), P.zinc); for (const z of [-h+.05, 0]) k.add(S().add(S().ring(.12, .136, z-.03, z+.03, 26), moved(x, 1.745, 0)), P.steel); }
  k.add(S().rod([-.464, 1.54, -h], [-.464, 1.54, h], .032, 16), P.steel).add(S().rod([-.2, 1.555, -h], [-.2, 1.555, h], .012, 8), P.black);
  k.add(S().box(-1.012, -.912, 1.47, 1.482, -h, h).box(-.966, -.958, 1.48, 1.63, -h, h).box(-1.012, -.912, 1.628, 1.64, -h, h), P.zinc);
  for (const z of quarter) k.add(S().box(-1.04, -.884, 1.64, 1.66, z-.04, z+.04).box(-1.02, -.99, 1.65, 1.83, z-.02, z+.02).box(-.935, -.905, 1.65, 1.87, z-.02, z+.02), P.iron);
  for (const [deg, w, n] of [[134, .2, 6], [144.5, .28, 9], [155, .28, 9]]) { const m = onWall(deg, 1.8); tray(k, w, .06, m, n); for (const z of quarter) k.add(S().add(S().box(-w/2-.02, w/2+.02, -.03, -.004, z-.018, z+.018).box(-.02, .02, -.1, -.03, z-.018, z+.018), m), P.zinc); }
  k.add(S().rod([-2.13, .38, -h], [-2.13, .38, h], .03, 14), P.steel).add(S().rod([-2.165, .22, -h], [-2.165, .22, h], .014, 8), P.black);
  k.add(S().box(-2.2, -2.1, .32, .345, -1.92, -1.88).box(-2.2, -2.1, .32, .345, 1.88, 1.92), P.zinc);
  k.add(S().box(-2.2, -2.08, -.12, .1, -.13, .13), P.box).add(S().box(-2.085, -2.075, -.04, .02, -.05, .05), P.green);
}
const twin = [[4.6, -1.3, 1.3], [-9.4, -1.6, -.4]]; // two people near the place where the tunnel view stops
figure().forEach((o, i) => { for (const [z, x, a] of twin) { const s = S(), m = new THREE.Matrix4().makeRotationY(a).setPosition(x, FLOOR, z); figureKit.add(s.add(o, m), [P.cloth, P.vest, P.skin, P.helmet][i]); } });

export const SPOT = magnets.dipole[70][0]+7.83; // where the tunnel view stops: the joint between a dipole and a quadrupole
const cell = quads.findIndex(q => q[0] > SPOT) % 2, REACH = 230;
const near = new THREE.Group(), hung = new THREE.Group(); tunnel.add(near); near.add(hung);
const steps = Array.from({ length: Math.round(C/STEP) }, (_, i) => (i+.5)*STEP).filter(s => !inHall(s-STEP/2) && !inHall(s+STEP/2));
const small = [[dipoleKit, dipoles], [quadKit, quads.map(q => q[0])], [jumperKit, [...quads.filter((_, i) => i%2 === cell).map(q => q[0]), ...coldAt].sort((a, b) => a-b)], [jointKit, joints], [wallKit, steps.filter(s => walled(s-STEP/2) && walled(s) && walled(s+STEP/2)), hung], [lineKit, steps.filter(s => hasLine(s-STEP/2) && hasLine(s+STEP/2))], [roofKit, steps, inner], [figureKit, [SPOT]]].map(([kit, list, parent = near]) => {
  const pitch = list.length > 1 ? Math.min(...list.slice(1).map((s, i) => s-list[i])) : 1e9, m = instanced(kit.geo(), Math.min(list.length, Math.ceil(2*REACH/pitch)+2)); m.frustumCulled = false; m.count = 0; parent.add(m); return { m, list, max: m.instanceMatrix.count };
});

/** Path position of the point of the ring nearest to (x, z) */
function nearest(x, z) {
  let best = 0, d = Infinity; for (let i = 0; i < ring.length; i += 8) { const e = (ring[i].x-x)**2+(ring[i].z-z)**2; if (e < d) { d = e; best = i; } }
  let s = ring[best].s; for (let k = 0; k < 4; k++) { const p = at(s); s += (x-p.x)*p.hx+(z-p.z)*p.hz; } return ((s%C)+C)%C;
}
let centre = null;
/** Move the small parts to where the viewer looks. Returns true while the camera is inside the tunnel */
export function stepTunnel(target, distance) {
  near.visible = false; if (!tunnel.visible) return false;
  const s = nearest(camera.position.x, camera.position.z), p = at(s), u = (camera.position.x-p.x)*p.ox+(camera.position.z-p.z)*p.oz, inside = hypot(u-BORE.x, camera.position.y-BORE.y) < BORE.r && !inHall(s);
  const t = inside ? s : nearest(target.x, target.z), q = at(t), side = face('lhc', (camera.position.x-q.x)*q.ox+(camera.position.z-q.z)*q.oz, inside || recess('lhc', s, u, camera.position.y)); inner.visible = inside || side; outer.visible = hung.visible = inside || !side;
  turnTo(p.turn); for (const { m } of small) if (m.parent === inner) m.visible = distance <= 170; if (distance > 170) return false; near.visible = true;
  const gap = (a, b) => ((a-b+1.5*C)%C)-C/2;
  if (centre === null || abs(gap(t, centre)) > 25) {
    centre = t; const o = at(t); near.position.set(o.x, 0, o.z);
    for (const { m, list, max } of small) { m.position.set(o.x, 0, o.z); if (m.parent !== inner) m.position.set(0, 0, 0); let i = 0; for (const q of list) if (abs(gap(q, t)) < REACH && i < max) putAt(m, i++, q, o.x, o.z, beside(q)); m.count = i; m.instanceMatrix.needsUpdate = m.geometry.attributes.place.needsUpdate = true; }
  }
  return inside;
}
/** Compile the shaders and send the shapes to the graphics card in small steps after the start. Otherwise the first flight into the tunnel would stop for a moment */
export async function prepareTunnel(...more) {
  const post = [aoMat, outMat].map(m => new THREE.Mesh(fsTri.geometry, m)), all = new THREE.Group(); all.children = [...post, ...tunnel.children, inner, ...more];
  for (const target of [rtS, null]) { renderer.setRenderTarget(target); const job = renderer.compileAsync(all, camera, scene); renderer.setRenderTarget(null); await job; }
  const spot = new THREE.WebGLRenderTarget(1, 1), list = []; for (const g of [tunnel, ...more]) g.traverse(o => { if (o.isMesh) list.push(o); });
  for (const o of list) {
    await new Promise(r => setTimeout(r, 25)); if (tunnel.visible) continue;
    const { frustumCulled } = o; o.frustumCulled = false; renderer.setRenderTarget(spot); renderer.render(o, camera); renderer.setRenderTarget(null); o.frustumCulled = frustumCulled;
  }
  spot.dispose();
}
