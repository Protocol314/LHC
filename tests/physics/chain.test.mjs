import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleChain, linac, segmentAt, enteredAt } from '../../js/physics/chain.js';
import { legs } from '../../js/physics/paths.js';
import { TRAIN, SLOT } from '../../js/physics/slots.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a-b) <= tol, `${what}: ${a} is not ${b}`), both = f => [0, 1].forEach(f);
test('input outside the range is refused and changes nothing', () => {
  const before = sampleChain(2, .51, 1);
  for (const i of [-1, 5, 1.5]) assert.throws(() => sampleChain(i, 0), RangeError); for (const t of [NaN, -.01, 1.01]) assert.throws(() => sampleChain(1, t), RangeError); assert.throws(() => sampleChain(1, 0, 2), RangeError);
  sampleChain(4, .9, 0); assert.deepEqual(sampleChain(2, .51, 1), before);
});
test('Linac4: energy never falls at the borders between its parts', () => {
  for (const z of [3, 6, 9.9, 28.8, 54, 76.33]) { const e = [-1e-6, 0, 1e-6].map(d => linac(z+d)); assert.ok(e[0] <= e[1] && e[1] <= e[2], `z = ${z}: ${e}`); }
  near(linac(6), .003, 1e-9, 'after the quadrupole'); near(linac(76.33), .160, 1e-9, 'exit');
});
test('hydrogen ions carry no total energy, momentum or bunch number', () => {
  const o = sampleChain(0, .3); assert.equal(o.species, 'H-'); for (const k of ['totalGeV', 'momentumGeVc', 'bunches', 'turnsHz', 'fieldT']) assert.equal(o[k], null, k); near(sampleChain(0, 1).kineticGeV, sampleChain(1, 0).kineticGeV, 1e-8, 'T at the foil');
});
test('energy and distance never go back, and steps join without a jump', () => both(shot => {
  let T = 0, d = -Infinity;
  for (let i = 0; i < 5; i++) for (let j = 0; j <= 1000; j++) { const o = sampleChain(i, j/1000, shot); assert.ok(o.kineticGeV >= T-1e-8, `T, step ${i}, ${j}`); assert.ok(o.headDistanceM >= d-1e-6, `d, step ${i}, ${j}`); if (!j && i) near(o.kineticGeV, T, 1e-8, 'join'); T = o.kineticGeV; d = o.headDistanceM; }
}));
test('order of machines and lines', () => both(shot => assert.deepEqual([[0, 0], [0, .55], [1, .9], [2, .01], [2, .51], [3, .01], [3, .99]].map(([i, t]) => sampleChain(i, t, shot).segmentId), ['linac4', 'lt', 'booster', 'btp', 'ps', 'tt10', 'sps'])));
test('a border belongs to the part that follows', () => both(shot => { for (const [id, { start }] of Object.entries(legs[shot])) if (start) { assert.equal(segmentAt(start, shot), id); assert.notEqual(segmentAt(start-1e-6, shot), id); } }));
test('on the way down to the LHC there is no ring', () => {
  both(shot => { const o = sampleChain(4, .1, shot); assert.equal(o.segmentId, ['ti2', 'ti8'][shot]); assert.equal(o.arrival, 'before'); assert.equal(o.enteredLhc, 0); near(o.totalGeV, 450, 1e-8, 'E'); assert.equal(o.turnsHz, null); assert.equal(o.fieldT, null); });
  assert.deepEqual([0, 1].map(shot => sampleChain(4, .44, shot).segmentId), ['ti2', 'lhc']);
});
test('halfway through the last step part of the train has arrived', () => both(shot => {
  const o = sampleChain(4, .55, shot); near(o.headDistanceM-legs[shot].lhc.start, [474.345, 660.441][shot], .002, 'way inside'); assert.equal(o.enteredLhc, [57, 75][shot]); assert.equal(o.bunches, 144); assert.equal(o.arrival, 'partial'); assert.equal(sampleChain(4, .99, shot).arrival, 'complete');
}));
test('every bunch is counted once, when it passes the entrance', () => both(shot => {
  const { start } = legs[shot].lhc; near(TRAIN.at(-1), 164*SLOT, 1e-9, 'length of the train');
  TRAIN.forEach((off, n) => assert.deepEqual([-1e-4, 0, 1e-4].map(e => enteredAt(start+off+e, shot)), [n, n+1, n+1], `bunch ${n}`));
}));
test('bunches: 3, 9, 18, 36 in the PS and 36, 72, 108, 144 in the SPS', () => both(shot => {
  const seen = i => [...new Set(Array.from({ length: 1001 }, (_, j) => sampleChain(i, j/1000, shot)).filter(o => o.segmentId === ['', '', 'ps', 'sps'][i]).map(o => o.bunches))]; assert.deepEqual(seen(2), [3, 9, 18, 36]); assert.deepEqual(seen(3), [36, 72, 108, 144]);
}));
