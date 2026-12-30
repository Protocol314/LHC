// The tunnels and halls of the lines to the experiments before the LHC, and where one opens into another: chambers where a line leaves an older tunnel, and arches where it enters a hall.
// Places come from the survey (table.js) and from CERN's site maps. Widths, heights and the floors are estimates. No page and no 3D code
import { PS, BOOSTER, SPS, LINAC4, height } from '../survey.js';
import { LINES, BORES } from '../transfers/geometry.js';
import { WAYS, joined, steps } from './courses.js';
export { WAYS, steps };

const { hypot, atan2, min, max, abs, sin, cos, asin, PI, ceil, floor } = Math, D2R = PI/180;
/** Metres per pixel below which the lines and halls are built and shown. Further out the map takes their place */
export const NEAR = .65;
export const BLOCK = .8, SHELL = .28, SIDE = .35, THICK = .4;     // walls of blocks, round linings, walls of concrete, walls of halls

/* ---------- older tunnels ---------- */
/* side: distance from the pipe to the right and left wall, as in chain.js and junctions.js. grid: length of one piece of the services on the wall */
const centreOf = m => { const c = m.at(0), d = m.at(m.L/2), x = (c.x+d.x)/2, z = (c.z+d.z)/2; return { x, z, r: hypot(c.x-x, c.z-z) }; };
const bored = id => { const { bore, floor } = BORES[id]; return { L: LINES[id].L, at: s => LINES[id].at(s), nearest: (x, z, y) => LINES[id].nearest(x, z, y), bore, floor, side: [bore.x-bore.r, bore.x+bore.r], shell: SHELL }; };
const OLD = {
  ps: { L: PS.L, at: PS.wall, side: [-3.3, 2.5], floor: -1.26, top: 3.04, shell: SIDE }, booster: { L: BOOSTER.L, at: BOOSTER.wall, side: [-2.9, 2], floor: -1.26, top: 2.6, shell: SIDE },
  linac4: { L: LINAC4.L+15, at: LINAC4.at, nearest: LINAC4.nearest, side: [-2.2, 2.25], floor: -1.25, top: 1.95, shell: SIDE }, sps: { L: SPS.L, at: SPS.at, nearest: SPS.nearest, bore: { x: -.58, y: -.12, r: 2.07 }, floor: -1.2, side: [-2.65, 1.49], shell: SHELL, grid: SPS.L/864 },
  tt10: bored('tt10'), ti2: bored('ti2'), ti8: bored('ti8'),
};
for (const m of Object.values(OLD)) { const p = Array.from({ length: 201 }, (_, i) => m.at(i/200*m.L)); m.box = ['x', 'z'].flatMap(k => [min(...p.map(q => q[k])), max(...p.map(q => q[k]))]); }
const inOld = (id, x, y, z) => {
  const m = OLD[id]; let q; if (m.nearest) q = m.nearest(x, z, y); else { const { x: cx, z: cz } = centreOf(m), c = m.at(0), t = atan2(z-cz, x-cx)-atan2(c.z-cz, c.x-cx); q = m.at((((t/(2*PI))%1)+1)%1*m.L); }
  const u = (x-q.x)*q.ox+(z-q.z)*q.oz, on = (x-q.x)*q.hx+(z-q.z)*q.hz, v = y-q.y; return abs(on) < 1 && u > m.side[0] && u < m.side[1] && v > m.floor-.4 && v < (m.top ?? m.bore.y+m.bore.r)+.4;
};

/* ---------- halls ---------- */
/* An outline is a list of corners [x, z, open]. Open: no wall from here to the next corner, because the wall of a ring stands there */
const outer = m => { const c = centreOf(m); return { ...c, r: c.r+m.side[1]+m.shell }; }, PSW = outer(OLD.ps), BW = outer(OLD.booster);
const psWall = (from, to, n) => Array.from({ length: n+1 }, (_, i) => { const z = from+(to-from)*i/n; return [PSW.x-Math.sqrt(PSW.r**2-(z-PSW.z)**2), z, i < n]; });
const bend = (c, p, q, n) => { const a = atan2(p[1]-c.z, p[0]-c.x); let d = atan2(q[1]-c.z, q[0]-c.x)-a; d -= 2*PI*Math.round(d/2/PI); return Array.from({ length: n+1 }, (_, i) => [c.x+c.r*cos(a+d*i/n), c.z+c.r*sin(a+d*i/n), i < n]); };
const beside = (id, s, out) => { const p = WAYS[id].at(s); return [p.x+p.ox*out, p.z+p.oz*out]; };
/* Where a line at a distance from a way crosses a circle */
const meets = (id, out, c, a, b) => { const f = s => { const [x, z] = beside(id, s, out); return hypot(x-c.x, z-c.z) > c.r; }, side = f(a); for (let i = 0; i < 40; i++) { const m = (a+b)/2; if (f(m) === side) a = m; else b = m; } return a; };
/* Place on one line, at a distance from it, where the distance to a second line passes a limit */
const beyond = (id, out, other, limit, a, b) => { const f = s => { const [x, z] = beside(id, s, out), w = WAYS[other], p = w.at(w.nearest(x, z).s); return (x-p.x)*p.ox+(z-p.z)*p.oz > limit; }, side = f(a); for (let i = 0; i < 40; i++) { const m = (a+b)/2; if (f(m) === side) a = m; else b = m; } return a; };
const along = (id, out, from, to, n) => Array.from({ length: n+1 }, (_, i) => beside(id, from+(to-from)*i/n, out));
const oblong = (x, z, L, W, dir) => { const a = dir*D2R, u = [sin(a), -cos(a)], v = [cos(a), sin(a)]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x+u[0]*p*L/2+v[0]*q*W/2, z+u[1]*p*L/2+v[1]*q*W/2]); };
/* The room between the Booster and the PS, where the line from Linac4 comes in, the line to the PS goes out and the one to ISOLDE begins */
function yard() {
  const s0 = 57, turn = beyond('btp', 2.2, 'gps', -1.9, s0, 36), a = meets('lt', 2.35, BW, 150, 177), b = meets('btp', 2.2, BW, 4, 14), p = beside('lt', a, 2.35), q = beside('btp', b, 2.2), w = beside('btp', s0, 2.2), k = PSW.r/hypot(w[0]-PSW.x, w[1]-PSW.z), e = [PSW.x+(w[0]-PSW.x)*k, PSW.z+(w[1]-PSW.z)*k], north = psWall(4513, 4513, 1)[0], g = 11;
  return [...bend(PSW, north, e, 16), ...along('btp', 2.2, s0, turn, 3), beside('gps', g, -1.9), beside('gps', g, 2.4), beside('gps', g-7, 2.4), ...along('btp', 2.2, 31, b, 4).slice(0, -1), ...bend(BW, q, p, 4), ...along('lt', 2.35, a, 104.6, 6).slice(1), [beside('lt', 104.6, 2.35)[0], 4513]];
}
/* The East Area follows the wall of the PS instead of crossing it, and takes in the line from the place where it has left the ring */
function east() {
  const s = meets('east', 2.2, PSW, 0, 40)+3, a = beside('east', s, 2.2), k = PSW.r/hypot(a[0]-PSW.x, a[1]-PSW.z), first = [PSW.x+(a[0]-PSW.x)*k, PSW.z+(a[1]-PSW.z)*k], [n, e, f, w] = [[-1215.2, 4467.6], [-1131.3, 4542.2], [-1159.8, 4575.1], [-1243.7, 4499.7]];
  let t = 0; while (hypot(f[0]+(w[0]-f[0])*t-PSW.x, f[1]+(w[1]-f[1])*t-PSW.z) > PSW.r) t += .001; const last = [f[0]+(w[0]-f[0])*t, f[1]+(w[1]-f[1])*t];
  const l = hypot(n[0]-w[0], n[1]-w[1]), h = [(n[1]-w[1])/l, -(n[0]-w[0])/l], out = ([x, z]) => (x-n[0])*h[0]+(z-n[1])*h[1]; let u = 30; while (abs(out(beside('east', u, 2.2))) > .06 && u < 60) u += .05;      // where the line reaches the end wall of the hall
  return [a, ...along('east', 2.2, s, u, 4).slice(1), n, e, f, ...bend(PSW, last, first, 12)];
}
/** Halls: outline, survey height of the floor, or one for every corner, and how high the walls are drawn. The real walls are higher */
export const ROOMS = {
  /* the hall of the lead ions and the room in front of it, where the lines from Linac4 and to the SPS cross. One floor and no wall between them, because Linac3 stands across the border */
  leir: { line: [...psWall(4513, 4606, 14), [-1391, 4612], [-1402, 4636], [-1437, 4642], [-1457, 4614], [-1457, 4512.4]], H: 2432.44, top: 3 },
  yard: { line: yard(), H: 2432.44, top: 3.6 },
  /* the surveyed ring comes closer to two walls than the map allows, so these two are drawn 4.5 m further out */
  ad: { line: [[-1489.8, 4265.3], [-1454.8, 4326.9], [-1518.2, 4363.0], [-1553.5, 4300.4]], H: 2434.85, top: 3.4 },
  east: { line: east(), H: 2432.43, top: 3.4 },
  /* two corners 3 m further out than on the map, and two more 4 m, so that both target lines part inside and the first magnet of the second one stands clear of the wall */
  isolde: { line: [[-1371, 4341], [-1343.5, 4274], [-1316.5, 4285], [-1331, 4321], [-1323, 4340], [-1329, 4351], [-1351.8, 4364.6], [-1376.1, 4356.5]], H: 2435.7, top: 3.2 },
  /* wider at its far end than on the map, so that the lowest line leaves through the end wall like the others, and 8 m longer where the beam comes in. EHN2 is 3.65 m longer at its entrance, so that its wall stands between two magnets */
  targets: { line: [[-1053, 1701.7], [-979.4, 1617.2], [-958.9, 1635], [-1037.9, 1714.8]], H: 2440.2, top: 3.4 }, ehn1: { line: oblong(-670.5, 1270.6, 330, 55, 41.5), H: 2449.8, top: 4 }, ehn2: { line: oblong(-215.9, 881.5, 118.65, 28, 45), H: 2456, top: 4 },
  awake: { line: oblong(808.3, 3404.6, 115, 6.5, 122.8), H: 2378, top: 3 },
};
const level = (r, i) => Array.isArray(r.H) ? r.H[i] : r.H;
for (const r of Object.values(ROOMS)) { r.points = r.line.map(([x, z], i) => [x, height(x, z, level(r, i)), z]); r.box = [0, 1].flatMap(k => [min(...r.line.map(p => p[k])), max(...r.line.map(p => p[k]))]); r.low = min(...r.line.map((_, i) => level(r, i))); r.turn = r.line.reduce((o, p, k) => { const q = r.line[(k+1)%r.line.length]; return o+p[0]*q[1]-q[0]*p[1]; }, 0) > 0 ? 1 : -1; }
const within = (line, x, z) => { let odd = false; for (let i = 0, j = line.length-1; i < line.length; j = i++) { const [a, b] = line[i], [c, d] = line[j]; if ((b > z) !== (d > z) && x < (c-a)*(z-b)/(d-b)+a) odd = !odd; } return odd; };
const inHall = (r, x, y, z) => x > r.box[0] && x < r.box[1] && z > r.box[2] && z < r.box[3] && y > height(x, z, r.low)-.5 && y < height(x, z, r.low)+9 && within(r.line, x, z);
/** Is this place inside a hall? Returns its name */
export const hallAt = (x, y, z) => Object.keys(ROOMS).find(id => inHall(ROOMS[id], x, y, z));
/** Corner i of a hall and the way to the next one: h along the wall, n outwards */
export function wallOf(id, i) { const r = ROOMS[id], a = r.points[i], b = r.points[(i+1)%r.points.length], l = hypot(b[0]-a[0], b[2]-a[2]), hx = (b[0]-a[0])/l, hz = (b[2]-a[2])/l; return { a, b, l, hx, hz, nx: hz*r.turn, nz: -hx*r.turn, open: !!r.line[i][2] }; }

/* ---------- tunnels ---------- */
/* bore: round lining, box: right wall, left wall and ceiling of a tunnel with flat walls, floor: its height, all measured from the pipe. carries: the lines in it.
   from, to: leaves: the older tunnel that the line comes out of, and to which side. door: the older tunnel through whose side wall it goes. hall: the hall it opens into. Nothing: a wall across */
const round = (r, x = 0, y = .2, floor = -1.25) => ({ bore: { x, y, r }, floor });
const TUNNELS = {
  lt: { course: WAYS.lt, carries: ['lt'], box: [-2.2, 2.25, 1.95], floor: -1.25, from: { door: 'linac4', side: -1 }, to: { hall: 'leir' } },
  gps: { course: WAYS.gps, carries: ['gps'], ...round(1.75, .2), from: { hall: 'yard' }, to: { hall: 'isolde' } },
  di: { course: joined('fta', 'di'), carries: ['fta', 'di'], box: [-2.15, 2.25, 2.1], floor: -1.25, from: { leaves: 'tt10', side: -1 }, to: { hall: 'ad' } },
  ntof: { course: joined('ntof', 'ear1'), carries: ['ntof', 'ear1'], ...round(1.75, .1), from: { leaves: 'tt10', side: 1 } },
  tt20: { course: WAYS.tt20, carries: ['tt20'], ...round(1.8, .1), from: { leaves: 'sps', side: 1 }, to: { hall: 'targets' } },
  h2: { course: WAYS.h2, carries: ['h2', 'h4'], ...round(2.65, -1.18, .5, -1.3), from: { hall: 'targets' }, to: { hall: 'ehn1' } }, h6: { course: WAYS.h6, carries: ['h6'], ...round(1.65, .05), from: { hall: 'targets' }, to: { hall: 'ehn1' } }, m2: { course: WAYS.m2, carries: ['m2'], ...round(1.75, .1), from: { hall: 'targets' }, to: { hall: 'ehn2' } },
  awake: { course: WAYS.awake, carries: ['awake'], ...round(1.6, .1, .1, -1.2), from: { leaves: 'ti8', side: 1 }, to: { hall: 'awake' } },
};
export const lowOf = ({ bore, floor }) => asin((floor-bore.y)/bore.r)/D2R;
/** Outline of the inside of a tunnel from the floor on the left over the ceiling to the floor on the right */
export function archOf(t, more = 0) {
  if (t.box) { const [a, b, top] = t.box; return [[b+more, t.floor], [b+more, top+more], [a-more, top+more], [a-more, t.floor]]; }
  const { x, y, r } = t.bore, low = lowOf(t); return Array.from({ length: 37 }, (_, i) => { const a = (low+(180-2*low)*i/36)*D2R; return [x+(r+more)*cos(a), y+(r+more)*sin(a)]; });
}
const ceiling = m => m.top ?? m.bore.y+m.bore.r, topOf = t => t.box ? t.box[2] : t.bore.y+t.bore.r, sideOf = t => t.box ? [t.box[0], t.box[1]] : [t.bore.x-t.bore.r, t.bore.x+t.bore.r];
/* Cross-section in the plane with normal n through a frame: o is stretched until it lies in it */
const cut = (p, nx, nz) => { const t = -(p.ox*nx+p.oz*nz)/(p.hx*nx+p.hz*nz); return { ...p, ox: p.ox+t*p.hx, oz: p.oz+t*p.hz, up: [0, 1, 0], h3: [p.hx, 0, p.hz] }; };
/* First place from a towards b where a test turns true */
const first = (f, a, b, step = .25) => { const d = b > a ? step : -step; let s = a; while (!f(s) && (b-s)*d > 0) s += d; if (s === a) return a; let lo = s-d, hi = s; for (let i = 0; i < 30; i++) { const m = (lo+hi)/2; if (f(m)) hi = m; else lo = m; } return hi; };

/** Arches in the walls of halls: { hall, wall, s: place along the wall, up: height of the pipe above the corner of the floor, line: outline of the opening from the start of the wall and from the floor } */
export const PORTALS = [];
/** Wider pieces of the older tunnels where a line leaves them: { host, side, from, to, wide, top, hole: outline in the end wall or null } */
export const CHAMBERS = [];
const DOORS = [];                                     // openings in the side walls of older tunnels: [tunnel, side, from, to]
function intoHall(t, id, e, from = 0) {
  const { course, bore } = t, x = bore?.x ?? 0, L = course.L, hull = s => { const p = course.hull(s); return [p.x+p.ox*x, p.y, p.z+p.oz*x]; }, r = ROOMS[id], inside = s => { const [a, b, c] = hull(s); return inHall(r, a, b, c); };
  const s = e ? first(inside, first(q => !inside(q), 0, L), L) : first(q => !inside(q), from, L), [px, , pz] = hull(s); let wall = 0, best = 1e9; r.points.forEach((_, i) => { const w = wallOf(id, i), u = (px-w.a[0])*w.hx+(pz-w.a[2])*w.hz, d = abs((px-w.a[0])*w.nx+(pz-w.a[2])*w.nz); if (u > -.01 && u < w.l+.01 && d < best) { best = d; wall = i; } });
  const w = wallOf(id, wall), p = course.hull(s), on = p.hx*w.nx+p.hz*w.nz, q = cut(p, w.nx, w.nz), c = (p.x-w.a[0])*w.hx+(p.z-w.a[2])*w.hz, side = q.ox*w.hx+q.oz*w.hz, up = p.y-(w.a[1]+(w.b[1]-w.a[1])*c/w.l), line = archOf(t, .012).map(([a, b]) => [c+a*side, up+b]);
  PORTALS.push({ hall: id, wall, s: c, up, line, from: min(...line.map(q => q[0])), to: max(...line.map(q => q[0])), top: max(...line.map(q => q[1])) }); const s1 = s+.28/abs(on)*(e ? -1 : 1), a = course.hull(s1), z = (a.x-w.a[0])*w.nx+(a.z-w.a[2])*w.nz; return { s: s1+(.28-z)/on, plane: [w.nx, w.nz] };
}
function outOf(t, host, e) {
  const m = OLD[host], { course } = t, [right, left] = sideOf(t), near = e > 0 ? -right : left, far = e > 0 ? left : -right, wall = e > 0 ? m.side[1] : -m.side[0], split = wall+m.shell+near+SHELL+.05;
  const out = s => { const p = course.hull(s), q = m.nearest(p.x, p.z, p.y); return { v: ((p.x-q.x)*q.ox+(p.z-q.z)*q.oz)*e, s: q.s, q, p }; }, a = out(first(s => out(s).v > wall-.55, 0, course.L)), s1 = first(s => out(s).v > split, 0, course.L), b = out(s1); let [from, to] = [a.s, b.s]; if (m.grid) { from = floor(from/m.grid)*m.grid; to = ceil(to/m.grid)*m.grid; }
  const f = m.at(to); let s = s1; for (let i = 0; i < 8; i++) { const p = course.hull(s); s -= ((p.x-f.x)*f.hx+(p.z-f.z)*f.hz)/(p.hx*f.hx+p.hz*f.hz); } const p = course.hull(s), q = cut(p, f.hx, f.hz), u = (p.x-f.x)*f.ox+(p.z-f.z)*f.oz, up = p.y-f.y, k = q.ox*f.ox+q.oz*f.oz, hole = archOf(t, .012).map(([x, y]) => [u+x*k, up+y]);
  CHAMBERS.push({ id: t.id, host, side: e, from, to, wide: abs(u)+far+.4, top: max(ceiling(m)+.05, up+topOf(t)+.35), hole }); const n = .1/(p.hx*f.hx+p.hz*f.hz); return { s: s+n, plane: [f.hx, f.hz] };
}
function throughWall(t, host, e) {
  const m = OLD[host], { course } = t, wall = e > 0 ? m.side[1] : -m.side[0], out = s => { const p = course.hull(s), q = m.nearest(p.x, p.z, p.y); return ((p.x-q.x)*q.ox+(p.z-q.z)*q.oz)*e; }, s = first(q => out(q) > wall, 0, course.L), p = course.hull(s), q = m.nearest(p.x, p.z, p.y), c = cut(p, q.ox, q.oz), k = c.ox*q.hx+c.oz*q.hz, ends = sideOf(t).map(u => q.s+u*k).sort((a, b) => a-b);
  DOORS.push([host, e, ...ends]); return { s, plane: [q.ox, q.oz] };
}
for (const [id, t] of Object.entries(TUNNELS)) { t.id = id; const f = t.from, a = f.leaves ? outOf(t, f.leaves, f.side) : f.door ? throughWall(t, f.door, f.side) : intoHall(t, f.hall, 0), b = t.to ? intoHall(t, t.to.hall, 1) : { s: t.course.L }; t.start = a.s; t.end = b.s; t.cuts = [a.plane, b.plane]; }
/* HiRadMat keeps 2.7 m beside TI 2 all the way to its test stands, so both share one wide tunnel */
{ const m = OLD.ti2, w = WAYS.hiradmat, out = s => { const p = w.at(s), q = m.nearest(p.x, p.z, p.y); return { v: (p.x-q.x)*q.ox+(p.z-q.z)*q.oz, s: q.s }; }; CHAMBERS.push({ id: 'hiradmat', host: 'ti2', side: 1, from: out(first(s => out(s).v > .5, 0, w.L)).s, to: out(w.L).s+14, wide: 4.75, top: ceiling(m)+.05, hole: null }); }
/* TT10 runs through the hall of the lead ions first. Its own tunnel begins at the wall of that hall */
export const TT10 = { course: { L: LINES.tt10.L, hull: s => LINES.tt10.at(s) }, ...BORES.tt10 };
{ const a = intoHall(TT10, 'leir', 0, 40); TT10.start = a.s; TT10.cuts = [a.plane]; }
export { TUNNELS };
/** Frame of the first (0) or last (1) cross-section of a tunnel */
export function endOf(t, e) { const p = t.course.hull(e ? t.end : t.start); return t.cuts[e] ? cut(p, ...t.cuts[e]) : p; }
/** The tunnel that holds a line at s, or null where it runs in a hall or in an older tunnel */
export function tunnelOf(id, s) { for (const t of Object.values(TUNNELS)) { const k = t.carries.indexOf(id); if (k < 0) continue; const p = WAYS[id].at(s), q = t.course.nearest(p.x, p.z, p.y); if (q.d < 4 && q.s > t.start && q.s < t.end) return t; } return null; }

/* ---------- walls of blocks inside the halls ---------- */
/** [right wall, left wall, floor, top] in metres from the pipe */
export const BLOCKS = { ad: [-2, 2.2, -1.3, 1.1], t9: [-1.5, 1.5, -2.4, .5], t10: [-1.5, 1.5, -2.4, .5] };
/** Height of the floor under a line, measured from its pipe */
export function floorOf(id, p) { const h = hallAt(p.x, p.y, p.z); if (h && !Array.isArray(ROOMS[h].H)) return height(p.x, p.z, ROOMS[h].H)-p.y; for (const c of CHAMBERS) if (c.id === id || c.id === 'hiradmat' && id === 'tnc') { const m = OLD[c.host], q = m.nearest(p.x, p.z, p.y); if (q.s > c.from && q.s < c.to) return q.y+m.floor-p.y; } const t = tunnelOf(id, p.s); return !t ? -1.26 : t.carries[0] === id || id === 'ear1' || id === 'di' ? t.floor : t.course.hull(t.course.nearest(p.x, p.z, p.y).s).y+t.floor-p.y; }

/* ---------- openings ---------- */
/* Runs of samples for which a test is true, with ends found to a centimetre */
function runs(L, step, test) {
  const n = ceil(L/step), out = [], edge = (a, b) => { const v = test(a); for (let i = 0; i < 6; i++) { const m = (a+b)/2; if (test(m) === v) a = m; else b = m; } return (a+b)/2; }; let from = null, last = test(0); if (last) from = 0;
  for (let i = 1; i <= n; i++) { const s = min(L, i*L/n), on = test(s); if (on !== last) { const e = edge((i-1)*L/n, s); if (on) from = e; else { out.push([from, e]); from = null; } last = on; } } if (from !== null) out.push([from, L]); return out;
}
/* Halls whose whole edge is open towards an older tunnel, and halls that open only where a line crosses the wall. Between those lines the wall stays */
const WHOLE = { ps: ['leir'], linac4: ['leir'] }, CROSSED = { ps: [['yard', 'lt'], ['yard', 'btp'], ['east', 'east']], booster: [['yard', 'lt'], ['yard', 'btp']] };
const doors = {};
/** Where the wall of an older tunnel is missing: [[from, to], ...] */
export function doorsOf(host, side) {
  if (!OLD[host]) return []; const key = host+side; if (doors[key]) return doors[key]; const m = OLD[host], u = side > 0 ? m.side[1]+m.shell+.12 : m.side[0]-m.shell-.12, round = !m.nearest;
  const open = s => { const p = m.at(s), x = p.x+p.ox*u, z = p.z+p.oz*u; return !!WHOLE[host]?.some(id => inHall(ROOMS[id], x, p.y+.2, z)) || round && side > 0 && !!CROSSED[host]?.some(([hall, id]) => WAYS[id].nearest(x, z).d < 2.6 && within(ROOMS[hall].line, x, z)); };
  const list = [...WHOLE[host] || CROSSED[host] ? runs(m.L, .4, open) : [], ...CHAMBERS.filter(c => c.host === host && c.side === side).map(c => [c.from, c.to]), ...DOORS.filter(d => d[0] === host && d[1] === side).map(d => d.slice(2))].sort((a, b) => a[0]-b[0]);
  return doors[key] = list.reduce((o, [a, b]) => { if (o.length && a < o.at(-1)[1]+.6) o.at(-1)[1] = max(o.at(-1)[1], b); else o.push([a, b]); return o; }, []);
}
/** Where the walls of blocks beside a line are missing, because another line crosses them. side: -1 right, 1 left */
export function gaps(id, side) {
  const key = `${id}/${side}`; if (doors[key]) return doors[key]; const b = BLOCKS[id], u = side > 0 ? b[1]+BLOCK/2 : b[0]-BLOCK/2, w = WAYS[id], others = [...Object.keys(BLOCKS).filter(o => o !== id), ...id === 'ad' ? ['di', 'lne0', 'lni'] : ['east']], free = o => BLOCKS[o] ? BLOCKS[o][1]+.1 : 1.3, last = WAYS.t10.at(WAYS.t10.L);
  return doors[key] = runs(w.L, .4, s => { const p = w.at(s), x = p.x+p.ox*u, z = p.z+p.oz*u, on = (x-last.x)*last.hx+(z-last.z)*last.hz; if (id === 't9' && on > -.1 && on < 15.5 && abs((x-last.x)*last.ox+(z-last.z)*last.oz) < 2.4) return true; /* the detectors at the end of T10 stand here */ return others.some(o => { const q = WAYS[o]; if (x < q.box[0]-3 || x > q.box[1]+3 || z < q.box[2]-3 || z > q.box[3]+3) return false; const n = q.nearest(x, z); return n.d < free(o) && (n.s > .01 && n.s < q.L-.01 || !BLOCKS[o]); }); });
}
/** Pieces of the wall of a hall between corner i and the next one that stand: [[from, to], ...] in metres. Arches stand in pieces of their own */
export function piecesOf(id, i) {
  const { a, b, l: L, nx, nz, open } = wallOf(id, i); if (open) return []; const r = ROOMS[id], near = ([p, q, u, v]) => p < r.box[1] && q > r.box[0] && u < r.box[3] && v > r.box[2], halls = Object.keys(ROOMS).filter(h => h !== id && near(ROOMS[h].box)), olds = Object.keys(OLD).filter(h => near(OLD[h].box));
  const gone = [1, -1].flatMap(e => runs(L, .4, s => { const t = s/L, x = a[0]+(b[0]-a[0])*t+nx*e*.2, y = a[1]+(b[1]-a[1])*t+1.3, z = a[2]+(b[2]-a[2])*t+nz*e*.2; return halls.some(h => inHall(ROOMS[h], x, y, z)) || olds.some(h => inOld(h, x, y, z)); })), arches = PORTALS.filter(p => p.hall === id && p.wall === i).map(p => [max(0, p.from-.5), min(L, p.to+.5)]);
  const out = []; let s = 0; for (const [p, q] of [...gone, ...arches].sort((p, q) => p[0]-q[0])) { if (p > s+.05) out.push([s, p]); s = max(s, q); } if (s < L-.05) out.push([s, L]); return out;
}
export { OLD };
