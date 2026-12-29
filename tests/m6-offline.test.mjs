// The text pages and the package for a classroom without internet. The package needs the internet once, so its tests are left out when Three.js cannot be fetched
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { textPage } from '../tools/build-text.mjs';
import { build, check, filesOf, importsOf, PAGES } from '../tools/build-offline.mjs';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
test('the text pages hold the present texts (if not: node tools/build-text.mjs)', async () => { for (const lang of ['en', 'ko']) { const html = await textPage(lang); assert.equal(read(`text/${lang}.html`), html); assert.ok(!/undefined|NaN|\[object|<script/.test(html)); } });
test('every page leads to the text pages without JavaScript, and to a message without WebGL', () => { for (const p of PAGES) { const html = read(p); for (const lang of ['en', 'ko']) assert.match(html, new RegExp(`<noscript>.*href="(\\.\\./)?text/${lang}\\.html".*</noscript>`)); } assert.match(read('js/view.js'), /bootFail\('webgl'\)/); assert.match(read('shared/js/scene.js'), /bootFail\('webgl'\)/); });
test('import statements are found, texts that look like them are not', () => {
  assert.deepEqual(importsOf(`import './a.js';\nimport * as T from 'three';\nimport { a,\n b } from "./b.js"; export { c } from './c.js';\nconst x = () => import('./d.js'), o = { from: 'here', import: 'there' };\nsay('from', 'to');`), ['./a.js', 'three', './b.js', './c.js', './d.js']);
  assert.deepEqual(importsOf('import{Vector3 as a}from"three";import{b}from"../lines/x.js";const c=1;export{c};'), ['three', '../lines/x.js']);
});

const cache = new Map(), get = async url => { if (!cache.has(url)) { const r = await fetch(url, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${url}: ${r.status}`); cache.set(url, Buffer.from(await r.arrayBuffer())); } return cache.get(url); };
const online = await get('https://cdn.jsdelivr.net/npm/three@0.170.0/LICENSE').then(() => true, () => false);
test('the package is complete, and every fault in it is found', { skip: !online && 'no internet' }, async () => {
  const base = mkdtempSync(join(tmpdir(), 'lhc-')), out = join(base, 'offline'); try {
    const before = read('index.html'), r = await build(out, get); assert.equal(read('index.html'), before); assert.deepEqual(check(out), []); assert.equal(filesOf(out).length, r.files);
    const m = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8')); assert.equal(m.files.length, r.files-1); assert.equal(m.dependencies[0].version, '0.170.0'); for (const f of ['LICENSE', 'vendor/three/LICENSE', 'START.en.txt', 'START.ko.txt', 'text/ko.html', 'shared/locales/ko/cms.js', 'CMS/js/lessons.js']) assert.ok(m.files.some(x => x.path === f), f);
    for (const p of PAGES) assert.ok(!/cdn\.jsdelivr/.test(readFileSync(join(out, p), 'utf8'))); assert.ok(m.files.every(f => !/README|docs\/|tests\/|tools\/|code review/.test(f.path)));
    /* A wrong file of Three.js: the earlier package stays, and nothing else is left */
    await assert.rejects(build(out, async url => url.endsWith('Line2.js') ? Buffer.from('export {}') : get(url)), /Line2\.js: the hash/); assert.deepEqual(check(out), []); assert.deepEqual(readdirSync(base), ['offline']);
    writeFileSync(join(out, 'vendor/three/examples/jsm/lines/Line2.js'), 'x'); assert.ok(check(out).some(b => /Line2/.test(b)));
    for (const f of ['CMS/data/dimuons-v1/events.json', 'js/experiments/catalog.js', 'js/experiments/overlay.js', 'js/area-data.js']) assert.ok(existsSync(join(out, f)), f); unlinkSync(join(out, 'CMS/data/dimuons-v1/events.json')); assert.ok(check(out).some(b => /events\.json/.test(b)));
    unlinkSync(join(out, 'js/physics/slots.js')); assert.ok(check(out).some(b => b === 'index.html: js/physics/slots.js is missing'));
    const other = join(base, 'photos'); mkdirSync(other); writeFileSync(join(other, 'a.jpg'), ''); await assert.rejects(build(other, get), /holds something else/); assert.ok(existsSync(join(other, 'a.jpg')));
  } finally { await rm(base, { recursive: true, force: true }); }
});
