import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, SHOWN, device, cavityGroups, nearby, crowd, psSide } from '../../js/injectors/catalog.js';
import { PS, SPS } from '../../js/survey.js';

const of = f => CATALOG.filter(d => d.familyId.startsWith(f));
test('numbers of magnets, and every device inside its ring', () => {
  assert.equal(of('ps.main').length, 100); assert.equal(of('sps.bend').length, 744); assert.equal(of('sps.bend.A').length, 360); assert.equal(of('sps.bend.B').length, 384); assert.equal(of('sps.quad').length, 216);
  assert.equal(new Set(CATALOG.map(d => d.id)).size, CATALOG.length); for (const d of CATALOG) assert.ok(d.sM >= 0 && d.sM < { ps: PS, sps: SPS }[d.machineId].L, d.id);
});
test('SPS cavities: six groups with 20 sections', () => { const g = cavityGroups(SPS.cavities); assert.deepEqual(g.map(q => q.length), [3, 3, 4, 3, 3, 4]); assert.deepEqual(g.flat(), SPS.cavities); assert.equal(of('sps.rf').length, 20); assert.equal(of('sps.rf').filter(d => SPS.landau.includes(d.sM)).length, 0); });
test('PS magnets: iron inside for T and U, outside for R and S, and the cut stands on the beam', () => {
  for (const d of of('ps.main')) { assert.equal(psSide(d.variant), 'TU'.includes(d.variant) ? 1 : -1); const p = PS.at(d.sM), q = PS.at(d.sM+PS.L); assert.ok(Math.hypot(p.x-q.x, p.y-q.y, p.z-q.z) < .001, d.id); }
});
test('what stands nearby, also across the start of the ring', () => {
  for (const s of [0, SPS.L-.1, 3300]) for (const list of [SPS.quads, SPS.bends.map(b => b[0]), SPS.cavities]) {
    const slow = list.filter(q => [-1, 0, 1].some(k => Math.abs(q-s+k*SPS.L) < 230)), fast = nearby(list, s, SPS.L, 230); assert.deepEqual(fast, slow); assert.equal(new Set(fast).size, fast.length); assert.ok(fast.length <= crowd(list, SPS.L, 230));
  }
});
test('the devices of the lesson exist', () => { for (const id of Object.values(SHOWN)) assert.ok(device(id), id); assert.equal(device(SHOWN.spsQuad).variant, 'F'); });
