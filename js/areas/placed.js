// Which magnets of the lines have room. Lines leave a ring or another line at an angle of a few degrees, so for the first metres two rows of magnets would stand in the same place.
// The ring, or the line that was there first, keeps its magnets, and those of the other line are left out until there is room. No page and no 3D code
import { PS, SPS, BOOSTER } from '../survey.js';
import { LINES } from '../transfers/geometry.js';
import { placed as onTransfer } from '../transfers/junctions.js';
import { TABLE } from './table.js';
import { WAYS, DRAWN } from './courses.js';
import { PORTALS, THICK, wallOf } from './rooms.js';

const { hypot, abs, min, max } = Math;
/** Half the width of the yokes of each line, radius of its pipe, and whether its magnets are those of the SPS and its lines */
const BIG = [.36, .05, 1], LOOK = { lt: [.24, .045], btp: [.36, .06], gps: [.34, .06], hrs: [.34, .06], fta: [.42, .07], di: [.42, .07], ntof: [.42, .07], east: [.42, .07], t9: [.42, .07], t10: [.42, .07], ad: [.46, .09], elena: [.26, .06], lni: [.2, .05], tt20: BIG, h2: BIG, h4: BIG, h6: BIG, m2: [.42, .07, 1], awake: [.3, .045, 1], hiradmat: BIG, tnc: BIG, ear1: [.5, .3] };
export const look = id => LOOK[id] ?? [.11, .04];
/* The rings that a line touches, with the distance from their pipe beyond which a magnet stands clear of theirs, and how far from the start or the end of the line this matters */
const HOSTS = { lt: [[PS, 1.35, 110, 0], [BOOSTER, .95, 40, 0]], btp: [[PS, 1.35, 60, 0], [BOOSTER, .95, 0, 40]], gps: [[PS, 1.35, 0, 30], [BOOSTER, .95, 0, 30]], east: [[PS, 1.35, 0, 60]], tt20: [[SPS, .85, 0, 160]] }, SMALL = { M: .16, C: .22, K: .3 };
const all = id => Object.entries(TABLE[id]?.parts ?? DRAWN[id] ?? {}).flatMap(([kind, sizes]) => sizes.flatMap(([l, ...c]) => c.map(s => ({ kind, l, s }))));
/* The first one keeps its place */
const ORDER = ['ad', 'elena', 'lt', 'btp', 'tt20', 'h2', 'h4', 'h6', 'm2', 'gps', 'hrs', 'fta', 'di', 'ntof', 'ear1', 'east', 't9', 't10', 'lne0', 'lne1', 'lne2', 'lne3', 'lne4', 'lne5', 'lne6', 'lne7', 'lni', 'awake', 'hiradmat', 'tnc'];
const boxes = [], cells = new Map(), key = (x, z) => Math.floor(x/10)*100003+Math.floor(z/10);
const put = b => { boxes.push(b); const k = key(b.x, b.z); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(b); };
const around = (x, z) => [-10, 0, 10].flatMap(i => [-10, 0, 10].flatMap(j => cells.get(key(x+i, z+j)) ?? []));
/* Two boxes seen from above. They are apart if one of the four directions of their sides separates them */
const meet = (a, b, gap = .04) => { if (abs(a.y-b.y) > a.h+b.h+.1) return false; const dx = b.x-a.x, dz = b.z-a.z; return [[a.hx, a.hz], [a.hz, -a.hx], [b.hx, b.hz], [b.hz, -b.hx]].every(([u, v]) => abs(dx*u+dz*v) < [a, b].reduce((o, q) => o+abs(q.hx*u+q.hz*v)*q.l/2+abs(q.hz*u-q.hx*v)*q.w, 0)+gap); };
/* rise: how steeply the line climbs there, from -1 to 1. A magnet that stands on end is short seen from above */
const boxOf = (id, p, l, w) => { const r = abs(p.rise ?? 0); return { id, x: p.x, y: p.y, z: p.z, hx: p.hx, hz: p.hz, l: l*Math.sqrt(max(0, 1-r*r))+2*w*r, w, h: w+l/2*r }; };
/* Is it in the arch between a tunnel and a hall with a lower floor? Its feet would stand in the sill */
const inArch = (x, z, hx, hz, l) => PORTALS.some(p => { if (min(...p.line.map(q => q[1])) < .3) return false; const w = wallOf(p.hall, p.wall), n = (x-w.a[0])*w.nx+(z-w.a[2])*w.nz, u = (x-w.a[0])*w.hx+(z-w.a[2])*w.hz, d = abs(hx*w.nx+hz*w.nz)*l/2; return u > p.from && u < p.to && n+d > .05 && n-d < THICK-.05; });
for (const id of Object.keys(LINES)) for (const e of onTransfer(id).shown) put(boxOf(id, LINES[id].at(e.s), e.long, .4));
const free = (id, p) => (HOSTS[id] ?? []).every(([m, free, last, first]) => { if (p.s > first && p.s < WAYS[id].L-last) return true; const q = m.nearest(p.x, p.z); return abs(p.y-q.y) > 1.2 || hypot(p.x-q.x, p.z-q.z) > free; });
const kept = {}, gone = {};
for (const id of ORDER) {
  const w = WAYS[id], a = look(id)[0]; kept[id] = new Set(); gone[id] = 0; if (!w) continue; const mine = [];
  for (const e of all(id).sort((p, q) => p.s-q.s)) {
    const wide = min(a*1.12, SMALL[e.kind] ?? 9), b = boxOf(id, w.at(e.s), e.l, wide), ends = [-.5, 0, .5].map(t => w.at(max(0, min(w.L, e.s+t*e.l)))); if (e.s-e.l/2 < -.05 || e.s+e.l/2 > w.L+.4 || !ends.every(p => free(id, p)) || inArch(b.x, b.z, b.hx, b.hz, e.l) || around(b.x, b.z).some(q => q.id !== id && meet(b, q))) { gone[id]++; continue; }
    kept[id].add(`${e.kind} ${e.s}`); mine.push(b);
  } mine.forEach(put);
}
/** Is this magnet of a line drawn? */
export const fits = (id, kind, s) => kept[id].has(`${kind} ${s}`);
/** Is there room for a stand or a joint of a line at p? */
/* Where a line still runs in the pipe of another one, that one has the stands */
const own = (id, p) => { const n = ORDER.indexOf(id); return ORDER.every((o, i) => { const w = WAYS[o]; if (i >= n || !w || o === id || p.x < w.box[0]-1 || p.x > w.box[1]+1 || p.z < w.box[2]-1 || p.z > w.box[3]+1) return true; return w.nearest(p.x, p.z, p.y).d > .3; }) && Object.values(LINES).every(w => { const q = w.nearest(p.x, p.z, p.y); return hypot(q.x-p.x, q.y-p.y, q.z-p.z) > .3; }); };
export const roomAt = (id, p) => free(id, p) && own(id, p) && !inArch(p.x, p.z, p.hx, p.hz, .3) && !around(p.x, p.z).some(q => q.id !== id && meet({ ...boxOf(id, p, .1, .06) }, q, .02));
/** Is there room for a magnet, l long and with a yoke 2 w wide, that belongs to none of these lines? */
export const spare = (p, l, w) => !around(p.x, p.z).some(q => meet(boxOf('', p, l, w), q));
/** How many are drawn and how many are left out */
export const tally = id => ({ shown: kept[id].size, left: gone[id] });
export { boxes, meet };
