// The lines to the experiments before the LHC: tunnels, beam pipes, magnets and cables, built when they first come into view.
// Where every magnet stands comes from the survey (table.js). The tunnels are built like those of the transfer lines: a lining that is cut open on one side, and a second half that only a viewer inside sees
import * as THREE from 'three';
import { S, circle } from '../../shared/js/solid.js';
import { scene, camera, wake } from '../view.js';
import { Kit, room, instanced, putAt, turnTo } from '../surface.js';
import { P, along, moved, tray } from '../tunnel.js';
import { K, lamp, pipe, channel, wallLines, across, all as machines } from '../chain.js';
import { plain } from '../works.js';
import { TABLE } from './table.js';
import { DRAWN } from './courses.js';
import { facing } from '../transfers/junctions.js';
import { look, fits, roomAt } from './placed.js';
import { WAYS, TUNNELS, CHAMBERS, BLOCKS, BLOCK, SHELL, SIDE, OLD, NEAR, steps, gaps, floorOf, hallAt, tunnelOf, endOf, lowOf } from './rooms.js';
import { C, piece, bellows, stand } from './shapes.js';

const { ceil, hypot, abs, max, min, cos, sin, round, PI } = Math, D2R = PI/180, OPEN = 84, EVERY = 8, CHUNK = 12;
const M4 = new THREE.Matrix4(), EU = new THREE.Euler(), QT = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1);
/** Adds solids to a kit at a frame. out: metres to the left of the beam, on: metres along it, level: do not lean with the slope */
export const placer = kit => (p, { out = 0, on = 0, up = 0, level = false, turn = 0 } = {}) => { const m = M4.compose(new THREE.Vector3(p.x+p.ox*out+p.hx*on, p.y+up, p.z+p.oz*out+p.hz*on), QT.setFromEuler(EU.set(level ? 0 : p.pitch, p.turn+turn, 0, 'YXZ')), ONE).clone(); return (solid, color) => kit.add(S().add(solid, m), color); };
/* The same part many times, in groups of neighbours, so that what is out of sight is skipped */
function repeat(kit, frames, group, material, r = .25) {
  if (!kit.p.length || !frames.length) return; const g = kit.geo(); for (let i = 0; i < frames.length; i += CHUNK) { const some = frames.slice(i, i+CHUNK), mesh = instanced(g, some.length, material); some.forEach((p, i) => putAt(mesh, i, p, 0, 0, { line: false, r, k: p.k ?? 1 })); mesh.computeBoundingSphere(); group.add(mesh); }
}
/* Frames that stand upright on the way, also where it climbs steeply. The cross-section keeps its side when the way turns over at the top */
export function follow(course, from, to, far = 8) {
  const L = to-from, list = steps(s => course.at(from+s), L, far, .06).map(s => course.at(from+s)); let last = null;
  return list.map(p => { const h = Math.sqrt(max(0, 1-p.rise**2)), h3 = [p.hx*h, p.rise, p.hz*h]; let { ox, oz } = p; if (last && ox*last[0]+oz*last[1] < 0) { ox = -ox; oz = -oz; } last = [ox, oz]; return { ...p, ox, oz, h3, up: [h3[1]*oz, h3[2]*ox-h3[0]*oz, -h3[1]*ox], r: .25, line: false }; });
}

/* ---------- tunnels ---------- */
const arc = ({ x, y, r }, from, to, n, R = r) => Array.from({ length: n+1 }, (_, i) => { const a = (from+(to-from)*i/n)*D2R; return [x+R*cos(a), y+R*sin(a)]; });
/** Lining and floor of a tunnel. front: the closed side and the floor, back: the half that is cut away, seen from inside only. A tunnel exists twice, open to the left and open to the right, and the side towards the viewer is the open one */
function skin(t) {
  const { bore, box, floor } = t, e = .004;
  if (box) { const [a, b, top] = box, c = min(a+1.9, .2), T = SIDE; return { front: [{ line: [[c, top], [b, top], [b, floor]], open: true, paint: K.wall }, { line: [[c, top+e], [b+e, top+e], [b+e, floor], [b+T, floor], [b+T, top+T], [c, top+T]], paint: K.side }, { line: [[a-T, floor], [a-e, floor], [a-e, floor+.3], [a-T, floor+.3]], paint: K.side }, { line: [[a-T, floor], [b+T, floor], [b+T, floor-.4], [a-T, floor-.4]], paint: K.ground }], back: [{ line: [[a, floor], [a, top], [c, top]], open: true, paint: K.wall }] }; }
  const low = lowOf(t), round = [bore.x, bore.y, -1]; return { front: [{ line: arc(bore, OPEN, low, 24), open: true, round, paint: K.wall }, { line: [...arc(bore, OPEN, low, 24, bore.r*1.003), ...arc(bore, low, OPEN, 24, bore.r+SHELL)], paint: K.side }, { line: [...arc(bore, low, -180-low, 12, bore.r*1.003), ...arc(bore, -180-low, low, 12, bore.r+SHELL)], paint: K.side },
    { line: [[bore.x-bore.r*cos(low*D2R), floor], [bore.x+bore.r*cos(low*D2R), floor], ...arc(bore, low, -180-low, 10).slice(1, -1)], paint: K.ground }], back: [{ line: arc(bore, 180-low, OPEN, 24), open: true, round, paint: K.wall }] };
}
const lampOf = ({ bore, box }) => box ? [-.55, box[2]-.39, 7.5] : [bore.x-.2, bore.y+bore.r-.3, bore.r > 2 ? 14 : 8];
/* A second line in the same tunnel is lit by the same lamps, so its material knows them from its own place */
const matsFor = (t, out = 0) => room({ floor: t.floor, bore: t.bore ? { ...t.bore, x: t.bore.x-out } : { x: 0, y: 0, r: 0 }, lamp: lampOf(t).map((v, i) => i ? v : v-out), every: EVERY, mark: 60 });
const mats = {}, matOf = (id, out) => mats[`${id}/${round(out*2)/2}`] ??= matsFor(TUNNELS[id], round(out*2)/2);
/* The same turned over to the other side of the tunnel */
const middle = t => t.box ? (t.box[0]+t.box[1])/2 : t.bore.x;
const turnedOver = (t, list) => list.map(p => ({ ...p, line: p.line.map(([x, y]) => [2*middle(t)-x, y]).reverse() }));
const turned = kit => overKit({ box: [0, 0] }, kit);
function overKit(t, kit) { const o = new Kit(), w = 2*middle(t), n = kit.p.length/3; for (let i = 0; i < n; i += 3) for (const j of [i, i+2, i+1]) { o.p.push(w-kit.p[3*j], kit.p[3*j+1], kit.p[3*j+2]); o.n.push(-kit.n[3*j], kit.n[3*j+1], kit.n[3*j+2]); for (let k = 0; k < 3; k++) o.c.push(kit.c[3*j+k]); for (let k = 0; k < 4; k++) o.s.push(kit.s[4*j+k]); } return o; }
/* Trays and pipes follow the way, so that they turn with the tunnel. Lamps stand every 8 m, and what holds the trays every 2 m */
function services(t, sides, roof, m, spots, list, holds) {
  const { bore, box, floor } = t, E = EVERY/2, hold = new Kit(), top = new Kit(), b = box?.[1], heights = box ? [.35, .55] : [.12, .36], lines = box ? [...[.45, .8].flatMap(d => channel(.4, b-.24, box[2]-d, 0, 10)), ...heights.map(y => pipe(.05, P.pale, b-.1, y))] : wallLines(bore, [[56, .36, 10], [38, .36, 9]], heights);
  if (box) for (const d of [.45, .8]) { const y = box[2]-d; hold.add(S().extrude([[b, y-.006], [b-.44, y-.006], [b-.44, y-.03], [b, y-.1]], -.02, .02), P.zinc); }
  else for (const deg of [56, 38]) hold.add(S().add(S().box(-.22, .22, -.04, -.005, -.02, .02), moved(bore.x+(bore.r-.07)*cos(deg*D2R), bore.y+(bore.r-.07)*sin(deg*D2R), 0, (deg+90)*D2R)), P.zinc);
  for (const h of heights) { const y = box ? h : bore.y+h, x = (box ? b : bore.x+Math.sqrt(bore.r**2-h*h))-.1; hold.add(S().add(S().ring(.047, .058, -.02, .02, 16), moved(x, y, 0)).box(x, x+.13, y-.012, y+.012, -.02, .02), P.zinc); }
  sides.forEach((o, i) => { for (let k = 0; k < list.length-1; k += 12) along(i ? across(lines, middle(t)) : lines, list.slice(k, k+13), o.fine, m.swept); repeat(i ? overKit(t, hold) : hold, holds, o.fine, m.surface); });
  const [lx, ly] = lampOf(t), high = box ? box[2] : bore.y+bore.r-.03; lamp(top, lx, ly, 0, high); repeat(top, spots, roof, m.surface); if (!box) for (let k = 0; k < list.length-1; k += 12) along([pipe(.05, P.zinc, bore.x+.18, bore.y+bore.r-.14)], list.slice(k, k+13), roof, m.swept);
}
function tunnel(id) {
  const t = TUNNELS[id], group = new THREE.Group(), roof = new THREE.Group(), sides = [0, 1].map(() => { const g = new THREE.Group(), fine = new THREE.Group(); g.add(fine); return { g, fine }; }), m = matOf(id, 0), { front, back } = skin(t), at = p => ({ ...p, r: .3, line: false }), L = t.end-t.start; group.name = `tunnel.${id}`; group.add(roof, ...sides.map(o => o.g));
  const list = [at(endOf(t, 0)), ...steps(s => t.course.hull(t.start+s), L, 16, .035).map(s => t.start+s).filter(s => s > t.start+.6 && s < t.end-.6).map(s => at(t.course.hull(s))), at(endOf(t, 1))]; for (let i = 0; i < list.length-1; i += 12) { const part = list.slice(i, i+13); along(front, part, sides[0].g, m.swept); along(turnedOver(t, front), part, sides[1].g, m.swept); along(back, part, roof, m.swept); }
  const n = max(1, round((L-.3)/EVERY)), step = (L-.3)/n, spots = Array.from({ length: n }, (_, i) => ({ ...t.course.hull(t.start+.15+(i+.5)*step), k: step/EVERY })); services(t, sides, roof, m, spots, list, Array.from({ length: Math.floor((L-1)/2) }, (_, i) => t.course.hull(t.start+1+i*2)));
  if (!t.to) { const s = t.course.hull(t.end), k = new Kit(), { x, y, r } = t.bore; k.add(S().extrude(arc(t.bore, -200, 160, 40, r+SHELL), -.02, .35), K.side); repeat(k, [s], group, m.surface); }
  sides[1].g.visible = false; return { group, roof, sides, side: 0, t, m };
}
/* ---------- chambers ---------- */
/* Wider piece of an older tunnel where a line leaves it. The wall of that tunnel is missing there, see doorsOf() */
const flip = (list, e) => e > 0 ? list : list.map(p => ({ ...p, line: p.line.map(([x, y]) => [-x, y]).reverse() }));
function chamber(c) {
  const m = OLD[c.host], { bore, floor } = m, W = c.wide, T = SIDE, e = c.side, x = bore.x*e, group = new THREE.Group(), roof = new THREE.Group(), walls = new THREE.Group(), kerb = new THREE.Group(), low = lowOf(m)*D2R, x0 = x+bore.r*cos(OPEN*D2R), y0 = bore.y+bore.r*sin(OPEN*D2R), foot = x+bore.r*cos(low); group.name = `chamber.${c.id}`; group.add(roof, walls, kerb);
  const mat = room({ floor, bore: { x: 0, y: 0, r: 0 }, lamp: [(x+W/2)*e*.6, c.top-.35, 11], every: EVERY, mark: 60 }), n = max(2, ceil((c.to-c.from)/6)), list = Array.from({ length: n+1 }, (_, i) => { const p = m.at(c.from+(c.to-c.from)*i/n); return { ...p, pitch: 0, s: c.from+(c.to-c.from)*i/n, r: .3, line: false }; });
  along(flip([{ line: [[foot, floor], [W+T, floor], [W+T, floor-.4], [foot, floor-.4]], paint: K.ground }], e), list, group, mat.swept);
  /* wall and ceiling go together with the half of the older tunnel on this side. While the viewer looks in from here, a low edge stands for them */
  along(flip([{ line: [[x0, y0], [x0, c.top], [W, c.top], [W, floor]], open: true, paint: K.wall }, { line: [[x0, c.top+.004], [W+.004, c.top+.004], [W+.004, floor], [W+T, floor], [W+T, c.top+T], [x0, c.top+T]], paint: K.side }], e), list, walls, mat.swept);
  along(flip([{ line: [[W+.004, floor], [W+T, floor], [W+T, floor+.3], [W+.004, floor+.3]], paint: K.side }], e), list, kerb, mat.swept);
  const wall = [[W+T, floor-.4], [W+T, c.top+T], [x0, c.top+T], ...arc({ ...bore, x }, OPEN, low/D2R, 24, bore.r+SHELL-.01), [foot, floor-.4]].map(([u, v]) => [u*e, v]); for (const end of [0, 1]) repeat(new Kit().add(S().extrude(wall, end ? 0 : -.3, end ? .3 : 0, 'z', end && c.hole ? [c.hole] : []), K.wall), [{ ...list[end ? n : 0] }], group, mat.surface);
  const L = c.to-c.from, k = Math.floor(L/EVERY), fine = new THREE.Group(), kit = new Kit(), top = new Kit(), E = EVERY/2; group.add(fine); const hung = new THREE.Group(); fine.add(hung); if (k) { for (const y of [c.top-.5, c.top-.85]) { tray(kit, .4, .07, moved(W-.24, y, 0), 10, [-E, E]); for (const z of [-3, -1, 1, 3]) kit.add(S().extrude([[W, y-.006], [W-.44, y-.006], [W-.44, y-.03], [W, y-.1]], z-.02, z+.02), P.zinc); } lamp(top, (x+W/2)*.6*e, c.top-.35, 0, c.top); const spots = Array.from({ length: k }, (_, i) => ({ ...m.at((c.from+c.to)/2+(i-(k-1)/2)*EVERY), pitch: m.at((c.from+c.to)/2).pitch })); repeat(e > 0 ? kit : turned(kit), spots, hung, mat.surface); repeat(top, spots, roof, mat.surface); }
  return { group, roof, walls, kerb, hung, fine, c, m: mat };
}

/* ---------- lines ---------- */
const partsOf = id => TABLE[id]?.parts ?? DRAWN[id] ?? {}, near = (id, s, d) => Object.values(partsOf(id)).some(g => g.some(([l, ...c]) => c.some(q => abs(q-s) < l/2+d && !!l)));
/* What lights the line at s: the lamps of its tunnel, or the light of the open halls */
const own = id => Object.values(TUNNELS).find(t => t.carries.includes(id));
function lit(id) {
  const t = own(id); if (!t) return () => null; const main = t.carries[0] === id; const course = t.course;
  return p => { if (hallAt(p.x, p.y, p.z)) return null; if (main) return matOf(t.id, 0); const n = course.nearest(p.x, p.z, p.y), q = course.hull(n.s); return matOf(t.id, id === 'h4' ? (p.x-q.x)*q.ox+(p.z-q.z)*q.oz : 0); };
}
/** The pipe of a line, piece by piece with the light of the room it is in */
function pipes(list, r, light, group, color = C.bright, n = 16) {
  let run = [], mat; const profile = [{ line: circle(r, n), paint: color, round: [0, 0, 1] }], flush = () => { for (let i = 0; i < run.length-1; i += 40) along(profile, run.slice(i, i+41), group, mat?.swept ?? plain); };
  for (const p of list) { const m = light(p); if (run.length && m !== mat) { run.push(p); flush(); run = [p]; } else run.push(p); mat = m; } flush();
}
/* The survey goes on to the end of the hall. The pipe stops at the block that takes the beam, see js/areas/halls.js */
/* Two lines at ELENA climb to a platform, and the magnets at the top stand on it */
const UP = ['lne1', 'lne3'], BEHIND = { h2: 6, h4: 6, h6: 6 };
function line(id) {
  const w = WAYS[id], b = BLOCKS[id], [a, r, sps] = look(id), to = w.L-(BEHIND[id] ?? 0), group = new THREE.Group(), fine = new THREE.Group(), kit = new Kit(), at = placer(kit), light = lit(id); group.name = `line.${id}`; group.add(fine);
  pipes(follow(w, 0, to), r, light, group, id === 'ear1' ? C.steel : C.bright);
  /* equipment: one shape for each kind, length and height above the floor */
  const kinds = new Map(), put = (key, make, p) => { const m = light(p), k = `${key}/${m ? Object.keys(mats).find(q => mats[q] === m) : ''}`; if (!kinds.has(k)) kinds.set(k, { make, m, list: [] }); kinds.get(k).list.push(p); }, under = p => { const f = floorOf(id, p); return UP.includes(id) && f < -2 ? -1.35 : Math.floor((f-.02)*8)/8; };
  for (const [kind, sizes] of Object.entries(partsOf(id))) for (const [l, ...places] of sizes) for (const s of places) { if (!fits(id, kind, s) || s > to) continue; const p = w.at(s), f = under(p); put(`${kind} ${l} ${f}`, (add, small) => piece(add, kind, l, a, f, r, sps, small), p); }
  if (w.L > 3 && id !== 'ear1') { for (let s = 2; s < to-.5; s += 4) if (!near(id, s, .25)) { const p = w.at(s); if (abs(p.rise) < .3 && roomAt(id, p)) { const f = under(p); put(`stand ${f}`, (add, small) => stand(small, r, f), p); } } for (let s = 4; s < to-.5; s += 8) if (!near(id, s, .2) && roomAt(id, w.at(s))) put('joint', (add, small) => bellows(small, r), w.at(s)); }
  if (id === 'ear1') for (let s = 6; s < w.L-4; s += 6) { const p = w.at(s); put('hold', (add) => { add(S().box(-.32, .32, -1.4, -r-.02, -.12, .12).ring(r, r+.03, -.06, .06, 28), C.iron); add(S().ring(r, r+.07, .5, .55, 28).ring(r, r+.07, .56, .61, 28), C.steel); }, p); }
  for (const { make, m, list } of kinds.values()) { const body = new Kit(), small = new Kit(); make((s, p) => body.add(s, p), (s, p) => small.add(s, p)); repeat(body, list, group, m?.surface ?? plain); repeat(small, list, fine, m?.surface ?? plain); }
  /* walls of concrete blocks inside a hall */
  if (b) {
    const [right, left, floor, top] = b, T = BLOCK, cuts = [gaps(id, -1), gaps(id, 1)], [R, Lt] = cuts.map(c => s => !c.some(([p, q]) => s > p+1e-5 && s < q-1e-5)), course = { at: w.hull }, ss = [...new Set([...steps(w.hull, w.L, 6, .05), ...cuts.flat().flatMap(([p, q]) => [p, (p+q)/2, q])])].sort((p, q) => p-q).filter((s, i, l) => !i || s-l[i-1] > 1e-4), list = ss.map(s => ({ ...w.hull(s), r: .3, line: false }));
    along([{ line: [[right-T, floor], [right, floor], [right, top], [right-T, top]], paint: C.block, when: R }, { line: [[left, floor], [left+T, floor], [left+T, top], [left, top]], paint: C.block, when: Lt }], list, group, plain);
    for (let s = .8; s < w.L; s += 1.6) for (const [u, on] of [[right-T/2, R], [left+T/2, Lt]]) if (on(s)) at(course.at(s), { out: u })(S().box(-T/2-.01, T/2+.01, floor, top+.01, -.012, .012), C.joint); for (const y of [floor+(top-floor)/2]) along([[right-T-.01, right+.01, R], [left-.01, left+T+.01, Lt]].map(([p, q, when]) => ({ line: [[p, y-.01], [q, y-.01], [q, y+.01], [p, y+.01]], paint: C.joint, when })), list, group, plain);
  }
  if (kit.p.length) group.add(new THREE.Mesh(kit.geo(), plain)); return { group, fine };
}

/* Many lines can come into view at once, and first the halls they stand in. One frame builds for at most 12 ms and leaves the rest to the next ones, so that the picture does not stop */
let spent = 0;
export const turn = { start() { spent = 0; }, make(f) { if (spent > 12) { wake(); return null; } const t = performance.now(), o = f(); spent += performance.now()-t; return o; } };
const built = {}, off = (v, a, b) => max(a-v, v-b, 0);
const JOBS = [...Object.values(TUNNELS).map(t => ({ key: `tunnel.${t.id}`, course: t.course, make: () => tunnel(t.id) })), ...CHAMBERS.map(c => { const m = OLD[c.host], p = m.at((c.from+c.to)/2); return { key: `chamber.${c.id}`, p, half: (c.to-c.from)/2, make: () => chamber(c) }; }), ...Object.keys(WAYS).map(id => ({ key: `line.${id}`, course: WAYS[id], make: () => line(id) }))];
/** Show the lines near the place the viewer looks at. Returns whether the camera is inside one of their tunnels */
export function stepLines(target, distance, mpp, skip) {
  let inside = false; const c = camera.position, show = mpp < NEAR && !skip, far = 60+700*mpp;
  for (const j of JOBS) {
    const w = j.course, on = show && (w ? hypot(off(target.x, w.box[0], w.box[1]), off(target.z, w.box[2], w.box[3])) < far && w.nearest(target.x, target.z, target.y).d < far : hypot(target.x-j.p.x, target.y-j.p.y, target.z-j.p.z) < far+j.half); if (built[j.key]) built[j.key].group.visible = on; if (!on) continue;
    let o = built[j.key]; if (!o) { o = turn.make(j.make); if (!o) continue; scene.add(o.group); built[j.key] = o; } o.group.visible = true; if (o.fine) o.fine.visible = distance < 170;
    if (o.t) { const n = w.nearest(c.x, c.z, c.y), p = w.hull(n.s), u = (c.x-p.x)*p.ox+(c.z-p.z)*p.oz, v = c.y-p.y, { bore, box, floor } = o.t, within = n.s > o.t.start && n.s < o.t.end && v > floor && (box ? u > box[0] && u < box[1] && v < box[2] : hypot(u-bore.x, v-bore.y) < bore.r); o.roof.visible = within; inside ||= within; const q = within ? p : w.hull(w.nearest(target.x, target.z, target.y).s), across = (c.x-q.x)*q.ox+(c.z-q.z)*q.oz-middle(o.t);
      if (within) o.side = 0; else if (abs(across) > .8) o.side = across > 0 ? 1 : 0; o.sides.forEach((x, i) => { x.g.visible = o.side === i; x.fine.visible = distance < 170; }); if (distance < 170) { for (const k in mats) if (k.startsWith(`${o.t.id}/`)) turnTo(q.turn, mats[k]); } }
    else if (o.c) { const m = OLD[o.c.host], q = m.nearest(c.x, c.z, c.y), u = ((c.x-q.x)*q.ox+(c.z-q.z)*q.oz)*o.c.side, v = c.y-q.y, within = q.s > o.c.from && q.s < o.c.to && u > -1 && u < o.c.wide && v > m.floor && v < o.c.top; o.roof.visible = within; o.walls.visible = o.hung.visible = within || facing[o.c.host] === o.c.side < 0; o.kerb.visible = !o.walls.visible; inside ||= within && u > 0; }
  }
  return inside;
}
export { built as beamlines };
