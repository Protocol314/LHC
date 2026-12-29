// Addresses of scenes: the way there and back, and everything that has to be refused
import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeScene, decodeScene, sceneLanguage, isScene, LIMIT } from '../shared/js/scene-link.js';
import { sampleChain } from '../js/physics/chain.js';
import { sampleFill } from '../js/physics/fill.js';

const RING = { kind: 'ring', first: 'ring', views: ['ring', 'above', 'injectors', 'atlas', 'point4', 'ti2.middle'] };
const ATLAS = { kind: 'detector', first: 'overview', views: ['overview', 'exterior'], parts: { pixel: true, sct: true, emb: true, cavern: false }, bounds: { x: [-15, 15], z: [-23, 23] }, demos: ['electron', 'photon', 'muon'], events: [] };
const ring = { lang: 'ko', view: 'injectors', labels: true, mode: 'chain', stage: 4, t: .55, shot: 0, follow: true, circle: false };
const part = { lang: 'en', view: 'overview', labels: true, part: 'pixel', cut: { mode: 'wedge', a: 0, w: 90, z0: -23 }, visible: ['pixel', 'sct'], opacity: { pixel: 65 }, uncut: ['pixel'], dims: false, demo: null, event: null };
const back = (s, rules) => { const { scene, ignored, error } = decodeScene(encodeScene(s, rules), rules); assert.equal(error, undefined); assert.deepEqual(ignored, []); return scene; };
const refused = (hash, rules) => { const r = decodeScene(hash, rules); assert.ok(r.error, `${hash} was accepted`); assert.equal(r.scene, undefined); };

test('the two addresses of the plan', () => {
  assert.equal(encodeScene(ring, RING), 'v=1&lang=ko&view=injectors&mode=chain&stage=4&t=0.55&shot=0&follow=1');
  assert.deepEqual(decodeScene('#v=1&lang=ko&view=overview&part=pixel&cut=wedge&a=0&w=90&z0=-23', ATLAS).scene, { ...part, lang: 'ko', visible: null, opacity: {}, uncut: null });
});
test('scenes come back as they were', () => {
  for (const s of [ring, { ...ring, shot: 1, follow: false, labels: false, circle: true }, { ...ring, view: 'ti2.middle', t: 1 }, { ...ring, mode: 'fill', follow: false, stage: 0, t: 1/3 }]) assert.deepEqual(back(s, RING), s);
  for (const s of [part, { ...part, cut: { mode: 'x', x: -3.35 } }, { ...part, cut: { mode: 'z', z: .6 }, part: null, visible: [] }, { ...part, cut: { mode: 'none' }, opacity: {}, uncut: null, visible: null, dims: true, labels: false }, { ...part, demo: 'muon' }]) assert.deepEqual(back(s, ATLAS), s);
});
test('a moment keeps every digit, so the beam does not change at the entrance of the LHC', () => {
  const near = []; for (const shot of [0, 1]) {
    let before = 0, after = 1; const inside = t => sampleChain(4, t, shot).enteredLhc > 0; assert.ok(!inside(0) && inside(1));
    while (true) { const m = (before+after)/2; if (m === before || m === after) break; if (inside(m)) after = m; else before = m; } near.push([shot, before], [shot, after], [shot, (before+after)/2], [shot, 1], [shot, 0]);
  }
  for (const [shot, t] of near) for (const stage of [0, 1, 2, 3, 4]) { const s = back({ ...ring, stage, t, shot }, RING); assert.equal(s.t, t); assert.deepEqual(sampleChain(s.stage, s.t, s.shot), sampleChain(stage, t, shot)); }
  for (const t of [0, 1/3, Number.EPSILON, 1-Number.EPSILON, 1]) for (const stage of [0, 1, 2, 3, 4]) { const s = back({ ...ring, mode: 'fill', follow: false, stage, t }, RING); assert.deepEqual(sampleFill(s.stage, s.t), sampleFill(stage, t)); }
});
test('wrong scenes are refused as a whole', () => {
  for (const h of ['', 'v=2', 'view=ring', 'v=1&view=ring&view=ring', 'v=1&view=%zz', 'v=1&view=%E0%A4', 'v=1&t=', 'v=1&t=NaN', 'v=1&t=Infinity', 'v=1&t=0x1', 'v=1&t= 1', 'v=1&t=+1', 'v=1&t=1.', 'v=1&t=.5', 'v=1&t=1.01', 'v=1&t=-0.1', 'v=1&t=1e2', 'v=1&stage=-1', 'v=1&stage=5', 'v=1&stage=1.0', 'v=1&stage=',
    'v=1&mode=chain&shot=2', 'v=1&shot=0', 'v=1&mode=fill&follow=1', 'v=1&view=pixel', 'v=1&view=constructor', 'v=1&view=<b>', 'v=1&lang=de', 'v=1&labels=yes', 'v=1&&view=ring', 'v=1&V=1', '=1', `v=1&view=ring&x=${'0'.repeat(LIMIT)}`]) refused(h, RING);
  for (const h of ['v=1&part=dt', 'v=1&part=__proto__', 'v=1&cut=y', 'v=1&cut=x', 'v=1&cut=x&x=16', 'v=1&cut=x&x=0&a=0', 'v=1&cut=none&x=0', 'v=1&a=0', 'v=1&cut=wedge&a=0&w=90', 'v=1&cut=wedge&a=181&w=90&z0=0', 'v=1&cut=wedge&a=0&w=4&z0=0', 'v=1&cut=wedge&a=0&w=90&z0=22.5', 'v=1&cut=z&z=-23.1',
    'v=1&visible=', 'v=1&visible=pixel,pixel', 'v=1&visible=pixel,', 'v=1&visible=dt', 'v=1&opacity=', 'v=1&opacity=pixel', 'v=1&opacity=pixel:101', 'v=1&opacity=pixel:6.5', 'v=1&opacity=pixel:-1', 'v=1&opacity=pixel:5:5', 'v=1&opacity=pixel:5,pixel:6', 'v=1&uncut=cavern']) refused(h, ATLAS);
});
test('extensions that are not known are left out, the scene stays', () => {
  const see = (h, rules) => { const r = decodeScene(h, rules); return [r.scene?.demo, r.scene?.event, r.ignored]; };
  assert.deepEqual(see('v=1&demo=tau', ATLAS), [null, null, ['demo']]); assert.deepEqual(see('v=1&event=https://example.org/', ATLAS), [null, null, ['event']]);
  const cms = { ...ATLAS, events: ['e1'] }; assert.deepEqual(see('v=1&event=e1', cms), [null, 'e1', []]); assert.deepEqual(see('v=1&demo=muon&event=e1', cms), [null, null, ['demo', 'event']]);
  assert.deepEqual(decodeScene('v=1&foo=1&view=above', RING).ignored, ['foo']); assert.equal(decodeScene('v=1&foo=1&view=above', RING).scene.view, 'above');
});
test('the language is read before anything else, and old addresses are no scenes', () => {
  assert.equal(sceneLanguage('#v=1&lang=ko&view=nowhere'), 'ko'); for (const h of ['', '#atlas', '#lang=ko', '#v=1&lang=de', '#v=1&lang=ko&lang=en', '#v=1&lang=%zz']) assert.equal(sceneLanguage(h), null);
  assert.ok(!isScene('#atlas') && !isScene('') && isScene('#v=1'));
});
