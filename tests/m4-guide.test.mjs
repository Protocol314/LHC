// M4-Q04, Q07 to Q09: the guided tour and the table of the five steps, as numbers
import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDE, progress } from '../js/guide.js';
import { tableOf } from '../js/table.js';
import { PLACES } from '../js/text.js';
import { sampleChain } from '../js/physics/chain.js';
import { sampleFill } from '../js/physics/fill.js';
import { splitting } from '../js/injectors/stops.js';

const at = m => { const s = m.seek(); return s.mode === 'chain' ? sampleChain(s.stageIndex, s.t, s.shot) : sampleFill(s.stageIndex, s.t); }, step = id => GUIDE.find(s => s.id === id), near = (a, b, tol) => assert.ok(Math.abs(a-b) <= tol, `${a} is not ${b}`);

test('six steps, each at a known place and a valid moment', () => {
  assert.equal(GUIDE.length, 6); const keys = new Set([...PLACES.map(p => p[0]), 'above']);
  for (const s of GUIDE) for (const m of s.moments) { assert.ok(keys.has(m.key), m.key); const o = at(m); assert.ok(o.t >= 0 && o.t <= 1); assert.deepEqual(at(m), o); }
});
test('Linac4 to Booster: ions first, protons after the foil', () => { const [a, b, c] = step('source').moments.map(at); assert.equal(a.species, 'H-'); assert.equal(a.segmentId, 'linac4'); assert.equal(b.segmentId, 'lt'); assert.equal(b.species, 'H-'); assert.equal(a.bunches, null); assert.equal(c.species, 'p'); near(c.kineticGeV, 2, .001); });
test('PS splits, SPS gathers', () => {
  const o = step('bunches').moments.map(at); assert.deepEqual(o.map(s => s.bunches), [3, 9, 18, 36, 36, 72, 108, 144]); assert.deepEqual(o.map(s => s.segmentId), ['ps', 'ps', 'ps', 'ps', 'sps', 'sps', 'sps', 'sps']); for (const s of o) assert.ok(!splitting(s));
});
test('no turns on the line, 450 GeV before and after it, fewer turns in the LHC', () => { const [a, b, c] = step('transfer').moments.map(at); assert.equal(b.turnsHz, null); assert.equal(b.fieldT, null); near(a.totalGeV, 450, .001); near(c.totalGeV, 450, 1e-6); near(a.turnsHz, 43373, 60); near(c.turnsHz, 11245, 1); assert.equal(c.enteredLhc, 144); });
test('ramp: the field grows with the momentum, the speed hardly', () => { const [a, b] = step('ramp').moments.map(at); near(a.totalGeV, 450, 1e-9); near(b.totalGeV, 6800, 1e-9); near(b.fieldT/a.fieldT, b.momentumGeVc/a.momentumGeVc, 1e-9); assert.ok(b.beta/a.beta < 1.00001); });
test('forward, back and again: one command, one move', () => {
  const seen = [], p = progress((s, m) => seen.push([s.id, s.moments.indexOf(m)].join())); p.start(); for (let i = 0; i < 7; i++) p.next(); assert.deepEqual(seen, GUIDE.map(s => `${s.id},0`)); // two more presses at the end do nothing
  seen.length = 0; p.back(); assert.deepEqual(seen, ['ramp,0']); p.go(1); p.again(); p.go(9); assert.deepEqual(seen, ['ramp,0', 'ramp,1', 'ramp,1']); for (let i = 0; i < 9; i++) p.back(); assert.equal(seen.length, 7); p.end(); assert.equal(p.open, false); p.next(); p.again(); p.go(0); assert.equal(seen.length, 7);
});
test('table: T for the injectors, E for the fill, a long pulse is not zero bunches', () => {
  const c = tableOf('chain'), f = tableOf('fill'); assert.deepEqual(c.map(r => r.bunches), [[null, null], [3, 3], [3, 36], [36, 144], [144, 144]]); near(c[0].energy[1], .16, 1e-9); near(c[3].energy[1], 449.0617, .001);
  assert.deepEqual(f[0].bunches, [[0, 0], [2460, 2460]]); assert.deepEqual(f[3].bunches, [[2460, 2460], [0, 0]]); assert.deepEqual(f.map(r => r.energy), [[450, 450], [450, 6800], [6800, 6800], [6800, null], [null, null]]);
});
