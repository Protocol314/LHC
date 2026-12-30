// The tunnels of TT10, TI 2 and TI 8 with their beam pipe and magnets, and the chambers where they meet the rings. A tunnel is built when it first comes into view
import * as THREE from 'three';
import { D2R, sin, cos, abs, hypot } from '../../shared/js/util.js';
import { S } from '../../shared/js/solid.js';
import { scene, camera } from '../view.js';
import { room, turnTo, Kit, putAt, instanced, surface, swept } from '../surface.js';
import { P, along, moved, tray, tunnel, inner as lhcInner } from '../tunnel.js';
import { K, all as rings, lamp, pipe, joint } from '../chain.js';
import { LINES, upright, beside } from './geometry.js';
import { BORES, SHELL, DETAIL, JUNCTIONS, CAP, arc, lowOf, ringShape, opening, endWall, hostFrame, junction, floorAt, placed, gone, withEnds } from './junctions.js';
import { hallAt } from '../areas/rooms.js';
import { kindOf, shapeOf } from './equipment.js';

const EVERY = 8, REACH = 230, OPEN = 84, PIPE = .035, LIFT = [0, 1, 0];

/* ---------- chambers ---------- */
function chamber(j) {
  const R = ringShape(j.hostId), m = rings[j.hostId], group = m?.group ?? tunnel, mats = m?.mats ?? { surface, swept }, { from, to, wide: W, portal } = j.chamber, T = .35, e = .004, n = Math.max(2, Math.ceil((to-from)/6));
  const list = Array.from({ length: n+1 }, (_, i) => { const s = from+(to-from)*i/n; return { ...hostFrame(j.hostId, s), s, r: .4, line: j.hostId === 'lhc' }; });
  const open = s => { const p = hostFrame(j.hostId, s); return !hallAt(p.x+p.ox*W, (p.y ?? 0)+.3, p.z+p.oz*W); };      // a hall takes the place of the chamber
  along([{ line: [[R.x0, R.top], [W, R.top], [W, R.floor]], open: true, paint: K.wall, when: open }, { line: [[R.x0, R.top+e], [W+e, R.top+e], [W+e, R.floor], [W+T, R.floor], [W+T, R.top+T], [R.x0, R.top+T]], paint: K.side, when: open },
    { line: [[R.foot, R.floor], [W+T, R.floor], [W+T, R.floor-R.deep], [R.foot, R.floor-R.deep]], paint: K.ground }], list, group, mats.swept);
  for (const end of [0, 1]) {
    if (!open(end ? to : from)) continue; const hole = end === portal ? [opening(j)] : [], mesh = instanced(new Kit().add(S().extrude(endWall(j), end ? 0 : -CAP, end ? CAP : 0, 'z', hole), K.wall).geo(), 1, mats.surface);
    putAt(mesh, 0, { ...hostFrame(j.hostId, end ? to : from), s: end ? to : from }, 0, 0, { r: .4, line: j.hostId === 'lhc' }); mesh.computeBoundingSphere(); mesh.name = `${j.id}.wall${end}`; group.add(mesh);
  }
}
for (const j of JUNCTIONS) if (DETAIL[j.lineId]) chamber(j);

/* ---------- one line ---------- */
/* First and last cross-section of a tunnel: it lies in the plane of the end wall, .1 m behind its face */
function cutOff(j) {
  const line = LINES[j.lineId], plane = hostFrame(j.hostId, j.chamber.portal ? j.chamber.to : j.chamber.from), s = j.mouth+(j.end ? -.1 : .1), p = line.at(s), t = -(p.ox*plane.hx+p.oz*plane.hz)/(p.hx*plane.hx+p.hz*plane.hz);
  return { ...p, ox: p.ox+t*p.hx, oz: p.oz+t*p.hz, up: LIFT, h3: [p.hx, 0, p.hz] };
}
/* Board on the wall with the name of the line. The arrow gives the direction of the beam */
function board(text) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e9ebe6'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#1b1c1e'; g.font = 'bold 84px Verdana, sans-serif'; g.textBaseline = 'middle'; g.fillText(text, 28, 68);
  g.beginPath(); for (const [x, y] of [[330, 54], [420, 54], [420, 28], [484, 64], [420, 100], [420, 74], [330, 74]]) g.lineTo(x, y); g.fill();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return new THREE.MeshBasicMaterial({ map, color: 0xd2d2d2 });
}
const NAMES = { tt10: 'TT 10', ti2: 'TI 2', ti8: 'TI 8' }, built = {};
function build(id) {
  const line = LINES[id], [a, b] = ['start', 'end'].map(e => junction(`${id}.${e}`)), { floor, bore } = BORES[id], shape = { floor, bore, lamp: [bore.x-.2, bore.y+bore.r-.3, 7], every: EVERY, mark: 60 }, mats = room(shape);
  const group = new THREE.Group(), roof = new THREE.Group(), fine = new THREE.Group(); group.add(roof, fine); group.name = id; scene.add(group); const lift = s => floorAt(id, s)-floor, frame = s => ({ ...upright(line.at(s)), r: .3, line: false }), stands = s => { const p = line.at(s); return { ...p, y: p.y+lift(s) }; };
  /* walls: a new cross-section every 24 m, or wherever the direction has changed by 6 mrad */
  const list = [{ ...cutOff(a), r: .3, line: false }]; let last = a.mouth, from = line.at(last);
  for (const p of line.points) { if (p.s < a.mouth+4 || p.s > b.mouth-4) continue; const turn = hypot(p.hx-from.hx, p.hz-from.hz, p.pitch-from.pitch); if (p.s-last < 20 && !(turn > .006 && p.s-last > 3.5)) continue; list.push(frame(p.s)); last = p.s; from = p; } list.push({ ...cutOff(b), r: .3, line: false });
  const ends = withEnds(id, list.map(p => p.s)).filter(s => !list.some(p => abs(p.s-s) < 1e-6)); list.push(...ends.map(frame)); list.sort((p, q) => p.s-q.s); const right = s => !gone(id, s, 1), left = s => !gone(id, s, -1);
  const low = lowOf(bore, floor), round = [bore.x, bore.y, -1], shift = s => [0, lift(s)], side = (r, p, q, n) => arc(bore, p, q, n, r);
  const profiles = [{ line: side(bore.r, OPEN, low, 24), open: true, round, paint: K.wall, when: right }, { line: side(bore.r, 180-low, OPEN, 24), open: true, round, paint: K.wall, when: left }, { line: [...side(bore.r*1.003, OPEN, low, 24), ...side(bore.r+SHELL, low, OPEN, 24)], paint: K.side, when: right }, { line: [...side(bore.r*1.003, low, -180-low, 12), ...side(bore.r+SHELL, -180-low, low, 12)], paint: K.side },
    { line: [[bore.x-bore.r*cos(low*D2R), floor], [bore.x+bore.r*cos(low*D2R), floor], ...side(bore.r, low, -180-low, 10).slice(1, -1)], paint: K.ground }].map(p => ({ ...p, shift }));
  for (let i = 0; i < list.length-1; i += 40) along(profiles, list.slice(i, i+41), group, mats.swept);
  /* the pipe follows every bend. It begins and ends inside the pipe of the ring */
  const way = [line.at(a.shows), ...line.points.filter(p => p.s > a.shows+.01 && p.s < b.shows-.01), line.at(b.shows)].map(p => ({ ...upright(p), r: .3, line: false }));
  for (let i = 0; i < way.length-1; i += 120) along([pipe(PIPE, P.bright)], way.slice(i, i+121), group, mats.swept);
  /* magnets */
  const windows = [], opt = { line: false, r: .25 }, kinds = new Map(); for (const e of placed(id).shown) { const key = `${e.name} ${e.long}`; if (!kinds.has(key)) kinds.set(key, []); kinds.get(key).push(e); }
  const near = (kit, places, parent = fine, r = .25, at = s => line.at(s)) => { const most = places.reduce((o, s, i) => { let k = i; while (k < places.length && places[k]-s < 2*REACH) k++; return Math.max(o, k-i); }, 1), mesh = instanced(kit.geo(), most, mats.surface); mesh.frustumCulled = false; mesh.count = 0; parent.add(mesh); windows.push({ mesh, places, r, at }); };
  for (const some of kinds.values()) {
    const { name, long } = some[0]; if (!kindOf(name)) continue; const { body, fine: small } = shapeOf(name, long), g = body.geo();
    for (let i = 0; i < some.length; i += 24) { const part = some.slice(i, i+24), mesh = instanced(g, part.length, mats.surface); part.forEach((e, k) => putAt(mesh, k, line.at(e.s), 0, 0, opt)); mesh.computeBoundingSphere(); mesh.userData.ids = part.map(e => e.id); group.add(mesh); }
    near(small, some.map(e => e.s));
  }
  /* lamps, cables and water pipes, repeated every 8 m */
  const wall = new Kit(), top = new Kit(), E = EVERY/2, on = (deg, r = bore.r-.07) => moved(bore.x+r*cos(deg*D2R), bore.y+r*sin(deg*D2R), 0, (deg+90)*D2R), spots = []; for (let i = 0; i < line.L/EVERY; i++) { const s = (i+.5)*EVERY; if (s-E > a.mouth+.4 && s+E < b.mouth-.4) spots.push(s); }
  for (const [deg, w, n] of [[56, .36, 10], [38, .36, 9]]) { tray(wall, w, .07, on(deg), n, [-E, E]); for (const z of [-3, -1, 1, 3]) wall.add(S().add(S().box(-w/2-.04, w/2+.04, -.04, -.005, z-.02, z+.02), on(deg)), P.zinc); }
  for (const [deg, r, p] of [[14, .05, P.pale], [6, .05, P.pale]]) { const R = bore.r-.1, x = bore.x+R*cos(deg*D2R), y = bore.y+R*sin(deg*D2R); wall.add(S().rod([x, y, -E], [x, y, E], r, 16), p); for (const z of [-2, 2]) wall.add(S().ring(0, 0, 0, 0, 3).box(x, x+.12, y-.012, y+.012, z-.02, z+.02), P.zinc); }
  lamp(top, bore.x-.2, bore.y+bore.r-.3, 0, bore.y+bore.r-.03); top.add(S().rod([bore.x+.18, bore.y+bore.r-.14, -E], [bore.x+.18, bore.y+bore.r-.14, E], .05, 16), P.zinc);
  near(wall, spots.filter(s => right(s) && right(s-E) && right(s+E)), fine, .25, stands); near(top, spots, roof, .25, stands); const busy = placed(id).shown; near(joint(PIPE), spots.filter(s => !busy.some(e => abs(e.s-s) < e.long/2+.3)));
  const signs = new THREE.InstancedMesh(new THREE.PlaneGeometry(.8, .2).rotateY(-Math.PI/2).translate(bore.x+bore.r-.32, bore.y+.36, 0), board(NAMES[id]), Math.ceil(2*REACH/(EVERY*4))+2); signs.count = 0; signs.frustumCulled = false; fine.add(signs); windows.push({ mesh: signs, places: spots.filter((_, i) => i%4 === 1), sign: true, at: stands });
  return { id, line, group, roof, fine, windows, mats, bore, lift, from: a.mouth, to: b.mouth, centre: null };
}
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);
function fill(o, c) {
  if (o.centre !== null && abs(c-o.centre) < 25) return; o.centre = c;
  for (const { mesh, places, r, at, sign } of o.windows) {
    let i = 0; for (const s of places) if (abs(s-c) < REACH && i < mesh.instanceMatrix.count) { const p = at(s); if (sign) mesh.setMatrixAt(i++, M4.compose(new THREE.Vector3(p.x, p.y, p.z), QT.setFromEuler(EU.set(p.pitch, p.turn, 0, 'YXZ')), ONE)); else putAt(mesh, i++, p, 0, 0, { line: false, r }); }
    mesh.count = i; mesh.instanceMatrix.needsUpdate = true; if (!sign) mesh.geometry.attributes.place.needsUpdate = true;
  }
}
/* Is the camera in the wider part of the ring tunnel? c: nearest place on the line */
function inChamber(j, c) {
  if (j.end ? c.s < j.mouth : c.s > j.mouth) return false; const { frame: q } = beside(LINES[j.lineId], j.end, c.s), R = ringShape(j.hostId), p = camera.position, x = (p.x-q.x)*q.ox+(p.z-q.z)*q.oz, y = p.y-(q.y ?? 0);
  return x > R.x0 && x < j.chamber.wide && y > R.floor && y < R.top;
}
/** Show the lines near the viewer, judged by the distance to the line itself and not by the height, because TI 2 and TI 8 come down through the level at which the injectors begin.
    hosted: the camera is inside the tunnel of a ring. skip: a line to leave out. Returns whether it is inside a line, and the line looked at */
export function stepTransfers(target, distance, mpp, hosted, skip) {
  let inside = false, id = null, best = 12;
  for (const k in LINES) if (DETAIL[k]) {
    const line = LINES[k], t = line.nearest(target.x, target.z, target.y), d = hypot(target.x-t.x, target.y-t.y, target.z-t.z), on = mpp < .9 && d < 60+700*mpp && k !== skip; if (built[k]) built[k].group.visible = on; if (!on) continue;
    const o = built[k] ??= build(k), c = line.nearest(camera.position.x, camera.position.z, camera.position.y), u = (camera.position.x-c.x)*c.ox+(camera.position.z-c.z)*c.oz, v = camera.position.y-c.y-o.lift(c.s), within = c.s > o.from && c.s < o.to && hypot(u-o.bore.x, v-o.bore.y) < o.bore.r;
    if (d < best && t.s > 0 && t.s < line.L) { best = d; id = k; } o.fine.visible = distance < 170 && d < REACH; o.roof.visible = within || hosted && o.fine.visible; if (o.fine.visible) { turnTo((within ? c : t).turn, o.mats); fill(o, (within ? c : t).s); }
    if (within) inside = true;
    for (const j of JUNCTIONS) if (j.lineId === k && (within ? abs(j.mouth-c.s) < 200 : inChamber(j, c))) { inside = true; (rings[j.hostId]?.inner ?? lhcInner).visible = true; } // the ring tunnel is seen from its outer side here
  }
  return { inside, id };
}
export { built as transfers };
