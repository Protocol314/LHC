// Resolution that follows the speed of the computer, with a clock of our own
import test from 'node:test';
import assert from 'node:assert/strict';
import { createQuality, createRest } from '../shared/js/quality.js';

/* Give pictures of this length for some time, and note every change with its moment */
function player(q) { let now = 0; const log = []; return { log, get now() { return now; }, play(ms, time) { for (const end = now+time; now < end;) { now += ms; const old = q.level, l = q.frame(ms); if (l !== old) log.push([now, l-old]); } return q.level; } }; }
const steps = log => log.forEach(([t, d], i) => { assert.equal(Math.abs(d), 1); if (i) assert.ok(t-log[i-1][0] >= 1000, 'two changes within one second'); });

test('load, recovery and load again, one step at a time', () => {
  const q = createQuality(), p = player(q); assert.equal(p.play(16.7, 5000), 0); assert.equal(p.play(50, 1000), 1); assert.equal(p.play(50, 10000), 3); // no more than the last step
  assert.equal(p.play(28, 10000), 3); // between the two limits nothing happens
  assert.equal(p.play(16.7, 2500), 2); assert.equal(p.play(16.7, 10000), 0); steps(p.log);
});
test('a single slow picture changes nothing', () => { const q = createQuality(), p = player(q); for (let i = 0; i < 20; i++) { p.play(16.7, 800); p.play(120, 100); } assert.equal(q.level, 0); });
test('a pause or a hidden tab does not count as a slow picture', () => { const q = createQuality(), p = player(q); for (let i = 0; i < 20; i++) { p.play(16.7, 200); q.frame(5000); q.frame(NaN); q.pause(); } assert.equal(q.level, 0); });
test('a step up that is too much for the computer is tried less and less often', () => {
  const q = createQuality(), p = player(q); for (let t = 0; t < 60000; t += 100) p.play([40, 20, 14, 10][q.level], 100); // full resolution is too slow here
  steps(p.log); const ups = p.log.filter(l => l[1] < 0).map(l => l[0]), gaps = ups.slice(1).map((t, i) => t-ups[i]); assert.ok(gaps.length >= 2 && gaps.at(-1) > 2*gaps[0], `${gaps}`); assert.ok(q.level <= 1);
});
test('at rest there is exactly one more picture, and new movement cancels it', () => {
  const r = createRest(); assert.equal(r.still(0), false); r.moved(1000); assert.equal(r.still(1100), false); r.moved(1120); assert.equal(r.still(1200), false); assert.equal(r.still(1269), false); assert.equal(r.still(1270), true);
  for (let t = 1280; t < 5000; t += 16) assert.equal(r.still(t), false); r.moved(5000); assert.equal(r.still(5151), true);
});
