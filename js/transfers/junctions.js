// The six places where a transfer line leaves or enters a ring, and the chambers in which the two tunnels become one.
// Place and direction of the pipes are worked out from the survey (geometry.js). The size of the chambers is an estimate. No page and no 3D code
import { C, at as ringAt } from '../ring.js';
import { PS, SPS } from '../survey.js';
import { PATHS } from '../physics/paths.js';
import { LINES, beside, BORES } from './geometry.js';
import { doorsOf, CHAMBERS } from '../areas/rooms.js';
export { BORES };

/** Lines with their own tunnel. A line that is switched off falls back to a plain line on the map and closed walls. For checks, ?plain=ti8 in the address does the same */
const plain = new URLSearchParams(globalThis.location?.search ?? '').getAll('plain');
export const DETAIL = Object.freeze(Object.fromEntries(Object.keys(LINES).map(id => [id, !plain.includes(id)])));
/** Points of a line for the map and for the bunches, with s as in PATHS */
export const course = id => DETAIL[id] ? LINES[id].points : PATHS[id];

export const SHELL = .28;
const { abs } = Math;
/* box or bore: inside of the ring tunnel, as in chain.js and surface.js. wall: from the ring pipe to the outer wall. floor: of the ring tunnel. shell: thickness of its wall. free: distance outward from which a magnet of the line has room beside the ring.
   pipe: distance from which the pipe of the line shows, still inside the pipe of the ring. grid: length of one piece of the services on the wall. frame: cross-section of the tunnel at s. The walls of the PS follow a circle */
const HOSTS = {
  ps: { box: [-3.3, 2.5, 3.04], wall: 2.5, floor: -1.26, shell: .35, free: 1.15, pipe: .02, grid: 0, frame: s => PS.wall(s) },
  sps: { bore: { x: -.58, y: -.12, r: 2.07 }, wall: 1.49, floor: -1.2, shell: .28, free: .85, pipe: .02, grid: SPS.L/864, frame: s => SPS.at(s) },
  lhc: { bore: { x: -.354, y: .06, r: 1.9 }, wall: 1.546, floor: -.95, shell: .28, free: 1.75, pipe: .117, grid: C/3492, frame: s => ringAt(s) },
};
export const hostFrame = (host, s) => ({ ...HOSTS[host].frame(s), pitch: 0 });
/* Distance from the end of the line beyond which it stays this far out */
function reaching(line, end, out) { const f = d => beside(line, end, end ? line.L-d : d).out; let a = line.id === 'tt10' && !end ? 60 : 230, b = a; while (a > 0 && f(a) > out) { b = a; a -= 2; } a = Math.max(0, a); for (let i = 0; i < 30; i++) { const m = (a+b)/2; if (f(m) > out) b = m; else a = m; } return b; }

export const JUNCTIONS = Object.values(LINES).flatMap(line => line.ends.map((e, end) => {
  const H = HOSTS[e.host], T = BORES[line.id], back = e.beam === 2, d = v => reaching(line, end, v), at = v => end ? line.L-v : v;
  /* the side of the line tunnel that faces the ring. TI 8 meets the LHC against the direction of beam 1, so left and right change places */
  const inner = back ? T.bore.r+T.bore.x : T.bore.r-T.bore.x, outer = 2*T.bore.r-inner, split = H.wall+H.shell+inner+SHELL+.05;
  const near = d(H.wall-.5), far = d(split), a = beside(line, end, at(near)), b = beside(line, end, at(far)); let [from, to] = [a.s, b.s].sort((p, q) => p-q); if (H.grid) { from = Math.floor(from/H.grid)*H.grid; to = Math.ceil(to/H.grid)*H.grid; }
  const portal = b.s > a.s ? to : from, k = { from, to, wide: split+outer+.35, portal: portal === to ? 1 : 0 };
  /* the tunnel of the line begins where the line passes the cross-section at the end of the chamber */
  const plane = hostFrame(e.host, portal), sign = back ? -1 : 1; let s = at(far), p; for (let i = 0; i < 8; i++) { p = line.at(s); s -= sign*((p.x-plane.x)*plane.hx+(p.z-plane.z)*plane.hz); } p = line.at(s);
  const q = { out: (p.x-plane.x)*plane.ox+(p.z-plane.z)*plane.oz, up: p.y-(plane.y ?? 0) };
  return Object.freeze({ id: `${line.id}.${end ? 'end' : 'start'}`, lineId: line.id, end, hostId: e.host, stationM: e.station, beamId: e.beam ?? null, direction: back ? -1 : 1, offsetM: e.gap, blendM: e.over, sourceRef: 'docs/geometry/transfers.md', sourceKind: 'published, led over to the ring',
    chamber: k, mouth: s, out: q.out, up: q.up, shows: at(d(H.pipe)), free: at(d(H.free)), floor: Math.max(T.bore.y-T.bore.r*.86, H.floor-q.up) });
}));
export const junction = id => JUNCTIONS.find(j => j.id === id);
/** Chambers of one ring */
export const chambers = host => JUNCTIONS.filter(j => j.hostId === host && DETAIL[j.lineId]);
/** Is place s of a ring inside a chamber, where its outer wall is missing? */
export const opened = (host, s) => chambers(host).some(({ chamber: c }) => s > c.from+1e-6 && s < c.to-1e-6) || gone(host, s, 1);
/** Is the wall missing at s because another tunnel or a hall opens into this one? side: 1 for the wall that o points to, -1 for the other */
export const gone = (host, s, side) => doorsOf(host, side).some(([a, b]) => s > a+1e-6 && s < b-1e-6);
/** Which half of a tunnel the viewer looks through. Every ring and line tunnel is cut open towards the viewer: true if that is the side o points to. Written by the parts of the page that show the tunnels */
export const facing = {};
/** Is a place in the wider part of a ring tunnel, beside the ring itself? u: metres outward, v: metres up from the pipe */
export const recess = (host, s, u, v) => v > -1.5 && v < 4 && (chambers(host).some(({ chamber: c }) => s > c.from && s < c.to && u > 0 && u < c.wide) || CHAMBERS.some(c => c.host === host && s > c.from && s < c.to && u*c.side > 0 && u*c.side < c.wide));
/** Decides the side for one tunnel. across: metres of the camera to the o side. Near the middle it keeps the last answer, so that the walls do not flicker */
export function face(host, across, within) { if (within) facing[host] = false; else if (abs(across) > .8) facing[host] = across > 0; return facing[host] ??= false; }
/** Adds the ends of the chambers and openings to a list of path positions between a and b */
export const withEnds = (host, list) => { const [a, b] = [list[0], list.at(-1)]; return [...new Set([...list, ...[...chambers(host).map(({ chamber: c }) => [c.from, c.to]), ...doorsOf(host, 1), ...doorsOf(host, -1)].flatMap(([p, q]) => [p, (p+q)/2, q]).filter(s => s > a && s < b)])].sort((p, q) => p-q).filter((s, i, l) => !i || s-l[i-1] > 1e-7); };
/** Height of the floor of a line tunnel: it meets the floors of the rings at both ends */
export function floorAt(id, s) {
  const [a, b] = ['start', 'end'].map(e => junction(`${id}.${e}`)), F = BORES[id].floor, w = d => { const t = Math.min(1, Math.max(0, d/60)); return 1-t*t*(3-2*t); }; return F+(a.floor-F)*w(s-a.mouth)+(b.floor-F)*w(b.mouth-s);
}
/** Equipment of a line that has room, and what is left out because a magnet of the ring or the helium line stands in the same place in this model */
export function placed(id) {
  const [a, b] = ['start', 'end'].map(e => junction(`${id}.${e}`)), all = LINES[id].equipment, ok = e => e.s-e.long/2 > a.free && e.s+e.long/2 < b.free; return { shown: all.filter(ok), left: all.filter(e => !ok(e)) };
}

/* ---------- openings ---------- */
export const CAP = .3;                              // thickness of the end walls
const { cos, sin } = Math, D2R = Math.PI/180, OPEN = 84;
export const arc = ({ x, y, r }, from, to, n, R = r) => Array.from({ length: n+1 }, (_, i) => { const a = (from+(to-from)*i/n)*D2R; return [x+R*cos(a), y+R*sin(a)]; });
export const lowOf = (bore, floor) => Math.asin((floor-bore.y)/bore.r)/D2R;
/* Cross-section of a ring tunnel where the chamber begins: place of the cut in the ceiling, ceiling, and where the floor of the ring ends */
export function ringShape(host) {
  const { box, bore, floor } = HOSTS[host]; if (box) { const [a, b, top] = box; return { x0: Math.min(a+1.9, .2), top, floor, side: b+.35, foot: b+.35, deep: .4 }; }
  const low = lowOf(bore, floor), a = OPEN*D2R;
  return { bore, floor, low, x0: bore.x+bore.r*cos(a), top: bore.y+bore.r*sin(a), foot: host === 'lhc' ? bore.x+bore.r*cos(Math.asin((-1.41-bore.y)/bore.r)) : bore.x+bore.r*cos(low*D2R), deep: host === 'lhc' ? .7 : .4 };
}
/** Outline of the opening for a line in the end wall of its chamber, in the cross-section of the ring */
export function opening(j) {
  const { bore } = BORES[j.lineId], line = LINES[j.lineId], plane = hostFrame(j.hostId, j.chamber.portal ? j.chamber.to : j.chamber.from), p = line.at(j.mouth), t = -(p.ox*plane.hx+p.oz*plane.hz)/(p.hx*plane.hx+p.hz*plane.hz);
  const lift = j.floor-BORES[j.lineId].floor, wide = (p.ox+t*p.hx)*plane.ox+(p.oz+t*p.hz)*plane.oz, low = lowOf(bore, BORES[j.lineId].floor);
  return arc({ ...bore, r: bore.r+.015 }, low, 180-low, 36).map(([x, y]) => [j.out+wide*x, j.up+lift+y]);
}
/** Outline of the end wall, without the opening */
export function endWall(j) {
  const R = ringShape(j.hostId), T = .35, W = j.chamber.wide, outer = [[W+T, R.floor-R.deep], [W+T, R.top+T]];
  return R.bore ? [...outer, [R.x0, R.top+T], ...arc(R.bore, OPEN, R.low, 24, R.bore.r+SHELL-.01), [R.bore.x+(R.bore.r+SHELL-.01)*cos(R.low*D2R), R.floor-R.deep]] : [...outer, [R.side, R.top+T], [R.side, R.floor-R.deep]];
}
