import test from 'node:test';
import assert from 'node:assert/strict';
import { MASS, RINGS, fromKinetic, fromTotal, ringReadings } from '../../js/physics/kinematics.js';
import { sampleChain } from '../../js/physics/chain.js';
import { sampleFill } from '../../js/physics/fill.js';

const near = (a, b, tol, what) => assert.ok(Math.abs(a-b) <= tol, `${what}: ${a} is not ${b}`);
/* Reference values worked out apart from this code: T, E (GeV), p (GeV/c), speed, turns per second, field (T) */
const TABLE = [
  ['Booster', () => sampleChain(1, .9), [2, 2.9382720813, 2.7844368057, .94764430546, 1808610.998502, 1.127306886]],
  ['PS t=.51', () => sampleChain(2, .51), [5.0317563657, 5.9700284470, 5.8958362562, .98757255656, 471204.976752, .280627752]],
  ['PS t=.55', () => sampleChain(2, .55), [9.6444531250, 10.5827252063, 10.5410492027, .99606188361, 475255.527900, .501728816]],
  ['SPS t=.99', () => sampleChain(3, .99), [449.0617279187, 450, 449.9990218273, .99999782628, 43375.771035, 2.024868698]],
  ['LHC, chain', () => sampleChain(4, .55), [449.0617279187, 450, 449.9990218273, .99999782628, 11245.475151, .535323064]],
  ['LHC, injection', () => sampleFill(0, .5), [449.0617279187, 450, 449.9990218273, .99999782628, 11245.475151, .535323064]],
  ['LHC, collisions', () => sampleFill(2, .5), [6799.0617279187, 6800, 6799.9999352681, .99999999048, 11245.499489, 8.089343810]],
];
for (const [name, get, [T, E, p, beta, turns, B]] of TABLE) test(`reference values: ${name}`, () => {
  const o = get(); near(o.kineticGeV, T, 1e-8, 'T'); near(o.totalGeV, E, 1e-8, 'E'); near(o.momentumGeVc, p, 1e-8, 'p'); near(o.beta, beta, 1e-10, 'beta'); near(o.turnsHz, turns, 1e-3, 'turns'); near(o.fieldT, B, 1e-7, 'B'); near(o.totalGeV-o.kineticGeV, MASS, 1e-8, 'E-T');
});
test('agrees with the design report, table A-1', () => { const o = sampleFill(0, 0); near(o.turnsHz, 11245.5, 1, 'turns'); near(o.fieldT, .535, .001, 'B'); });
test('a proton at rest', () => { const o = fromKinetic(0); assert.equal(o.totalGeV, MASS); assert.equal(o.momentumGeVc, 0); assert.equal(o.beta, 0); });
test('impossible input is refused', () => {
  for (const T of [-1, NaN, Infinity]) assert.throws(() => fromKinetic(T), RangeError); for (const E of [.9, NaN, Infinity]) assert.throws(() => fromTotal(E), RangeError);
  for (const bad of [0, -1, NaN]) { assert.throws(() => ringReadings(fromKinetic(1), { circumferenceM: bad, bendingRadiusM: 1 }), RangeError); assert.throws(() => ringReadings(fromKinetic(1), { circumferenceM: 1, bendingRadiusM: bad }), RangeError); }
});
test('a transfer line has no turns and no ring field', () => assert.deepEqual(ringReadings(fromKinetic(2), null), { turnsHz: null, fieldT: null }));
test('the table notices a wrong bending radius', () => { const wrong = ringReadings(fromTotal(450), { ...RINGS.lhc, bendingRadiusM: RINGS.sps.bendingRadiusM }); assert.ok(Math.abs(wrong.fieldT-.535323064) > 1e-7); });
test('ramp: 450, 3,625 and 6,800 GeV, and the field follows the momentum', () => {
  let last = 0; [0, .5, 1].forEach((t, i) => { const o = sampleFill(1, t); near(o.totalGeV, [450, 3625, 6800][i], 1e-8, 'E'); near(o.momentumGeVc/(.299792458*o.fieldT), 2803.98, 1e-5, 'radius'); assert.ok(o.beta > last); last = o.beta; });
});
