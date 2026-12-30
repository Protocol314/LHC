// M8-Q01 to Q05, Q10, Q14: the catalog of small experiments, their places, and what must not change around them
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CATALOG, validateCatalog, register, resolveLhcf } from '../js/experiments/catalog.js';
import { PLACES, ALSO, PROOF, SCENES, MOVED, PAGES, DETECTORS, INJECTORS } from '../js/text.js';
import { C, POINT, at } from '../js/ring.js';
import { GEAR } from '../js/layout.js';
import { LINES, HALLS } from '../js/area-data.js';
import { evidence } from '../shared/js/evidence.js';
import { flatten } from '../shared/js/i18n.js';
import { decodeScene, encodeScene } from '../shared/js/scene-link.js';

const text = async l => flatten((await import(`../shared/locales/${l}/ring.js`)).default), [en, ko] = await Promise.all(['en', 'ko'].map(text));
const IDS = ['lhcf-plus', 'lhcf-minus', 'awake'], parents = PLACES.map(p => p[0]).filter(k => !IDS.includes(k)), known = { parents, evidence, has: k => k in en && k in ko };
const near = (a, b, d, name) => assert.ok(Math.abs(a-b) <= d, `${name}: ${a}, not ${b}`), flat = (a, b) => Math.hypot(a.x-b.x, a.z-b.z);

test('Q01: three scenes, two experiments, evidence for every claim', () => {
  assert.deepEqual(CATALOG.map(e => e.id), IDS); assert.deepEqual(validateCatalog(CATALOG, known), []); assert.deepEqual(CATALOG.map(e => e.experiment), ['lhcf', 'lhcf', 'awake']); assert.deepEqual(CATALOG.map(e => e.parent), ['atlas', 'atlas', 'areas']);
  for (const e of CATALOG) { assert.equal(Object.keys(e.sources).length, en[`place.${e.id}.facts`].length, `${e.id}: a fact without evidence`); assert.deepEqual(Object.values(e.sources).map(id => evidence(id).sourceKind), ['published', 'calculated', 'estimated']); assert.equal(evidence(e.drawing).sourceKind, 'illustrative'); }
  assert.equal(evidence('lhcf.distance').value, 140); assert.equal(evidence('awake.cell').value, 10);
});
test('Q01: every mistake is found, one at a time, and named', () => {
  const [plus, , awake] = CATALOG, change = (e, o) => [{ ...e, ...o }, ...CATALOG.filter(x => x !== e)], anchor = (e, o) => change(e, { anchor: { ...e.anchor, ...o } });
  for (const [list, field] of [[[...CATALOG, awake], 'id'], [change(awake, { id: 'atlas' }), 'id'], [change(awake, { parent: 'moon' }), 'parent'], [anchor(plus, { type: 'orbit' }), 'anchor.type'], [anchor(plus, { type: 'constructor' }), 'anchor.type'], [anchor(plus, { distanceM: NaN }), 'anchor.distanceM'], [anchor(plus, { distanceM: 480 }), 'anchor.distanceM'], [anchor(plus, { sign: 0 }), 'anchor.sign'], [anchor(plus, { point: 9 }), 'anchor.point'],
    [anchor(awake, { hall: 'x' }), 'anchor.hall'], [anchor(awake, { line: 'x' }), 'anchor.line'], [change(plus, { sources: {} }), 'sources'], [change(plus, { sources: { 0: 'x' } }), 'sources'], [change(plus, { drawing: 'x' }), 'drawing'], [change(plus, { titleKey: 'x' }), 'titleKey'], [change(plus, { lessonKey: 'x' }), 'lessonKey'], [change(plus, { entry: 'x' }), 'entry'], [change(plus, { links: [['x', 'back']] }), 'links']]) {
    const bad = validateCatalog(list, known); assert.ok(bad.length >= 1 && bad.every(b => b.field === field), `${field}: ${JSON.stringify(bad)}`);
  }
});
test('Q02, Q03: LHCf stands 140 m on either side of ATLAS', () => {
  const ip = at(POINT(1)), a = resolveLhcf(1), b = resolveLhcf(-1);
  for (const [p, s, x, z] of [[a, 140, -962.087093, 4095.518999], [b, 26518.883, -687.481525, 4150.216183]]) { near(p.s, s, .001, 's'); near(p.x, x, .001, 'x'); near(p.z, z, .001, 'z'); near(flat(p, ip), 140, .001, 'distance'); }
  near(Math.hypot(a.x+b.x-2*ip.x, a.z+b.z-2*ip.z), 0, .001, 'sum'); near(flat(a, b), 280, .001, 'between'); near(flat(at(-140), at(C-140)), 0, 1e-9, 'behind the start');
  for (const bad of [0, 2, '1', '-1', NaN, undefined, null]) assert.throws(() => resolveLhcf(bad), RangeError);
});
test('Q04: the neutral absorbers stay where they were', () => {
  const s = GEAR.filter(g => g.kind === 'neutral').map(g => +g.s.toFixed(3)).sort((p, q) => p-q), all = [1, 5].flatMap(k => [-142.6, 142.6].map(d => +(((POINT(k)+d)%C+C)%C).toFixed(3))).sort((p, q) => p-q); assert.deepEqual(s, all);
  const code = readFileSync(new URL('../js/straights.js', import.meta.url), 'utf8'); assert.match(code, /kit\('neutral'\); k\.add\(S\(\)\.box\(-\.52, \.52, -\.5, \.5, -1\.75, 1\.75\)/); assert.ok(!/lhcf/i.test(code+readFileSync(new URL('../js/layout.js', import.meta.url), 'utf8')));
});
test('Q05: lines and halls are the same numbers as before M8', () => {
  assert.equal(Object.keys(LINES).length, 17); assert.equal(HALLS.length, 8); assert.equal(HALLS.filter(h => h[0] === 'awake').length, 1); assert.equal(HALLS.find(h => h[0] === 'awake')[7], null);
  assert.equal(createHash('sha256').update(JSON.stringify([LINES, HALLS])).digest('hex'), 'c84800e7221a269576d3a77f8bd256ef814e5431e6855340bbbcf551f65d6829');
  const n = LINES.awake; near(n.slice(1).reduce((s, p, i) => s+Math.hypot(...p.map((v, k) => v-n[i][k])), 0), evidence('awake.line').value, 5, 'length of the line');
});
test('the scenes are reached from their parents, and nothing else has changed there', () => {
  for (const id of IDS) assert.deepEqual(PLACES.filter(p => p[0] === id), [[id, 0]]); assert.deepEqual(ALSO.atlas, [['site1', 'shafts'], ['lhcf-plus', 'lhcfPlus'], ['lhcf-minus', 'lhcfMinus']]); assert.deepEqual(ALSO.areas.map(l => l[0]), ['meyrin', 'injectors', 'targets', 'ehn1', 'ehn2', 'hiradmat', 'awake']); assert.deepEqual(ALSO.site1, [['atlas', 'beams']]);
  assert.deepEqual(Object.keys(PAGES), DETECTORS); assert.deepEqual(INJECTORS, ['linac4', 'booster', 'ps', 'sps']); assert.deepEqual(MOVED, {}); assert.equal(SCENES.length, 3); assert.equal(PROOF.awake[0], 'awake.cell');
  for (const k in ALSO) for (const [to, go] of ALSO[k]) { assert.ok(PLACES.some(p => p[0] === to), `${k} leads to ${to}`); assert.ok(`go.${go}` in en, go); }
});
test('Q14: a scene that is switched off or wrong goes with all its buttons, and its address leads to the parent', () => {
  const off = (id, o = { enabled: false }) => register(CATALOG.map(e => e.id === id ? { ...e, ...o } : e), known);
  let r = off('lhcf-minus'); assert.deepEqual(r.scenes.map(e => e.id), ['lhcf-plus', 'awake']); assert.ok(!r.scenes[0].links.some(l => l[0] === 'lhcf-minus')); assert.deepEqual(r.moved, { 'lhcf-minus': 'atlas' }); assert.deepEqual(r.bad, []);
  r = off('awake'); assert.deepEqual(r.moved, { awake: 'areas' }); r = off('lhcf-plus', { sources: {} }); assert.deepEqual(r.bad, [{ id: 'lhcf-plus', field: 'sources' }]); assert.deepEqual(r.moved, { 'lhcf-plus': 'atlas' }); r = off('awake', { parent: 'moon' }); assert.deepEqual(r.moved, { awake: 'ring' });
  const rules = { kind: 'ring', first: 'ring', views: parents, moved: { awake: 'areas' } }; assert.equal(decodeScene('#v=1&view=awake', rules).scene.view, 'areas'); assert.equal(decodeScene('#v=1&view=lhcf-plus', rules).error, 'view');
});
test('Q10: addresses of the three scenes, and nothing beside them', () => {
  const rules = { kind: 'ring', first: 'ring', views: PLACES.map(p => p[0]), moved: MOVED };
  for (const view of [...IDS, 'atlas', 'areas']) { const { scene } = decodeScene(`#v=1&lang=ko&view=${view}`, rules); assert.equal(scene.view, view); assert.equal(scene.follow, false); assert.equal(decodeScene(encodeScene(scene, rules), rules).scene.view, view); }
  for (const view of ['lhcf', 'lhcf-0', 'LHCF-PLUS', 'faser', 'constructor', '__proto__', encodeURIComponent('https://example.com/model.glb')]) assert.equal(decodeScene(`#v=1&view=${view}`, rules).error, 'view');
});
