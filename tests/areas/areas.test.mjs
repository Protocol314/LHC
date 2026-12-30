// The lines and halls of the experiments before the LHC: node --test tests/areas/areas.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TABLE } from '../../js/areas/table.js';
import { WAYS, ROOMS, SECTION, gaps, piecesOf, hallAt, doorsOf } from '../../js/areas/rooms.js';
import { LINES } from '../../js/area-data.js';
import { PATHS } from '../../js/physics/paths.js';
import { PS, BOOSTER, LINAC4 } from '../../js/survey.js';
import { PLACES, ALSO, PROOF } from '../../js/text.js';
import { evidence } from '../../shared/js/evidence.js';
import en from '../../shared/locales/en/ring.js';

const { hypot, abs } = Math, apart = (p, q) => hypot(p.x-q.x, p.y-q.y, p.z-q.z), source = name => readFileSync(new URL(`../../js/${name}`, import.meta.url), 'utf8');

test('every line has a real place and direction everywhere, also where it climbs straight up', () => {
  for (const [id, w] of Object.entries(WAYS)) for (const s of [...w.nodes, ...Array.from({ length: 60 }, (_, i) => i/59*w.L)]) { const p = w.at(s); for (const k of ['x', 'y', 'z', 'hx', 'hz', 'ox', 'oz', 'turn', 'pitch']) assert.ok(Number.isFinite(p[k]), `${id} at ${s}: ${k}`); assert.ok(abs(hypot(p.hx, p.hz)-1) < 1e-9, id); }
});
test('every line on the map can be seen from close by, and its magnets stand on it', () => {
  for (const id of Object.keys(LINES)) assert.ok(WAYS[id], `${id} has a tunnel`);
  for (const [id, { parts }] of Object.entries(TABLE)) for (const [kind, sizes] of Object.entries(parts)) for (const [l, ...places] of sizes) { assert.ok('HVQSCKROLM'.includes(kind), kind); assert.ok(l > 0 && places.length, id); for (const s of places) assert.ok(s > -1 && s < WAYS[id].L+1, `${id} ${kind} at ${s}`); }
});
test('the lines meet the machines they come from and go to', () => {
  const lt = WAYS.lt, btp = WAYS.btp, ring = m => p => { const s = m.nearest(p.x, p.z, p.y).s; return apart(m.at(s), p); };
  assert.ok(apart(lt.at(0), LINAC4.at(76.33)) < .05); assert.ok(ring(BOOSTER)(lt.at(lt.L)) < .6, `${ring(BOOSTER)(lt.at(lt.L))}`); assert.ok(ring(PS)(btp.at(btp.L)) < .6, `${ring(PS)(btp.at(btp.L))}`);
  assert.ok(apart(WAYS.fta.at(WAYS.fta.L), WAYS.di.at(0)) < 1e-6); for (const id of ['ad', 'elena']) assert.ok(apart(WAYS[id].at(0), WAYS[id].at(WAYS[id].L)) < .02, id);
  const last = PATHS.lt.at(-1), first = PATHS.lt[0]; assert.ok(apart(last, lt.at(lt.L)) < .05 && apart(first, lt.at(0)) < .05);
});
test('where a wall is missing, there is a room behind it, and a hall has a door for each line', () => {
  for (const id of Object.keys(SECTION)) for (const side of [-1, 1]) for (const [a, b] of gaps(id, side)) assert.ok(a >= 0 && b <= WAYS[id].L+1e-6 && b > a, id);
  for (const [id, i, doors] of [['ehn1', 3, 2], ['ehn2', 3, 1], ['awake', 3, 1], ['ad', 1, 1]]) assert.equal(piecesOf(id, i).length, doors+1, id);
  assert.ok(doorsOf('ps', 1).length >= 4 && doorsOf('booster', 1).length >= 1 && doorsOf('sps', 1).length >= 1);
});
test('the floor of the hall of the lead ions reaches the wall of the PS', () => {
  for (const id of ['leir', 'fork']) for (const [x, y, z] of ROOMS[id].points.slice(0, id === 'leir' ? 9 : 7)) { const w = PS.wall(PS.nearest(x, z).s), u = (x-w.x)*w.ox+(z-w.z)*w.oz; assert.ok(u > 2.5-.05 && u < 2.5+.36, `${id}: ${u}`); }
  const p = WAYS.ad.at(50); assert.equal(hallAt(p.x, p.y, p.z), 'ad');
});
test('every mark and every view leads to a place with a text, a way back and known sources', () => {
  const src = source('areas/views.js'), views = [...src.matchAll(/^ {2}(\w+): \[(?:flat|end)\(/gm)].map(m => m[1]), marks = [...src.slice(src.indexOf('export const MARKS'), src.indexOf('let spots')).matchAll(/\['(\w+)', /g)].map(m => m[1]); assert.equal(views.length, 9); assert.ok(marks.length === 16);
  for (const id of [...views, ...marks]) { assert.ok(PLACES.some(p => p[0] === id), id); assert.ok(en.place[id].name && en.place[id].text, id); }
  for (const id of views) { assert.ok(ALSO[id]?.length, id); for (const r of Object.values(PROOF[id])) assert.ok(evidence(r), r); assert.ok(Object.keys(PROOF[id]).every(i => en.place[id].facts[i]), id); }
  for (const [, key] of src.matchAll(/\['(\w+)', -?[\d.S]/g)) assert.ok(en.label[key], key);
});
