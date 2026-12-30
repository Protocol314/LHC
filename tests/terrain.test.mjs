// The ground, the depths of the machines, and the switches for them in a shared address: node --test tests/terrain.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { KNOWN, RING, POINTS, MACHINES, groundLevel, groundAt, altitude, shareAt, span } from '../js/terrain.js';
import { SITES } from '../js/sites.js';
import { PLACES } from '../js/text.js';
import { at, POINT } from '../js/ring.js';
import { SPS } from '../js/survey.js';
import { encodeScene, decodeScene } from '../shared/js/scene-link.js';
import en from '../shared/locales/en/ring.js';

const { abs } = Math;
test('the ground passes close to every place where its height is known', () => {
  assert.equal(KNOWN.length, SITES.length+5); for (const [x, z, h] of KNOWN) { assert.ok(abs(groundLevel(x, z)-h) < 6, `${x}, ${z}: ${groundLevel(x, z)} and ${h}`); assert.ok(h > 400 && h < 620, `${h}`); assert.ok(abs(altitude(x, groundAt(x, z), z)-groundLevel(x, z)) < 1e-6); }
});
test('the ground lies above the whole ring and above the SPS', () => {
  assert.ok(RING.every(([b, g]) => g-b > 35 && g-b < 175)); assert.ok(abs(RING[0][0]-RING.at(-1)[0]) < .1); const p = SPS.at(100); assert.ok(abs(altitude(p.x, p.y, p.z)-402) < 1e-6);
  const beam = RING.map(p => p[0]), slope = (Math.max(...beam)-Math.min(...beam))/8486; assert.ok(abs(slope-.0141) < .0006, `${slope}`); // the plane of the LHC slopes by 1.4%
});
test('the depths of the points are those of their shafts', () => { for (const p of POINTS) { const s = SITES.find(s => s.at[0] === p.n && s.at[1] === 0); assert.equal(p.depth, Math.round(s.ground)); assert.ok(PLACES.some(([k]) => k === p.key)); } });
test('every machine has a name, a view and depths that make sense', () => {
  for (const m of MACHINES) { assert.ok(en.section.name[m.key], m.key); assert.ok(PLACES.some(([k]) => k === m.key), m.key); assert.ok(m.line.flat().every(Number.isFinite), m.key); assert.ok(m.from <= m.to && m.to < 110, `${m.key} ${m.to}`); }
  const of = k => MACHINES.find(m => m.key === k); assert.ok(of('ps').to < 3 && of('sps').from > 20 && of('ti8').to > 80);
});
test('the mark in the section follows the ring', () => { for (const n of [1, 3, 5, 8]) { const p = at(POINT(n)), [share, d] = shareAt(p.x, p.z); assert.ok(abs(share-(n-1)/8) < .002 && d < 20, `${n}`); } assert.deepEqual(span([[[351, 402]]], 50), [300, 450]); });
test('surface and section in a shared address', () => {
  const rules = { kind: 'ring', first: 'ring', views: ['ring'] }, scene = { lang: 'en', view: 'ring', labels: true, mode: 'fill', stage: 0, t: 0, shot: 0, follow: false, circle: false };
  for (const more of [{}, { surface: true }, { surface: false, section: true }]) assert.deepEqual(decodeScene(encodeScene({ ...scene, ...more }, rules), rules).scene, { ...scene, ...more });
  for (const h of ['v=1&surface=2', 'v=1&surface=', 'v=1&section=yes']) assert.ok(decodeScene(h, rules).error, h);
});
