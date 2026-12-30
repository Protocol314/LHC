// Nothing stands in the way of anything else: node --test tests/areas/room.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { WAYS, ROOMS, PORTALS, THICK, piecesOf, wallOf, hallAt } from '../../js/areas/rooms.js';
import { boxes, meet, fits, tally, spare } from '../../js/areas/placed.js';
import { TABLE } from '../../js/areas/table.js';
import { PS, SPS, BOOSTER, LINAC4 } from '../../js/survey.js';
import { LINES } from '../../js/transfers/geometry.js';
import { face, facing } from '../../js/transfers/junctions.js';

const { hypot, min, max } = Math, at = p => `${p.x.toFixed(0)}, ${p.z.toFixed(0)}`;
/* Place across a wall (n, outward), along it (u) and above its foot (up) */
const seen = (w, x, y, z) => { const u = (x-w.a[0])*w.hx+(z-w.a[2])*w.hz; return { n: (x-w.a[0])*w.nx+(z-w.a[2])*w.nz, u, up: y-(w.a[1]+(w.b[1]-w.a[1])*max(0, min(1, u/w.l))) }; };
const walls = Object.keys(ROOMS).flatMap(id => ROOMS[id].points.map((_, i) => ({ id, i, w: wallOf(id, i), pieces: piecesOf(id, i), top: ROOMS[id].top })).filter(o => !o.w.open && o.pieces.length));

test('no magnet stands in a magnet of another line', () => {
  const cells = new Map(); for (const b of boxes) { const k = Math.floor(b.x/10)*1e5+Math.floor(b.z/10); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(b); }
  for (const b of boxes) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const q of cells.get((Math.floor(b.x/10)+i)*1e5+Math.floor(b.z/10)+j) ?? []) if (q.id < b.id) assert.ok(!meet(q, b, 0), `${q.id} and ${b.id} at ${at(b)}`);
});
test('no magnet stands in the wall of a hall', () => {
  for (const b of boxes) for (const { id, w, pieces, top } of walls) {
    const c = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([p, q]) => seen(w, b.x+b.hx*p*b.l/2+b.hz*q*b.w, b.y, b.z+b.hz*p*b.l/2-b.hx*q*b.w)), n = c.map(q => q.n), u = c.map(q => q.u);
    if (max(...n) < 0 || min(...n) > THICK || c[0].up < -1 || c[0].up > top) continue; assert.ok(!pieces.some(([p, q]) => max(...u) > p && min(...u) < q), `${b.id} in a wall of ${id} at ${at(b)}`);
  }
});
test('every beam pipe goes through walls only where there is an arch or a door', () => {
  const lines = [...Object.entries(WAYS).map(([id, w]) => [id, w.at, w.L]), ...Object.entries(LINES).map(([id, l]) => [id, s => l.at(s), l.L])];
  for (const [id, f, L] of lines) for (const { id: hall, i, w, pieces, top } of walls) {
    const box = [min(w.a[0], w.b[0])-30, max(w.a[0], w.b[0])+30, min(w.a[2], w.b[2])-30, max(w.a[2], w.b[2])+30]; let last = null;
    for (let s = 0; s <= L; s += 1) { const p = f(s); if (p.x < box[0] || p.x > box[1] || p.z < box[2] || p.z > box[3]) { last = null; continue; } const q = seen(w, p.x, p.y, p.z); if (last && (last.n > 0) !== (q.n > 0)) { const t = last.n/(last.n-q.n), u = last.u+(q.u-last.u)*t, up = last.up+(q.up-last.up)*t; if (up > -.4 && up < top) assert.ok(!pieces.some(([a, b]) => u > a && u < b), `${id} through wall ${i} of ${hall} at ${at(p)}`); } last = q; }
  }
  for (const p of PORTALS) assert.ok(p.from > 0 && p.to < wallOf(p.hall, p.wall).l, `an arch of ${p.hall} fits into its wall`);
});
test('a line that begins or ends at another one lies on its pipe there', () => {
  const ring = m => p => { const q = m.nearest(p.x, p.z); return hypot(q.x-p.x, q.y-p.y, q.z-p.z); }, line = w => p => { const q = w.at(w.nearest(p.x, p.z, p.y).s); return hypot(q.x-p.x, q.y-p.y, q.z-p.z); }, rows = { tt20: [ring(SPS)], east: [ring(PS), line(WAYS.t9)], t9: [line(WAYS.east)], t10: [line(WAYS.t9)], btp: [ring(BOOSTER), ring(PS)], lt: [null, ring(BOOSTER)], di: [line(WAYS.fta), line(WAYS.ad)], lni: [line(WAYS.ad), line(WAYS.elena)], gps: [line(WAYS.btp)], hrs: [line(WAYS.gps)], tnc: [line(WAYS.hiradmat)] };
  for (const [id, ends] of Object.entries(rows)) ends.forEach((f, e) => { if (f) assert.ok(f(WAYS[id].at(e ? WAYS[id].L : 0)) < .03, `${id} ${e ? 'end' : 'start'}: ${f(WAYS[id].at(e ? WAYS[id].L : 0)).toFixed(3)} m`); }); assert.ok(hypot(WAYS.lt.at(0).x-LINAC4.at(76.33).x, WAYS.lt.at(0).z-LINAC4.at(76.33).z) < .05);
});
test('only a few magnets are left out, and all of them near another line', () => {
  let left = 0, all = 0; for (const id in TABLE) { const t = tally(id); left += t.left; all += t.left+t.shown; assert.equal(t.left+t.shown, Object.values(TABLE[id].parts).flat().reduce((o, g) => o+g.length-1, 0), id); } assert.ok(left <= 45 && all > 1000, `${left} of ${all}`);
  assert.ok(fits('ad', 'H', TABLE.ad.parts.H[0][1])); const b = boxes.find(q => q.id === 'ad'); assert.ok(!spare({ ...b, rise: 0 }, 1, .2));
});
test('the hall of the lead ions is one room, and its lines have the same floor', () => { for (const [x, z] of [[-1440, 4530], [-1440, 4556], [-1430, 4590]]) assert.equal(hallAt(x, wallOf('leir', 0).a[1]+1, z), 'leir'); });
test('a tunnel is open towards the viewer, and does not flicker near the middle', () => {
  assert.equal(face('test', 5, false), true); assert.equal(face('test', -.5, false), true); assert.equal(face('test', -1, false), false); assert.equal(face('test', .5, false), false); assert.equal(face('test', 9, true), false); delete facing.test;
});
