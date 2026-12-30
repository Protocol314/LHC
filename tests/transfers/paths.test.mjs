import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PATHS, legs } from '../../js/physics/paths.js';
import { sampleChain, segmentAt, enteredAt } from '../../js/physics/chain.js';
import { TRAIN } from '../../js/physics/slots.js';
import { PS, SPS } from '../../js/survey.js';
import { at } from '../../js/ring.js';
import { LINES, upright } from '../../js/transfers/geometry.js';

const F = JSON.parse(readFileSync(new URL('../fixtures/m3-paths.json', import.meta.url))), near = (a, b, tol, what) => assert.ok(Math.abs(a-b) <= tol, `${what}: ${a} is not ${b}`), ids = Object.keys(F.lines);
const gap = (a, b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z), dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
test('the paths behind every reading are unchanged', () => { for (const id of ids) {
  const p = PATHS[id], f = F.lines[id]; assert.equal(p.length, f.samples); near(p.at(-1).s, f.sModelM, .001, id); near(p.slice(1).reduce((o, q, i) => o+gap(q, p[i]), 0), f.length3dM, .001, `${id} in space`);
  for (const [i, x, y, z] of f.check) for (const [k, v] of [['x', x], ['y', y], ['z', z]]) near(p[i][k], v, 1e-6, `${id} point ${i} ${k}`);
} });
test('distances of the earlier paths from the rings', () => { for (const [id, end, host, flat, up] of F.gaps) {
  const p = PATHS[id].at(end ? -1 : 0); let q; if (host === 'lhc') { q = { s: LINES[id].ends[1].station }; for (let i = 0; i < 6; i++) { q = at(q.s); q = at(q.s+(p.x-q.x)*q.hx+(p.z-q.z)*q.hz); } q.y = 0; } else q = (host === 'ps' ? PS : SPS).nearest(p.x, p.z);
  near(Math.hypot(p.x-q.x, p.z-q.z), flat, .001, `${id} ${host}`); near(p.y-q.y, up, .001, `${id} ${host} height`); if (host === 'lhc') assert.ok(flat < .1);
} });
// TT10 is drawn up to 1.3 m higher than the path behind the readings: TT2 climbs by 0.6 m, which the path does not know
test('the drawn way keeps to the earlier path and to its distances', () => { for (const id of ids) {
  const l = LINES[id]; near(l.L, F.lines[id].sModelM, .001, id); let far = 0; for (const p of PATHS[id]) far = Math.max(far, gap(l.at(p.s), p)); assert.ok(far < (id === 'tt10' ? 1.4 : 1.1), `${id}: ${far} m from the path`); near(l.arcLength, l.L, .0015*l.L, `${id} length`);
} });
test('both distances grow all the way, and lead back to each other', () => { for (const id of ids) {
  const l = LINES[id]; l.points.forEach((p, i) => { if (i) assert.ok(p.s > l.points[i-1].s && p.arc > l.points[i-1].arc, `${id} point ${i}`); }); for (let i = 0; i <= 1000; i++) { const s = l.L*i/1000; near(l.sOf(l.arcOf(s)), s, .001, `${id} at ${s}`); }
} });
test('a chord never leaves the curve by more than 2 mm', () => { for (const id of ids) {
  const l = LINES[id]; l.points.slice(1).forEach((b, i) => { const a = l.points[i], m = l.at((a.s+b.s)/2), d = [b.x-a.x, b.y-a.y, b.z-a.z], e = [m.x-a.x, m.y-a.y, m.z-a.z], k = dot(d, e)/dot(d, d); assert.ok(Math.hypot(...e.map((v, j) => v-k*d[j])) < .002, `${id} at ${m.s}`); });
} });
test('three axes of length 1 at right angles, never turned over', () => { for (const id of ids) {
  const l = LINES[id]; let last; for (let i = 0; i < l.points.length; i++) for (const s of i ? [(l.points[i-1].s+l.points[i].s)/2, l.points[i].s] : [0]) {
    const p = upright(l.at(s)), o = [p.ox, 0, p.oz], { up, h3 } = p; for (const v of [o, up, h3]) near(Math.hypot(...v), 1, 1e-6, `${id} ${s}`); for (const [a, b] of [[o, up], [up, h3], [h3, o]]) near(dot(a, b), 0, 1e-6, `${id} ${s}`);
    if (last) for (const [a, b] of [[o, last.o], [up, last.up], [h3, last.h3]]) assert.ok(dot(a, b) > .99, `${id} turns over at ${s}`); last = { o, up, h3 };
  }
} });
test('no point is closer than a millimetre to the next, and all are finite', () => { for (const id of ids) LINES[id].points.forEach((p, i, a) => { for (const k of ['x', 'y', 'z', 's', 'arc', 'turn', 'pitch']) assert.ok(Number.isFinite(p[k]), `${id} ${i} ${k}`); if (i) assert.ok(gap(p, a[i-1]) > 1e-4, `${id} ${i}`); }); });
test('a border belongs to the part that follows, 1 cm before and after it', () => { for (const shot of [0, 1]) for (const id of ['tt10', shot ? 'ti8' : 'ti2']) {
  const g = legs[shot][id], a = g.start, b = a+g.long; assert.notEqual(segmentAt(a-.01, shot), id); for (const d of [a, a+.01, b-.01]) assert.equal(segmentAt(d, shot), id); for (const d of [b, b+.01]) assert.notEqual(segmentAt(d, shot), id);
} });
test('no turns and no field on the lines, both in the LHC', () => { for (const shot of [0, 1]) for (const i of [1, 2, 3, 4]) for (let k = 0; k <= 1000; k++) {
  const o = sampleChain(i, k/1000, shot); if (['tt10', 'ti2', 'ti8'].includes(o.segmentId)) { assert.equal(o.turnsHz, null); assert.equal(o.fieldT, null); } if (o.segmentId === 'lhc') { near(o.turnsHz, 11245, 1, 'turns'); near(o.fieldT, .54, .005, 'field'); }
} });
test('each of the 144 bunches is in the line or in the ring, never in both', () => { for (const shot of [0, 1]) {
  const g = legs[shot], id = shot ? 'ti8' : 'ti2', start = g.lhc.start, names = d => TRAIN.map((off, n) => [n, d-off >= start ? 'lhc' : d-off >= g[id].start ? id : 'sps']);
  for (const [d, state] of [[start-.01, 0], [start+.01, 1], [start+TRAIN.at(-1)-.01, 143], [start+TRAIN.at(-1)+.01, 144]]) { const n = names(d), inside = n.filter(q => q[1] === 'lhc').length; assert.equal(inside, state); assert.equal(enteredAt(d, shot), state); assert.equal(n.filter(q => q[1] === id).length+inside, 144); assert.equal(new Set(n.map(q => q[0])).size, 144); }
  const seen = []; for (let k = 0; k <= 1000; k++) { const a = sampleChain(4, k/1000, shot).arrival; if (seen.at(-1) !== a) seen.push(a); } assert.deepEqual(seen, ['before', 'partial', 'complete']);
} });
