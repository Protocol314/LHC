import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleFill, slotsAt, toExit, PROFILE, EVENTS } from '../../js/physics/fill.js';
import { SLOTS, FACTORS, COLS, ROWS, occupancy, groups, atlas, count, wrap } from '../../js/physics/slots.js';
import { C, POINT } from '../../js/ring.js';

const beams = (i, t) => sampleFill(i, t).bunchesByBeam;
test('the example fill: 17 trains of 144 and one of 12, each bunch in a slot of its own', () => {
  const all = PROFILE.trains.flat(); assert.equal(all.length, 2460); assert.equal(new Set(all).size, 2460); assert.equal(count(occupancy(all)), 2460); assert.deepEqual(PROFILE.trains.map(t => t.length), [...Array(17).fill(144), 12]);
  for (const s of sampleFill(2, 0).slotsByBeam) { assert.equal(s.length, SLOTS); assert.ok(s.every(v => v === 0 || v === 1)); }
});
test('slot numbers: outside the ring and twice the same are refused, neighbours run on around the ring', () => { assert.throws(() => occupancy([SLOTS]), RangeError); assert.throws(() => occupancy([-1]), RangeError); assert.throws(() => occupancy([4, 4]), RangeError); assert.equal(wrap(-1), SLOTS-1); assert.equal(wrap(SLOTS), 0); });
test('injection takes turns between the beams', () => {
  assert.deepEqual([0, .03, .06, 34/37, 35/37, 1].map(t => beams(0, t)), [[0, 0], [144, 0], [144, 144], [2448, 2448], [2460, 2448], [2460, 2460]]);
  for (let k = 1; k <= EVENTS; k++) { const t = k/(EVENTS+1), [a, b, c] = [t-1e-9, t, t+1e-9].map(q => beams(0, q)), n = k <= 34 ? 144 : 12; assert.deepEqual(b, c); assert.deepEqual([b[0]-a[0], b[1]-a[1]], k%2 ? [n, 0] : [0, n], `injection ${k}`); }
});
test('ramp and collisions keep all bunches', () => { for (const i of [1, 2]) for (let j = 0; j <= 50; j++) assert.deepEqual(beams(i, j/50), [2460, 2460]); });
test('way to the exit, for both directions', () => {
  const x = POINT(6), near = (a, b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} is not ${b}`); near(toExit(x+1, -1), 1); near(toExit(x-1, -1), C-1); near(toExit(x-1, 1), 1); near(toExit(x+1, 1), C-1);
});
test('dump: starts full, never gains a bunch, ends empty', () => {
  assert.deepEqual(beams(3, 0), [2460, 2460]); let last = [2460, 2460];
  for (let j = 0; j <= 1000; j++) { const n = beams(3, j/1000); assert.ok(n[0] <= last[0] && n[1] <= last[1], `at ${j}`); last = n; } assert.deepEqual(last, [0, 0]); for (let j = 0; j <= 20; j++) assert.deepEqual(beams(4, j/20), [0, 0]);
});
test('an empty ring shows settings, not a beam', () => {
  assert.equal(sampleFill(0, 0).quantityContext, 'setpoint'); assert.equal(sampleFill(0, .03).quantityContext, 'beam');
  let field = 9; for (let j = 0; j <= 20; j++) { const o = sampleFill(4, j/20); for (const k of ['kineticGeV', 'totalGeV', 'momentumGeVc', 'beta', 'turnsHz']) assert.equal(o[k], null, k); assert.ok(o.fieldT <= field); field = o.fieldT; } assert.ok(Math.abs(field-.535323064) < 1e-7);
});
test('groups of slots: the sums agree, and an empty group stays dark', () => {
  for (const [i, t] of [[0, 0], [0, .5], [2, 0], [3, .4]]) for (const s of slotsAt(i, t).slots) { const picture = atlas(s); FACTORS.forEach((f, l) => { const g = groups(s, f); assert.equal(g.reduce((a, b) => a+b, 0), count(s)); g.forEach((n, k) => assert.equal(picture[l*COLS*ROWS+k] > 0, n > 0)); }); }
});
test('a sample is a copy', () => { const o = sampleFill(2, .5), sum = count(sampleFill(2, .5).slotsByBeam[0]); o.slotsByBeam[0].fill(0); o.bunchesByBeam[0] = 7; assert.equal(count(sampleFill(2, .5).slotsByBeam[0]), sum); assert.deepEqual(beams(2, .5), [2460, 2460]); });
test('input outside the range is refused', () => { for (const i of [-1, 5, 1.5]) assert.throws(() => sampleFill(i, 0), RangeError); for (const t of [NaN, -.01, 1.01]) assert.throws(() => sampleFill(0, t), RangeError); });
