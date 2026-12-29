// M5-Q01 to Q03: the lessons as data. The pages compare the same data with the parts that were really built, see docs/qa/M5.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SITES, DEMOS, KINDS, lessonsOf, problems, lengths } from '../shared/js/lessons/model.js';
import { SOURCES } from '../shared/js/evidence.js';
import { flatten } from '../shared/js/i18n.js';

const all = Object.fromEntries(await Promise.all(SITES.map(async s => [s, (await import(`../${s}/js/lessons.js`)).lessons]))), text = async (l, p) => flatten((await import(`../shared/locales/${l}/${p}.js`)).default), copy = structuredClone;
const quiet = () => {}, WAY = { ATLAS: { electron: 'pixel sct trt emb', photon: 'emb', muon: 'pixel sct trt mdtb' }, CMS: { electron: 'pixel tib tob eb', photon: 'eb', muon: 'pixel tib tob dt' }, ALICE: { electron: 'its tpc emcal', photon: 'emcal', muon: 'mft mch mid' }, LHCb: { electron: 'velo ut scifi ecal', photon: 'ecal', muon: 'velo ut scifi muon' } };

for (const s of SITES) test(`${s}: three lessons with known parts, points and texts`, async () => {
  const names = await text('en', s.toLowerCase()), parts = Object.keys(names).flatMap(k => /^part\.(\w+)\.name$/.exec(k)?.[1] ?? []), good = lessonsOf(s, all[s], parts, m => assert.fail(m)); assert.deepEqual([...good.keys()], DEMOS);
  for (const [id, l] of good) {
    assert.equal(l.signals.map(x => x.partId).join(' '), WAY[s][id]); for (const k of [l.viaKey, ...l.signals.map(x => x.explanationKey)]) assert.ok(k in names, k); for (const r of l.sourceIds) assert.ok(SOURCES[r], r); assert.ok(names[`view.${l.viewId}`], l.viewId);
    const L = lengths(l.pathM); assert.ok(L.every((v, i) => !i || v > L[i-1]), 'the path never stands still'); assert.ok(Math.hypot(...l.pathM[0]) <= .001);
  }
  const forward = l => Math.sign(l.pathM.at(-1)[2]); if (s === 'LHCb') for (const l of good.values()) assert.equal(forward(l), 1); if (s === 'ALICE') assert.equal(forward(good.get('muon')), -1);
});
test('a photon leaves no point in a tracker and flies straight, the others are bent', () => {
  for (const l of Object.values(all).flat()) {
    const kinds = l.signals.map(x => x.kind); if (l.demoId === 'photon') { assert.deepEqual(kinds, ['emDeposit']); assert.equal(l.pathM.length, 2); } else assert.ok(l.pathM.length > 10);
    assert.equal(kinds.includes('muonStation'), l.demoId === 'muon'); assert.equal(kinds.includes('emDeposit'), l.demoId !== 'muon');
  }
});
test('a lesson with a mistake is left out and named, the others stay', () => {
  const wrong = { 'unknown part': l => { l.signals[0].partId = 'pixle'; }, 'part of another detector': l => { l.signals[1].partId = 'trt'; }, 'negative index': l => { l.signals[0].pointIndex = -1; }, 'index beyond the end': l => { l.signals[3].pointIndex = 999; }, 'no number': l => { l.pathM[4][1] = NaN; }, 'order reversed': l => { l.signals.reverse(); },
    'does not start at the collision': l => { l.pathM[0] = [0, .01, 0]; }, 'another page': l => { l.siteId = 'ATLAS'; }, 'no signal': l => { l.signals = []; }, 'kind': l => { l.signals[0].kind = 'jet'; }, 'layer of another part': l => { l.signals[1].layers = [1, l.signals[1].pointIndex]; }, 'text for a number': l => { l.pathM[2][0] = '1'; } };
  const parts = Object.values(WAY.CMS).join(' ').split(' ').concat('sol', 'yb', 'hb', 'eb');
  for (const [name, damage] of Object.entries(wrong)) { const list = copy(all.CMS), said = []; damage(list[0]); const good = lessonsOf('CMS', list, parts, m => said.push(m)); assert.deepEqual([...good.keys()], ['photon', 'muon'], name); assert.equal(said.length, 1, name); assert.match(said[0], /^Lesson (CMS)\/electron is not shown: \w+/); }
  const twice = [...all.CMS, copy(all.CMS[1])], said = []; assert.equal(lessonsOf('CMS', twice, parts, m => said.push(m)).size, 3); assert.match(said[0], /twice/); assert.equal(lessonsOf('CMS', undefined).size, 0); assert.ok(problems(undefined, 'CMS').length);
  const ghost = copy(all.CMS[1]); ghost.signals.unshift({ partId: 'pixel', pointIndex: 0, kind: 'track', explanationKey: 'x' }); assert.ok(problems(ghost, 'CMS').some(b => /must not have track/.test(b[1])));
});
test('texts for every kind, detector and particle, in both languages', async () => {
  for (const l of ['en', 'ko']) { const c = await text(l, 'common'); for (const k of [...KINDS.map(k => `kind.${k}`), ...DEMOS, ...DEMOS.map(d => `note.${d}`), ...SITES.flatMap(s => DEMOS.map(d => `compare.${d}.${s}`))]) assert.ok(c[`demo.${k}`], k);
    for (const f of readdirSync(new URL('../shared/js/lessons/', import.meta.url))) for (const m of readFileSync(new URL(`../shared/js/lessons/${f}`, import.meta.url), 'utf8').matchAll(/'(demo(?:\.\w+)+)'/g)) assert.ok(m[1] in c, `${f}: ${m[1]}`); }
});
test('the pages have checksums for every file from the network', () => { for (const s of SITES) { const html = readFileSync(new URL(`../${s}/index.html`, import.meta.url), 'utf8'), map = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]); for (const f of ['Line2', 'LineSegments2', 'LineGeometry', 'LineSegmentsGeometry', 'LineMaterial']) assert.ok(Object.entries(map.integrity).some(([u, h]) => u.endsWith(`/lines/${f}.js`) && h.startsWith('sha384-')), `${s} ${f}`); } });
