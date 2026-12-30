import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { C, POINT, LHCB, at } from '../../js/ring.js';
import { GEAR, middle } from '../../js/layout.js';
import { PS, SPS } from '../../js/survey.js';
import { LINES, beside, beamPipe } from '../../js/transfers/geometry.js';
import { JUNCTIONS, BORES, SHELL, CAP, DETAIL, junction, chambers, opened, gone, withEnds, opening, endWall, ringShape, floorAt, placed, course } from '../../js/transfers/junctions.js';
import { LINE_VIEWS } from '../../js/transfers/views.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a-b) <= tol, `${what}: ${a} is not ${b}`), dot = (a, b) => a.reduce((o, v, i) => o+v*b[i], 0);
const inside = ([x, y], poly) => { let on = false; for (let i = 0, j = poly.length-1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > y !== d > y && x < (c-a)*(y-b)/(d-b)+a) on = !on; } return on; };
const round = (x, y, r = .035) => [[x, y], ...Array.from({ length: 16 }, (_, i) => [x+r*Math.cos(i*Math.PI/8), y+r*Math.sin(i*Math.PI/8)])];
test('six junctions, each with its source and direction', () => {
  assert.deepEqual(JUNCTIONS.map(j => j.id), ['tt10.start', 'tt10.end', 'ti2.start', 'ti2.end', 'ti8.start', 'ti8.end']); assert.deepEqual(JUNCTIONS.map(j => j.hostId), ['ps', 'sps', 'sps', 'lhc', 'sps', 'lhc']);
  for (const j of JUNCTIONS) { assert.ok(j.sourceRef && j.sourceKind && j.offsetM.every(Number.isFinite)); assert.ok(j.stationM >= 0 && j.stationM < C); }
  assert.deepEqual([junction('ti2.end').beamId, junction('ti2.end').direction, junction('ti8.end').beamId, junction('ti8.end').direction], [1, 1, 2, -1]);
});
test('at every junction the line lies on the pipe of the ring: 1 mm and 1 mrad', () => { for (const j of JUNCTIONS) {
  const p = LINES[j.lineId].point(j.end ? LINES[j.lineId].L : 0); let q; if (j.hostId === 'lhc') q = beamPipe(j.stationM, j.beamId); else { const r = (j.hostId === 'ps' ? PS : SPS).at(j.stationM), c = Math.cos(r.pitch); q = { ...r, tx: r.hx*c, ty: -Math.sin(r.pitch), tz: r.hz*c }; }
  assert.ok(Math.hypot(p.x-q.x, p.y-q.y, p.z-q.z) < .001, j.id); assert.ok(Math.acos(Math.min(1, dot([p.tx, p.ty, p.tz], [q.tx, q.ty, q.tz]))) < .001, `${j.id} direction`);
} });
test('beam 1 enters its own pipe at Point 2, beam 2 at Point 8, and Point 8 is shifted only once', () => {
  assert.equal(middle(8), LHCB); near(LHCB, POINT(8)-11.25, 1e-9, 'Point 8'); for (const [id, sign] of [['ti2.end', 1], ['ti8.end', -1]]) { const j = junction(id), l = LINES[j.lineId], r = at(j.stationM), p = l.at(l.L); assert.ok(sign*(p.hx*r.hx+p.hz*r.hz) > .999, id); near(Math.abs(beside(l, 1, l.L).out), .097, .002, id); near(Math.abs(j.stationM-middle(j.lineId === 'ti2' ? 2 : 8)), 145, 15, `${id} distance from the point`); }
});
test('the led-over parts are short and move the line by less than 30 cm', () => { for (const j of JUNCTIONS) { const l = LINES[j.lineId]; let far = 0; for (let d = 0; d <= j.blendM; d += .5) { const s = j.end ? l.L-d : d, p = l.at(s), q = l.raw(s); far = Math.max(far, Math.hypot(p.x-q.x, p.y-q.y, p.z-q.z)); } assert.ok(far < .3, `${j.id}: ${far}`); assert.ok(j.blendM <= 120); } });
test('the pipe and its outline pass every end wall through the opening', () => { for (const j of JUNCTIONS) {
  const hole = opening(j), wall = endWall(j); for (const q of round(j.out, j.up)) { assert.ok(inside(q, hole), `${j.id}: pipe meets the wall`); assert.ok(inside(q, wall), `${j.id}: the wall is somewhere else`); }
  for (const q of hole) assert.ok(inside(q, wall), `${j.id}: the opening reaches beyond the wall at ${q}`); assert.ok(inside([j.out+BORES[j.lineId].bore.r+1, j.up], wall) || inside([j.out-BORES[j.lineId].bore.r-1, j.up], wall) || j.chamber.wide-j.out < 3, j.id);
  const m = hole.reduce((o, q) => [Math.min(o[0], q[0]), Math.max(o[1], q[0])], [9, -9]); assert.ok(inside([(m[0]+m[1])/2, ringShape(j.hostId).top+.1], wall) && !inside([(m[0]+m[1])/2, ringShape(j.hostId).top+.1], hole), `${j.id}: there is wall above the opening`);
} });
test('inside the chamber the pipe stays clear of floor, ceiling and outer wall', () => { for (const j of JUNCTIONS) {
  const l = LINES[j.lineId], R = ringShape(j.hostId); for (let s = Math.min(j.shows, j.mouth); s <= Math.max(j.shows, j.mouth); s += .5) { const b = beside(l, j.end, s), c = chambers(j.hostId).some(({ chamber: k }) => b.s >= k.from-.05 && b.s <= k.to+.05); for (const [x, y] of round(b.out, b.up)) { assert.ok(y > R.floor && y < R.top && x < j.chamber.wide, `${j.id} at ${s}`); if (R.bore && Math.hypot(x-R.bore.x, y-R.bore.y) > R.bore.r-.01) assert.ok(c, `${j.id}: outside the ring tunnel without a chamber at ${s}`); if (!R.bore && x > 2.49) assert.ok(c, `${j.id} at ${s}`); } }
} });
test('between the chambers the pipe stays inside the tunnel of the line', () => { for (const id in LINES) {
  const [a, b] = ['start', 'end'].map(e => junction(`${id}.${e}`)), { bore, floor } = BORES[id]; for (let s = a.mouth; s <= b.mouth; s += 1) { const lift = floorAt(id, s)-floor; assert.ok(Math.hypot(bore.x, bore.y+lift)+.035 < bore.r && floorAt(id, s) < -.5, `${id} at ${s}`); }
} });
test('walls are open in the chambers only, and floors never', () => { for (const j of JUNCTIONS) {
  const { from, to } = j.chamber; assert.ok(opened(j.hostId, (from+to)/2)); for (const s of [from, to, from-1, to+1]) assert.ok(!opened(j.hostId, s) || gone(j.hostId, s, 1), `${j.id} ${s}`); const l = withEnds(j.hostId, [from-10, from-3, to+4, to+10]); assert.ok(l.includes(from) && l.includes(to)); assert.ok(to-from < 100);
} });
test('the wall of the ring and the opening keep solid material between them', () => { for (const j of JUNCTIONS) { const R = ringShape(j.hostId), x = Math.min(...opening(j).map(q => q[0])); assert.ok(x > (R.bore ? R.bore.x+R.bore.r : 2.5)+SHELL-.01, `${j.id}: ${x}`); } assert.ok(CAP > .1); });
test('sizes of the ring tunnels agree with the walls that are drawn', () => {
  const text = f => readFileSync(new URL(`../../js/${f}`, import.meta.url), 'utf8'), chain = text('chain.js'), surface = text('surface.js'), b = o => `bore: { x: ${String(o.x).replace('0.', '.')}, y: ${String(o.y).replace('0.', '.')}, r: ${o.r} }`;
  assert.ok(chain.includes(`sps: { floor: ${ringShape('sps').floor}, ${b(ringShape('sps').bore)}`)); assert.ok(chain.includes(`ps: { floor: ${ringShape('ps').floor}, `) && chain.includes('box: [-3.3, 2.5, 3.04]')); assert.ok(surface.includes(`BORE = { x: -.354, y: .06, r: 1.9 }`)); assert.deepEqual(ringShape('lhc').bore, { x: -.354, y: .06, r: 1.9 });
});
test('5 septa and 4 kickers at each entrance of the LHC, none of them drawn a second time by the line', () => {
  for (const k of [2, 8]) { assert.equal(GEAR.filter(g => g.k === k && g.kind === 'septumI').length, 5); assert.equal(GEAR.filter(g => g.k === k && g.kind === 'kickerI').length, 4); } assert.equal(SPS.kickers.length, 22); assert.equal(SPS.septa.length, 21); assert.equal(PS.kickers.length, 13);
  for (const id in LINES) { const { shown, left } = placed(id); assert.equal(shown.length+left.length, LINES[id].equipment.length); assert.equal(new Set(LINES[id].equipment.map(e => e.id)).size, LINES[id].equipment.length); assert.ok(!shown.some(e => /^(MSI|MKI)/.test(e.name)), id); }
});
test('the drawn septa stand where the survey of the lines has them', () => { for (const [id, k] of [['ti2', 2], ['ti8', 8]]) { const mine = LINES[id].equipment.filter(e => /^MSI/.test(e.name)).map(e => beside(LINES[id], 1, e.s).s).sort((a, b) => a-b), ring = GEAR.filter(g => g.k === k && g.kind === 'septumI').map(g => g.s).sort((a, b) => a-b); mine.forEach((s, i) => near(s, ring[i], 1.5, `${id} septum ${i}`)); } });
test('magnets of a line never overlap', () => { for (const id in LINES) { const e = placed(id).shown; e.slice(1).forEach((b, i) => { const a = e[i]; assert.ok(b.s-b.long/2 > a.s+a.long/2-.05, `${a.id} ${a.name} and ${b.id} ${b.name}: ${(b.s-b.long/2-a.s-a.long/2).toFixed(3)}`); }); } });
test('three views on every line', () => { for (const id in LINES) { assert.ok(DETAIL[id]); assert.equal(course(id), LINES[id].points); for (const s of ['start', 'middle', 'end']) assert.ok(LINE_VIEWS[`${id}.${s}`]); } });
