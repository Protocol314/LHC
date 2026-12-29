// The twelve real events of the CMS page: the file, the calculation, the check of the file, and the program that made it
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pairMass, pairSums, direction } from '../CMS/js/events/kinematics.js';
import { parseSample } from '../CMS/js/events/store.js';
import { IDS } from '../CMS/js/events/ids.js';
import { decodeScene, encodeScene } from '../shared/js/scene-link.js';

const file = f => readFileSync(new URL(`../CMS/data/dimuons-v1/${f}`, import.meta.url)), bytes = file('events.json'), data = JSON.parse(bytes), manifest = JSON.parse(file('manifest.json')), four = (e, x, y, z) => ({ energyGeV: e, pGeVc: [x, y, z] });
test('masses that are known beforehand', () => {
  const pairs = [[four(5, 3, 4, 0), four(5, -3, -4, 0), 10], [four(5, 3, 4, 0), four(5, 3, -4, 0), 8]], turn = v => four(v.energyGeV, ...v.pGeVc.map(c => -c));
  for (const [a, b, m] of pairs) for (const v of [pairMass(a, b), pairMass(b, a), pairMass(turn(a), turn(b))]) assert.ok(Math.abs(v-m) <= 1e-10);
  assert.throws(() => pairMass(four(1, 2, 0, 0), four(1, 2, 0, 0)), /square of the mass is negative/); for (const v of [NaN, Infinity, undefined, '5']) assert.throws(() => pairMass(four(v, 3, 4, 0), four(5, 0, 0, 0)), RangeError);
  const m = pairMass(four(12.9435, 5.12579, -3.98369, -11.1973), four(11.8636, 4.78984, -6.26222, -8.86434)); assert.ok(Math.abs(m-3.102325079) < 1e-8); assert.ok(Math.abs(m-3.10256) < .005);
});
test('directions have the length 1', () => { for (const e of data.events) for (const m of e.muons) { const u = direction(m.pGeVc); assert.ok(Math.abs(Math.hypot(...u)-1) < 1e-12); u.forEach((c, i) => assert.equal(Math.sign(c), Math.sign(m.pGeVc[i]))); } assert.throws(() => direction([0, 0, 0]), RangeError); });
test('the file is the one of the manifest, with four events of each range', () => {
  assert.equal(createHash('sha256').update(bytes).digest('hex'), manifest.output.sha256); assert.equal(bytes.length, manifest.output.bytes); assert.ok(bytes.length+file('manifest.json').length <= 65536);
  assert.equal(manifest.source.doi, '10.7483/OPENDATA.CMS.CB8H.MFFA'); assert.equal(manifest.source.licence, 'CC0-1.0'); assert.deepEqual([manifest.source.recorded, manifest.source.published, manifest.source.file.name, manifest.counts.rows], ['2010', '2014', 'MuRun2010B.csv', 100000]);
  assert.equal(manifest.counts.usable+manifest.counts.excluded, 100000); assert.equal(Object.values(manifest.excludedRows).join(' ').split(' ').length, manifest.counts.excluded);
  assert.deepEqual(data.events.map(e => e.id), IDS); assert.equal(new Set(IDS).size, 12); assert.equal(parseSample(data, IDS).length, 12); assert.deepEqual(data.events.map(e => { const m = e.massPublishedGeV; return m >= 2 && m < 5 ? 0 : m >= 8 && m < 12 ? 1 : m >= 60 && m <= 110 ? 2 : NaN; }), [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2]);
});
test('the calculated masses agree with the decimal ones and with the published ones', t => {
  const d = data.events.map((e, i) => { const { mass } = pairSums(...e.muons), c = manifest.check[i], M = e.massPublishedGeV; assert.equal(c.id, e.id); assert.ok(Math.abs(mass-c.massFromComponentsGeV) <= 1e-6); assert.ok(Math.abs(mass-M) <= Math.max(.005, .001*M));
    for (const m of e.muons) assert.ok(Math.abs(Math.hypot(m.pGeVc[0], m.pGeVc[1])-m.ptGeVc) <= Math.max(.001, .001*m.ptGeVc)); return [Math.abs(mass-M), e.id]; }).sort((a, b) => a[0]-b[0]); t.diagnostic(`difference from ${d[0]} to ${d.at(-1)}`);
});
test('a damaged file is refused', () => {
  const change = f => { const c = structuredClone(data); f(c.events, c); return c; };
  for (const c of [null, {}, [], change((e, c) => { c.sample = 'x'; }), change(e => { e.pop(); }), change(e => { e.reverse(); }), change(e => { e[1] = e[0]; }), change(e => { e[3].run = 1; }), change(e => { e[3].muons.pop(); }), change(e => { e[3].muons[0].charge = 0; }), change(e => { e[3].muons[0].pGeVc = [0, 0, 0]; }), change(e => { e[3].muons[0].pGeVc[1] = '4'; }), change(e => { e[3].muons[1].energyGeV = .1; e[3].muons[0].energyGeV = .1; }), change(e => { e[3].massPublishedGeV = null; })]) assert.throws(() => parseSample(c, IDS));
});
test('an address opens only these events, and only on the CMS page', () => {
  const rules = { kind: 'detector', first: 'overview', views: ['overview'], parts: { pixel: true }, bounds: { x: [-7.5, 7.5], z: [-14.4, 14.4] }, demos: ['electron'], events: IDS }, other = { ...rules, events: [] }, read = (h, r = rules) => decodeScene(h, r);
  for (const id of IDS) { const s = read(`#v=1&event=${id}`); assert.equal(s.scene.event, id); assert.equal(read(encodeScene(s.scene, rules)).scene.event, id); }
  for (const id of ['cms700-1-1', '0', '../x.json', 'https://example.org/', '__proto__', `${IDS[0]} `]) { const s = read(`#v=1&event=${encodeURIComponent(id)}`); assert.equal(s.scene.event, null); assert.deepEqual(s.ignored, ['event']); }
  assert.deepEqual([read(`#v=1&event=${IDS[0]}`, other).scene.event, read(`#v=1&event=${IDS[0]}`, other).ignored], [null, ['event']]);
  const both = read(`#v=1&demo=electron&event=${IDS[0]}`); assert.deepEqual([both.scene.demo, both.scene.event, both.ignored.sort()], [null, null, ['demo', 'event']]);
});
const python = ['python3', 'python'].find(p => spawnSync(p, ['-c', 'import sys; sys.exit(sys.version_info < (3, 9))']).status === 0);
test('the program that picks the events', { skip: !python && 'no Python' }, () => { const r = spawnSync(python, [fileURLToPath(new URL('m7_prepare_test.py', import.meta.url))], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); });
