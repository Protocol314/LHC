// M4-Q01, Q10: languages and evidence. The pages are not needed
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { t, flatten, addTexts, setLocale, getLocale, num, onLocaleChange } from '../shared/js/i18n.js';
import { EVIDENCE, KINDS, SOURCES } from '../shared/js/evidence.js';
import { WORDS } from '../shared/js/words.js';
import { PLACES, PROOF } from '../js/text.js';
import { GUIDE } from '../js/guide.js';

const PACKS = ['common', 'ring', 'atlas', 'cms', 'alice', 'lhcb'], pack = async (l, p) => flatten((await import(`../shared/locales/${l}/${p}.js`)).default), root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const holes = v => [v].flat(3).join(' ').match(/\{\w+\}/g)?.sort().join() ?? '', leaves = v => [v].flat(3);
/** What is wrong with a translation. Used by the test below, and with a damaged copy to show that it finds a gap */
function compare(en, ko) {
  const bad = []; for (const k of new Set([...Object.keys(en), ...Object.keys(ko)])) {
    if (!(k in ko) || !(k in en)) { bad.push(`${k}: only in one language`); continue; } if (holes(en[k]) !== holes(ko[k])) bad.push(`${k}: placeholders`);
    if (Array.isArray(en[k]) !== Array.isArray(ko[k]) || Array.isArray(en[k]) && (en[k].length !== ko[k].length || en[k].some((r, i) => r.length !== ko[k][i].length))) bad.push(`${k}: shape`);
    for (const v of [en[k], ko[k]]) if (leaves(v).some(x => !x.trim())) bad.push(`${k}: empty`);
  } return bad;
}
/* Numbers as written. Large ones are written out differently in Korean, so these are checked by hand */
const UNITS = new Set(['evidence.slow', 'place.inject2.text', 'place.inject8.text', 'place.ti8.text', 'device.sps.rf', 'stop.ps-3', 'part.pixel.spec', 'part.gem.spec', 'part.its.spec', 'part.fit.text', 'part.mch.spec', 'part.trd.spec', 'part.scifi.text', 'part.velo.spec']);
const digits = v => leaves(v).join(' ').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g)?.sort().join(' ') ?? '';

for (const p of PACKS) test(`${p}: same keys, placeholders and numbers in both languages`, async () => {
  const [en, ko] = await Promise.all([pack('en', p), pack('ko', p)]); assert.deepEqual(compare(en, ko), []);
  for (const k in en) if (!UNITS.has(k)) assert.equal(digits(ko[k]), digits(en[k]), `${p} ${k}`);
});
test('a missing Korean text is found, and English is shown in its place', async () => {
  const [en, ko] = await Promise.all([pack('en', 'ring'), pack('ko', 'ring')]), gap = { ...ko }; delete gap['place.ps.name'];
  assert.deepEqual(compare(en, gap), ['place.ps.name: only in one language']); assert.equal(compare(en, { ...gap, 'place.sps.name': 'SPS {x}' }).length, 2);
  await addTexts((await import('../shared/locales/en/common.js')).default, () => import('../shared/locales/ko/common.js')); await addTexts(en, async () => ({ default: gap }));
  await setLocale('ko', { keep: false }); assert.equal(getLocale(), 'ko'); assert.equal(t('place.ps.name'), en['place.ps.name']); assert.equal(t('place.booster.name'), ko['place.booster.name']);
});
test('values, keys inside values, rows of a list, and the end of a subscription', async () => {
  assert.equal(t('strip.place', { name: '@place.booster.name' }), '보고 있는 곳: 부스터'); assert.equal(t('place.ring.facts.0.1'), '26,659 m'); assert.equal(num(2460), '2,460'); assert.equal(num(.5, 2), '0.50');
  let n = 0; const end = onLocaleChange(() => n++); await setLocale('en', { keep: false }); end(); await setLocale('ko', { keep: false }); assert.equal(n, 1); await setLocale('xx', { keep: false }); assert.equal(getLocale(), 'ko'); await setLocale('en', { keep: false });
});
test('every key used in the pages exists', async () => {
  const all = Object.assign({}, ...await Promise.all(PACKS.map(p => pack('en', p)))), missing = new Set(), look = (k, f) => { if (!(k in all)) missing.add(`${f}: ${k}`); };
  for (const f of ['index.html', 'ATLAS/index.html', 'CMS/index.html', 'ALICE/index.html', 'LHCb/index.html', 'shared/js/page.js']) for (const m of read(f).matchAll(/data-t(?:-title|-label)?="([^"]+)"/g)) look(m[1], f);
  const files = ['js', 'js/injectors', 'js/transfers', 'js/experiments', 'shared/js'].flatMap(d => readdirSync(new URL(d, root)).filter(f => f.endsWith('.js')).map(f => `${d}/${f}`)), heads = new Set(Object.keys(all).map(k => k.split('.')[0]));
  for (const f of files) for (const m of read(f).matchAll(/'([a-z]+(?:\.[\w-]+)+)'/g)) if (heads.has(m[1].split('.')[0]) && !/\.js$/.test(m[1]) && !(m[1] in SOURCES) && !EVIDENCE.some(r => r.id === m[1])) look(m[1], f);
  for (const [key, n] of PLACES) { look(`place.${key}.name`, 'text.js'); look(`place.${key}.text`, 'text.js'); if (n) look(`place.${key}.short`, 'text.js'); }
  for (const s of GUIDE) { for (const k of ['name', 'q', 'a']) look(`guide.${s.id}.${k}`, 'guide.js'); for (const m of s.moments) if (m.at) look(`guide.at.${m.at}`, 'guide.js'); }
  for (const w of WORDS) for (const k of ['name', 'text']) look(`word.${w}.${k}`, 'words.js'); assert.equal(WORDS.length, 8); assert.deepEqual([...missing], []);
});
test('evidence: one record per id, known kinds, nothing points to nowhere', async () => {
  const all = Object.assign({}, ...await Promise.all(PACKS.map(p => pack('en', p)))), ids = EVIDENCE.map(r => r.id); assert.equal(new Set(ids).size, ids.length);
  for (const r of EVIDENCE) {
    assert.ok(KINDS.includes(r.sourceKind), r.id); assert.ok(SOURCES[r.sourceRef], r.id); assert.ok(r.noteKey in all, r.id); assert.ok(r.revision, r.id); assert.ok(r.sourceKind !== 'published' || r.locator, `${r.id}: published without a place`);
    for (const d of r.derivedFrom ?? []) assert.ok(!d.includes('.') || ids.includes(d), `${r.id} from ${d}`);
  }
  for (const [key, rows] of Object.entries(PROOF)) for (const [row, id] of Object.entries(rows)) { assert.ok(ids.includes(id), id); assert.ok(all[`place.${key}.facts`][row], `${key} ${row}`); }
  const by = id => EVIDENCE.find(r => r.id === id); assert.equal(by('atlas.pixel.disc2').sourceKind, 'estimated'); assert.equal(by('atlas.depth').referencePlane, null); assert.notEqual(by('site1.ground').referencePlane, null); assert.ok((await pack('en', 'atlas'))['part.pixel.spec'][2][1].includes('580'));
});
test('records agree with the model', async () => {
  const { C } = await import('../js/ring.js'), { SITES } = await import('../js/sites.js').catch(() => ({})), by = id => EVIDENCE.find(r => r.id === id).value;
  assert.ok(Math.abs(by('lhc.circumference')-C) < .2, `${C}`); if (SITES) assert.equal(by('site1.ground'), SITES[0].ground);
});
