// Every tunnel and hall near the injectors as a room: how far it reaches to each side of its beam pipe. Where one room opens into another, the wall between them is left out.
// Places come from the survey (table.js) and from CERN's site maps. Widths, heights and the floors are estimates. No page and no 3D code
import { PS, BOOSTER, SPS, LINAC4, height } from '../survey.js';
import { LINES, BORES } from '../transfers/geometry.js';
import { TABLE } from './table.js';

const { hypot, atan2, atan, min, max, abs, sin, cos, PI, ceil } = Math;

/* ---------- ways ---------- */
/** A way through nodes [x, height, z]. at(s) gives the same kind of frame as the machines, with o to the left of the beam */
export function courseOf(way) {
  const legs = way.slice(1).map((b, i) => { const a = way[i], l = hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]), h = hypot(b[0]-a[0], b[2]-a[2]); return { a, b, l, hx: (b[0]-a[0])/h, hz: (b[2]-a[2])/h, up: (b[1]-a[1])/h, h }; }); let L = 0;
  legs.forEach((g, i) => { if (g.h > .02) return; const q = legs.slice(0, i).findLast(o => o.h > .02) ?? legs.find(o => o.h > .02); Object.assign(g, { hx: q.hx, hz: q.hz, up: 0 }); });      // straight up: keep the direction from before
  for (const g of legs) { g.s = L; L += g.l; }
  const at = s => {
    const i = max(0, legs.findLastIndex(g => g.s <= s+1e-9)), g = legs[i], t = (s-g.s)/g.l, q = legs[i+1], p = legs[i-1], mate = t > 1-1e-6 ? q : t < 1e-6 ? p : null; let { hx, hz, up } = g;
    if (mate) { hx += mate.hx; hz += mate.hz; up = (up+mate.up)/2; const l = hypot(hx, hz); hx /= l; hz /= l; }        // at a node: the direction between the two legs
    return { s, x: g.a[0]+(g.b[0]-g.a[0])*t, y: g.a[1]+(g.b[1]-g.a[1])*t, z: g.a[2]+(g.b[2]-g.a[2])*t, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: -atan(up), r: 0, line: false };
  };
  const nearest = (x, z, y = null) => { let best = null, d = 1e9; for (const g of legs) { const u = [g.b[0]-g.a[0], g.b[1]-g.a[1], g.b[2]-g.a[2]], v = [x-g.a[0], y === null ? 0 : y-g.a[1], z-g.a[2]], n = u[0]**2+u[2]**2+(y === null ? 0 : u[1]**2), t = min(1, max(0, (u[0]*v[0]+u[2]*v[2]+(y === null ? 0 : u[1]*v[1]))/n)), e = hypot(v[0]-t*u[0], y === null ? 0 : v[1]-t*u[1], v[2]-t*u[2]); if (e < d) { d = e; best = g.s+t*g.l; } } return { s: best, d }; };
  return { way, L, at, nearest, nodes: legs.map(g => g.s).concat(L), box: [0, 2].flatMap(k => [min(...way.map(p => p[k])), max(...way.map(p => p[k]))]) };
}
const ahead = (id, far, turn = 0) => { const w = TABLE[id].way, a = w.at(-2), b = w.at(-1), l = hypot(b[0]-a[0], b[2]-a[2]), hx = (b[0]-a[0])/l, hz = (b[2]-a[2])/l, c = cos(turn), s = sin(turn), x = b[0]+far*(hx*c+hz*s), z = b[2]+far*(hz*c-hx*s); return [x, height(x, z, b[1]-height(b[0], b[2], 0)), z]; };
/* The neutrons of n_TOF fly 185 m to the first experiment, 10° away from the protons that hit the target. The side is an assumption */
const more = { ear1: [TABLE.ntof.way.at(-1), ahead('ntof', 185, 10*PI/180)], tnc: [TABLE.hiradmat.way.at(-1), ahead('hiradmat', 14)] };
TABLE.fta.way.push(TABLE.di.way[0]);                 // the target for the antiprotons stands between these two lines
export const WAYS = Object.fromEntries([...Object.entries(TABLE).map(([id, t]) => [id, t.way]), ...Object.entries(more)].map(([id, way]) => [id, courseOf(way)]));

/* ---------- sections ---------- */
/* [right wall, left wall, floor, ceiling] in metres from the pipe. in: the hall it stands in, whose space does not take its walls away. blocks: walls of concrete blocks. bare: no walls, but other walls leave room for it */
export const SECTION = {
  lt: { box: [-2.2, 2.25, -1.25, 1.95] }, btp: { box: [-2.1, 2.1, -1.26, 2.4] }, gps: { box: [-1.7, 2.3, -1.25, 2.3] }, hrs: { box: [-1.7, 1.7, -1.25, 2.3] },
  fta: { box: [-2.1, 2.3, -1.25, 2.3] }, di: { box: [-2.2, 2.2, -1.25, 2.4] }, ntof: { box: [-2, 2.2, -1.25, 2.3] }, ear1: { box: [-1.7, 1.7, -1.25, 1.9] }, east: { box: [-2.2, 2.2, -1.26, 2.6] },
  tt20: { box: [-1.6, 2.5, -1.2, 2.2] }, h2: { box: [-2.4, 2.4, -1.3, 2.4] }, h4: { box: [-2.4, 2.4, -1.3, 2.4] }, h6: { box: [-2.3, 2.3, -1.3, 2.4] }, m2: { box: [-1.6, 2.3, -1.3, 2.2] },
  awake: { box: [-1.6, 1.9, -1.2, 1.7] }, hiradmat: { box: [-1.6, 2, -1.2, 1.9] }, tnc: { box: [-1.6, 2, -1.2, 1.9] },
  ad: { box: [-2, 2.2, -1.3, 1.1], in: 'ad', blocks: 1 }, t9: { box: [-1.5, 1.5, -2.4, .5], in: 'east', blocks: 1 }, t10: { box: [-1.5, 1.5, -2.4, .5], in: 'east', blocks: 1 }, elena: { box: [-.7, .7, -1.3, 1], bare: 1 },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => [`lne${i}`, { box: [-.5, .5, -1.3, .6], bare: 1 }])),
};

/* ---------- halls ---------- */
const wallOfPs = (from, to, n, r = 102.84) => { const c = PS.wall(0), d = PS.wall(PS.L/2), cx = (c.x+d.x)/2, cz = (c.z+d.z)/2; return Array.from({ length: n+1 }, (_, i) => { const z = from+(to-from)*i/n; return [cx-Math.sqrt(r*r-(z-cz)**2), z]; }); };
const oblong = (x, z, L, W, dir) => { const a = dir*PI/180, u = [sin(a), -cos(a)], v = [cos(a), sin(a)]; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x+u[0]*p*L/2+v[0]*q*W/2, z+u[1]*p*L/2+v[1]*q*W/2]); };
/** Halls: outline [x, z], survey height of the floor, or one for every corner, and how high the walls are drawn. The real walls are higher */
export const ROOMS = {
  leir: { line: [...wallOfPs(4556, 4606, 8), [-1391, 4612], [-1402, 4636], [-1437, 4642], [-1457, 4614], [-1457, 4556]], H: 2432.71, top: 3 },
  fork: { line: [...wallOfPs(4513, 4556, 6), [-1457, 4556], [-1457, 4513]], H: [...Array(7).fill(2432.38), 2432.38, 2431.66], top: 3 },
  /* the surveyed ring comes closer to two walls than the map allows, so these two are drawn 4.5 m further out */
  ad: { line: [[-1489.8, 4265.3], [-1454.8, 4326.9], [-1518.2, 4363.0], [-1553.5, 4300.4]], H: 2434.85, top: 3.4 },
  east: { line: [[-1215.2, 4467.6], [-1131.3, 4542.2], [-1159.8, 4575.1], [-1243.7, 4499.7]], H: 2432.38, top: 3.4 },
  isolde: { line: [[-1371, 4341], [-1343.5, 4274], [-1316.5, 4285], [-1331, 4321], [-1323, 4340], [-1329, 4351], [-1352, 4358], [-1374, 4350]], H: 2435.7, top: 3.2 },
  targets: { line: oblong(-1006, 1663, 104, 20, 41), H: 2440.2, top: 3.4 }, ehn1: { line: oblong(-670.5, 1270.6, 330, 55, 41.5), H: 2449.8, top: 4 }, ehn2: { line: oblong(-214.6, 880.2, 115, 28, 45), H: 2456, top: 4 },
  awake: { line: oblong(808.3, 3404.6, 115, 6.5, 122.8), H: 2378, top: 3 },
};
const level = (r, i) => Array.isArray(r.H) ? r.H[i] : r.H;
for (const r of Object.values(ROOMS)) { r.points = r.line.map(([x, z], i) => [x, height(x, z, level(r, i)), z]); r.box = [0, 1].flatMap(k => [min(...r.line.map(p => p[k])), max(...r.line.map(p => p[k]))]); r.low = min(...r.line.map((_, i) => level(r, i))); }
const within = (line, x, z) => { let odd = false; for (let i = 0, j = line.length-1; i < line.length; j = i++) { const [a, b] = line[i], [c, d] = line[j]; if ((b > z) !== (d > z) && x < (c-a)*(z-b)/(d-b)+a) odd = !odd; } return odd; };
const inHall = (r, x, y, z) => x > r.box[0] && x < r.box[1] && z > r.box[2] && z < r.box[3] && y > height(x, z, r.low)-.5 && y < height(x, z, r.low)+9 && within(r.line, x, z);
const inWay = (id, x, y, z) => { const w = WAYS[id], [right, left, floor, top] = SECTION[id].box, m = 4; if (x < w.box[0]-m || x > w.box[1]+m || z < w.box[2]-m || z > w.box[3]+m) return false; const n = w.nearest(x, z); if (n.d > max(-right, left)) return false; const p = w.at(n.s), u = (x-p.x)*p.ox+(z-p.z)*p.oz, on = (x-p.x)*p.hx+(z-p.z)*p.hz, v = y-p.y; return abs(on) < .3 && u > right && u < left && v > floor-.4 && v < top+.4; };

/* ---------- older tunnels ---------- */
/* side: distance from the pipe to the left and right wall, as in chain.js and junctions.js. up: height at which the wall is tested */
const bored = id => { const { bore } = BORES[id]; return { L: LINES[id].L, at: s => LINES[id].at(s), nearest: (x, z, y) => LINES[id].nearest(x, z, y), side: [bore.x-bore.r, bore.x+bore.r], low: -1.2, top: bore.y+bore.r, shell: .28 }; };
const OLD = {
  ps: { L: PS.L, at: PS.wall, nearest: (x, z) => PS.wall(PS.nearest(x, z).s), side: [-3.3, 2.5], low: -1.26, top: 3.04, shell: .35, wide: [116.45, 129.43, 7.03] }, booster: { L: BOOSTER.L, at: BOOSTER.wall, nearest: (x, z) => BOOSTER.wall(BOOSTER.nearest(x, z).s), side: [-2.9, 2], low: -1.26, top: 2.6, shell: .35 },
  linac4: { L: LINAC4.L+15, at: LINAC4.at, nearest: LINAC4.nearest, side: [-2.2, 2.25], low: -1.25, top: 1.95, shell: .35 }, sps: { L: SPS.L, at: SPS.at, nearest: SPS.nearest, side: [-2.65, 1.49], low: -1.2, top: 1.95, shell: .28 },
  tt10: bored('tt10'), ti2: bored('ti2'), ti8: bored('ti8'),
};
const inOld = (id, x, y, z) => {
  const m = OLD[id], p = m.nearest(x, z, y); let q = p; if (id === 'ps' || id === 'booster') { const c = m.at(0), d = m.at(m.L/2), cx = (c.x+d.x)/2, cz = (c.z+d.z)/2, t = atan2(z-cz, x-cx)-atan2(c.z-cz, c.x-cx); q = m.at((((t/(2*PI))%1)+1)%1*m.L); }
  const u = (x-q.x)*q.ox+(z-q.z)*q.oz, on = (x-q.x)*q.hx+(z-q.z)*q.hz, v = y-q.y, right = m.wide && q.s > m.wide[0] && q.s < m.wide[1] ? m.wide[2] : m.side[1]; return abs(on) < 1 && u > m.side[0] && u < right && v > m.low-.4 && v < m.top+.4;
};

/* ---------- openings ---------- */
for (const m of Object.values(OLD)) { const p = Array.from({ length: 201 }, (_, i) => m.at(i/200*m.L)); m.box = ['x', 'z'].flatMap(k => [min(...p.map(q => q[k])), max(...p.map(q => q[k]))]); }
/* Tests for the rooms near a box, without those in skip. old: also the tunnels of the machines */
function rooms(box, skip, old) {
  const near = ([a, b, c, d]) => a < box[1]+30 && b > box[0]-30 && c < box[3]+30 && d > box[2]-30, some = (list, name, test) => Object.keys(list).filter(id => !skip.includes(name(id)) && near(list[id].box)).map(id => (x, y, z) => test(id, x, y, z));
  return [...some(WAYS, id => id, inWay), ...some(ROOMS, id => `hall.${id}`, (id, x, y, z) => inHall(ROOMS[id], x, y, z)), ...old ? some(OLD, id => id, inOld) : []];
}
const opening = (box, skip = [], old = true) => { const list = rooms(box, skip, old); return (x, y, z) => list.some(f => f(x, y, z)); };
/** Is this place inside a hall? Returns its name */
export const hallAt = (x, y, z) => Object.keys(ROOMS).find(id => inHall(ROOMS[id], x, y, z));
/** Height of the floor under a line, measured from its pipe */
export function floorOf(id, p) { const h = hallAt(p.x, p.y, p.z); return h && !Array.isArray(ROOMS[h].H) ? height(p.x, p.z, ROOMS[h].H)-p.y : SECTION[id].box[2]; }

/* Runs of samples for which a test is true, with ends found to a centimetre */
function runs(L, step, test) {
  const n = ceil(L/step), out = [], edge = (a, b) => { const v = test(a); for (let i = 0; i < 6; i++) { const m = (a+b)/2; if (test(m) === v) a = m; else b = m; } return (a+b)/2; }; let from = null, last = test(0); if (last) from = 0;
  for (let i = 1; i <= n; i++) { const s = min(L, i*L/n), on = test(s); if (on !== last) { const e = edge((i-1)*L/n, s); if (on) from = e; else { out.push([from, e]); from = null; } last = on; } } if (from !== null) out.push([from, L]); return out;
}
const doors = {};
/** Where the wall of an older tunnel is missing: [[from, to], ...] */
export function doorsOf(host, side) {
  if (!OLD[host]) return []; const key = host+side; if (doors[key]) return doors[key]; const m = OLD[host], u = side > 0 ? m.side[1]+m.shell/2 : m.side[0]-m.shell/2, inside = opening(m.box, [], false);
  return doors[key] = runs(m.L, host === 'sps' ? 2 : .5, s => { const p = m.at(s); return inside(p.x+p.ox*u, p.y+.2, p.z+p.oz*u); });
}
/** Metres per pixel below which the lines and halls are built and shown. Further out the map takes their place */
export const NEAR = .65;
export const WALL = .35, BLOCK = .8;
/** Where the walls of a line are missing. side: -1 right, 1 left */
/* The first 7.4 m of the line from Linac4 lie inside the straight end of its tunnel, whose walls are drawn already */
export function gaps(id, side) {
  const key = `${id}/${side}`; if (doors[key]) return doors[key]; const { box, in: hall, blocks } = SECTION[id], t = (blocks ? BLOCK : WALL)/2, u = side > 0 ? box[1]+t : box[0]-t, w = WAYS[id], inside = opening(w.box, [id, ...hall ? [`hall.${hall}`] : []]);
  return doors[key] = runs(w.L, .4, s => { if (id === 'lt' && s < 7.4) return true; const p = w.at(s); return inside(p.x+p.ox*u, p.y, p.z+p.oz*u); });
}
/** Does a line end in open ground, so that it needs a wall across? end: 0 or 1 */
export const closedAt = (id, end) => { const p = WAYS[id].at(end ? WAYS[id].L : 0), d = end ? 1 : -1; return !SECTION[id].bare && !SECTION[id].blocks && !opening(WAYS[id].box, [id])(p.x+p.hx*d, p.y, p.z+p.hz*d); };
/** Pieces of the wall of a hall between corner i and the next one that stand: [[from, to], ...] in metres */
export function piecesOf(id, i) {
  const r = ROOMS[id], a = r.points[i], b = r.points[(i+1)%r.points.length], L = hypot(b[0]-a[0], b[2]-a[2]), k = .2/L, nx = (b[2]-a[2])*k, nz = -(b[0]-a[0])*k, inside = opening(r.box, [`hall.${id}`, ...Object.keys(SECTION).filter(w => SECTION[w].in === id || SECTION[w].bare)]);
  const open = [1, -1].map(e => runs(L, .4, s => { const t = s/L; return inside(a[0]+(b[0]-a[0])*t+nx*e, a[1]+(b[1]-a[1])*t+1.3, a[2]+(b[2]-a[2])*t+nz*e); })).flat().sort((p, q) => p[0]-q[0]), out = []; let s = 0;
  for (const [p, q] of open) { if (p > s+.05) out.push([s, p]); s = max(s, q); } if (s < L-.05) out.push([s, L]); return out;
}
export { OLD };
