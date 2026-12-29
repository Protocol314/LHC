import test from 'node:test';
import assert from 'node:assert/strict';
import { stops, splitting, stopAt } from '../../js/injectors/stops.js';
import { sampleChain } from '../../js/physics/chain.js';
import TEXT from '../../shared/locales/en/ring.js';

for (const shot of [0, 1]) {
  test(`beam ${shot+1}: bunch numbers grow without a gap`, () => {
    for (const [i, id, want] of [[2, 'ps', [3, 9, 18, 36]], [3, 'sps', [36, 72, 108, 144]]]) { const seen = []; for (let k = 0; k < 1000; k++) { const o = sampleChain(i, k/1000, shot); if (o.segmentId === id && o.bunches !== seen.at(-1)) seen.push(o.bunches); } assert.deepEqual(seen, want, `step ${i}`); }
  });
  test(`beam ${shot+1}: eight stops, all steady and in the right machine`, () => {
    const list = stops(shot), core = list.filter(s => s.core); assert.equal(core.length, 8); assert.deepEqual(core.map(s => s.bunches), [3, 9, 18, 36, 36, 72, 108, 144]);
    for (const s of [...list, ...[...list].reverse()]) { const o = sampleChain(s.stageIndex, s.t, shot); assert.equal(o.segmentId, s.machineId, s.id); assert.equal(o.bunches, s.bunches, s.id); assert.ok(!splitting(o)); for (const v of o.split) assert.ok(v < .001 || v > .999); assert.ok(TEXT[`stop.${s.id}`]); }
    for (let i = 1; i < list.length; i++) assert.ok(list[i].stageIndex > list[i-1].stageIndex || list[i].t > list[i-1].t); assert.ok(sampleChain(3, list[7].t, shot).kineticGeV < 26); assert.ok(sampleChain(3, list[8].t, shot).totalGeV > 449.99);
    list.forEach((s, i) => assert.equal(stopAt(sampleChain(s.stageIndex, s.t, shot), list), i));
  });
}
