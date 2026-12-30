// The lines to the experiments before the LHC: tunnel, beam pipe, magnets and cables, built when they first come into view.
// Where every magnet stands comes from the survey (table.js). The tunnels are drawn open at the top. A viewer inside also sees the ceiling and the lamps
import * as THREE from 'three';
import { S, circle } from '../../shared/js/solid.js';
import { scene, camera, wake } from '../view.js';
import { Kit } from '../surface.js';
import { along } from '../tunnel.js';
import { plain } from '../works.js';
import { TABLE } from './table.js';
import { WAYS, SECTION, NEAR, WALL, BLOCK, gaps, closedAt, floorOf, hallAt } from './rooms.js';
import { C, piece } from './shapes.js';

const { ceil, hypot, abs, max, min } = Math;
/* Half the size of the yokes, radius of the pipe, and whether the magnets are those of the SPS and its lines */
const BIG = [.36, .05, 1], LOOK = { lt: [.24, .045], btp: [.36, .06], gps: [.34, .06], hrs: [.34, .06], fta: [.42, .07], di: [.42, .07], ntof: [.42, .07], east: [.42, .07], t9: [.42, .07], t10: [.42, .07], ad: [.46, .09], elena: [.26, .06], tt20: BIG, h2: BIG, h4: BIG, h6: BIG, m2: [.42, .07, 1], awake: [.3, .045, 1], hiradmat: BIG, tnc: BIG, ear1: [.5, .3] };
const look = id => LOOK[id] ?? [.11, .04];
const even = new THREE.MeshBasicMaterial({ vertexColors: true });      // the light of the scene comes from above and would leave a ceiling black
const M4 = new THREE.Matrix4(), EU = new THREE.Euler(), QT = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
/** Adds solids to a kit at a frame. out: metres to the left of the beam, on: metres along it, level: do not lean with the slope */
export const placer = kit => (p, { out = 0, on = 0, up = 0, level = false, turn = 0 } = {}) => { const m = M4.compose(new THREE.Vector3(p.x+p.ox*out+p.hx*on, p.y+up, p.z+p.oz*out+p.hz*on), QT.setFromEuler(EU.set(level ? 0 : p.pitch, p.turn+turn, 0, 'YXZ')), ONE).clone(); return (solid, color) => kit.add(S().add(solid, m), color); };
/* Where a line enters or leaves a hall, and 4 m to either side */
function edges(w) { const o = [], n = ceil(w.L*2); let was = null; for (let i = 0; i <= n; i++) { const s = i/n*w.L, p = w.at(s), now = !!hallAt(p.x, p.y, p.z); if (was !== null && now !== was) o.push(s-4, s-.5, s, s+4); was = now; } return o; }
/* Path positions for the walls: every node, no step longer than 10 m, and the ends and middles of the openings */
function stations(w, cuts) {
  const o = new Set([0, w.L, ...cuts.flatMap(([a, b]) => [a, (a+b)/2, b]), ...w.nodes, ...edges(w)].filter(s => s >= 0 && s <= w.L)); const s = [...o].sort((a, b) => a-b), out = [];
  s.forEach((v, i) => { if (i) { const n = ceil((v-s[i-1])/10); for (let k = 1; k < n; k++) out.push(s[i-1]+(v-s[i-1])*k/n); } if (!out.length || v-out.at(-1) > 1e-4) out.push(v); }); return out;
}
const outside = cuts => s => !cuts.some(([a, b]) => s > a+1e-5 && s < b-1e-5);

function build(id) {
  const w = WAYS[id], { box: [right, left, floor, top], blocks, bare } = SECTION[id], [a, r, sps] = look(id), group = new THREE.Group(), roof = new THREE.Group(), kit = new Kit(), at = placer(kit); group.name = `line.${id}`; group.add(roof); scene.add(group);
  const cuts = [gaps(id, -1), gaps(id, 1)], list = stations(w, bare ? [] : cuts.flat()).map(s => w.at(s)), T = blocks ? BLOCK : WALL, open = p => !hallAt(p.x, p.y, p.z), roofed = list.map(p => open(p) ? p : null), wide = s => open(w.at(s)) || open(w.at(max(0, s-4))) || open(w.at(min(w.L, s+4))), floors = list.map(p => wide(p.s) ? p : null), sunk = s => open(w.at(s)) ? [0, 0] : [0, -.03];     // the floor goes on for 4 m below the floor of a hall, so that no corner of the door stays open
  const sweep = (profiles, frames = list, g = group) => along(profiles, frames, g, plain);
  if (!bare) {
    const [R, L] = cuts.map(outside), low = floor-(blocks ? 0 : .3);
    sweep([{ line: [[right-T, low], [right, low], [right, top], [right-T, top]], paint: blocks ? C.block : C.wall, when: R }, { line: [[left, low], [left+T, low], [left+T, top], [left, top]], paint: blocks ? C.block : C.wall, when: L }]);
    if (!blocks) {
      sweep([{ line: [[right-.02, floor], [left+.02, floor], [left+.02, floor-.3], [right-.02, floor-.3]], paint: C.floor, shift: sunk }], floors); sweep([{ line: [[right+.55, floor+.004], [right+.62, floor+.004], [right+.62, floor], [right+.55, floor]], paint: C.mark }], roofed);
      const tray = y => [{ line: [[left-.42, y], [left-.02, y], [left-.02, y+.05], [left-.42, y+.05]], paint: C.steel, when: L }, ...[.34, .26, .17, .09].map((x, i) => ({ line: circle(.03, 6, left-x, y+.075), paint: i%2 ? C.dark : C.iron, round: [left-x, y+.075, 1], when: L }))]; sweep([...tray(top-.45), ...tray(top-.75), { line: circle(.06, 10, left-.12, floor+.5), paint: C.pale, round: [left-.12, floor+.5, 1], when: L }]);
      along([{ line: [[right, top], [left, top]], open: true, paint: C.roof }], roofed, roof, even); const lamps = new Kit(), hang = placer(lamps); for (let s = 3; s < w.L; s += 6) if (open(w.at(s))) hang(w.at(s))(S().box(-.1, .1, top-.12, top-.02, -.7, .7), C.white); if (lamps.p.length) roof.add(new THREE.Mesh(lamps.geo(), even));
      for (const e of [0, 1]) if (closedAt(id, e)) at(w.at(e*w.L), { on: e ? .2 : -.2 })(S().box(right-T, left+T, floor-.3, top, -.2, .2), C.wall);
    } else for (let s = 1; s < w.L; s += 2) { const p = w.at(s); for (const [u, on] of [[right-T/2, R], [left+T/2, L]]) if (on(s)) at(p, { out: u })(S().box(-T/2-.012, T/2+.012, floor, top+.012, -.02, .02), C.joint); } // joints between the concrete blocks
  }
  sweep([{ line: circle(r, 12), paint: id === 'ear1' ? C.steel : C.bright, round: [0, 0, 1] }]);
  for (const [kind, sizes] of Object.entries(TABLE[id]?.parts ?? {})) for (const [l, ...places] of sizes) for (const s of places) { const p = w.at(s); piece(at(p), kind, l, a, floorOf(id, p), r, sps); }
  for (let s = 2; s < w.L; s += 4) if (!near(id, s, .7)) { const p = w.at(s), f = floorOf(id, p); at(p)(S().box(-.03, .03, f, -r, -.03, .03).box(-.12, .12, f, f+.03, -.12, .12).ring(r, r*1.7, -.025, .025, 16), C.frame); }
  if (kit.p.length) group.add(new THREE.Mesh(kit.geo(), plain)); roof.visible = false; return { group, roof };
}
/* Is there any equipment within d metres of s? */
const near = (id, s, d) => Object.values(TABLE[id]?.parts ?? {}).some(g => g.some(([l, ...c]) => c.some(q => abs(q-s) < l/2+d)));

/* Many lines can come into view at once. One frame builds for at most 12 ms and leaves the rest to the next ones, so that the picture does not stop */
let spent = 0;
export const turn = { start() { spent = 0; }, make(f) { if (spent > 12) { wake(); return null; } const t = performance.now(), o = f(); spent += performance.now()-t; return o; } };
const built = {};
/** Show the lines near the place the viewer looks at. Returns whether the camera is inside one of their tunnels */
export function stepLines(target, mpp, skip) {
  let inside = false; const c = camera.position; turn.start();
  for (const id in WAYS) {
    const w = WAYS[id], far = 60+700*mpp, off = (v, a, b) => max(a-v, v-b, 0), on = mpp < NEAR && !skip && hypot(off(target.x, w.box[0], w.box[1]), off(target.z, w.box[2], w.box[3])) < far && w.nearest(target.x, target.z, target.y).d < far; if (built[id]) built[id].group.visible = on; if (!on) continue;
    const o = built[id] ??= turn.make(() => build(id)); if (!o) { delete built[id]; continue; } const n = w.nearest(c.x, c.z, c.y), p = w.at(n.s), [right, left, floor, top] = SECTION[id].box, u = (c.x-p.x)*p.ox+(c.z-p.z)*p.oz, v = c.y-p.y; const within = !SECTION[id].bare && !SECTION[id].blocks && n.d < 4 && u > right && u < left && v > floor && v < top && !hallAt(c.x, c.y, c.z); o.roof.visible = within; o.group.visible = true; inside ||= within;
  }
  return inside;
}
export { built as beamlines };
