// The address of a scene, for example #v=1&lang=ko&view=overview&part=pixel&cut=wedge&a=0&w=90&z0=-23. No page elements are used here.
// Everything read from an address is compared with a list of allowed values. A scene with a mistake is refused as a whole
export const VERSION = '1', LIMIT = 4096;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e-\d{1,3})?$/, WHOLE = /^(?:0|[1-9]\d{0,2})$/, CUTS = { none: [], wedge: ['a', 'w', 'z0'], x: ['x'], z: ['z'] };
const COMMON = ['v', 'lang', 'view', 'labels'], FIELDS = { ring: ['mode', 'stage', 't', 'shot', 'follow', 'circle', 'surface', 'section'], detector: ['part', 'cut', 'a', 'w', 'z0', 'x', 'z', 'dims', 'visible', 'opacity', 'uncut', 'demo', 'event'] };
/** Old addresses like #atlas have no '=' */
export const isScene = hash => hash.includes('=');

class Refused extends Error {}
const refuse = why => { throw new Refused(why); };
function pairs(hash) {
  const raw = hash.replace(/^#/, ''), out = new Map(); if (raw.length > LIMIT) refuse('too long');
  for (const p of raw.split('&')) {
    const i = p.indexOf('='), key = p.slice(0, i); let value; if (i < 1 || !/^[a-z][a-z0-9]*$/.test(key)) refuse('not a list of fields'); if (out.has(key)) refuse(`${key} twice`);
    try { value = decodeURIComponent(p.slice(i+1)); } catch { refuse(`${key} encoding`); } out.set(key, value);
  }
  return out;
}
/** The language asked for by a scene address, before the page knows anything else */
export function sceneLanguage(hash) { try { const p = isScene(hash) && pairs(hash); return p && p.get('v') === VERSION && ['en', 'ko'].includes(p.get('lang')) ? p.get('lang') : null; } catch { return null; } }

/** rules: { kind: 'ring' | 'detector', views: ids, first: id of the start view, moved: { view that is switched off: view shown instead }, and for a detector: parts: { id: can it be cut? }, bounds: { x: [lo, hi], z: [lo, hi] }, demos: ids, events: ids }.
    Returns { scene, ignored: names of fields that were left out } or { error } */
export function decodeScene(hash, rules) {
  try {
    const p = pairs(hash), known = [...COMMON, ...FIELDS[rules.kind]], ignored = [...p.keys()].filter(k => !known.includes(k)); if (p.get('v') !== VERSION) refuse('version');
    const one = (key, list, otherwise) => !p.has(key) ? otherwise : list.includes(p.get(key)) ? p.get(key) : refuse(key), flag = (key, otherwise) => one(key, ['0', '1'], otherwise ? '1' : '0') === '1';
    const number = (key, lo, hi) => { const s = p.get(key) ?? '', n = NUMBER.test(s) ? Number(s) : NaN; return Number.isFinite(n) && n >= lo && n <= hi ? n : refuse(key); };
    const scene = { lang: one('lang', ['en', 'ko'], null), view: Object.hasOwn(rules.moved ?? {}, p.get('view') ?? '') ? rules.moved[p.get('view')] : one('view', rules.views, rules.first), labels: flag('labels', true) };
    if (rules.kind === 'ring') {
      const mode = one('mode', ['fill', 'chain'], 'fill'); if (mode === 'fill' && (p.has('shot') || p.has('follow'))) refuse('shot and follow need mode=chain');
      return { scene: { ...scene, mode, stage: Number(one('stage', ['0', '1', '2', '3', '4'], '0')), t: p.has('t') ? number('t', 0, 1) : 0, shot: Number(one('shot', ['0', '1'], '0')), follow: flag('follow', false), circle: flag('circle', false), ...p.has('surface') && { surface: flag('surface') }, ...flag('section', false) && { section: true } }, ignored };
    }
    const ids = Object.keys(rules.parts), [x, z] = [rules.bounds.x, rules.bounds.z], list = (key, allowed) => { if (!p.has(key)) return null; const s = p.get(key); if (s === '-') return []; const l = s.split(','); if (new Set(l).size !== l.length || !l.every(id => allowed.includes(id))) refuse(key); return l.sort(); };
    const mode = one('cut', Object.keys(CUTS), null), used = mode ? CUTS[mode] : []; for (const k of ['a', 'w', 'z0', 'x', 'z']) if (p.has(k) !== used.includes(k)) refuse(`${k} with cut=${mode}`);
    const range = { a: [-180, 180], w: [5, 180], z0: [z[0], z[1]-1], x, z }, cut = mode && { mode, ...Object.fromEntries(used.map(k => [k, number(k, ...range[k])])) };
    const opacity = {}; if (p.has('opacity')) for (const e of p.get('opacity').split(',')) { const [id, v, more] = e.split(':'); if (more !== undefined || !ids.includes(id) || id in opacity || !WHOLE.test(v ?? '') || v > 100) refuse('opacity'); opacity[id] = Number(v); }
    const extra = (key, allowed) => { const v = p.get(key); if (v === undefined) return null; if (allowed?.includes(v)) return v; ignored.push(key); return null; }; let demo = extra('demo', rules.demos), event = extra('event', rules.events);
    if (p.has('demo') && p.has('event')) { ignored.push(...['demo', 'event'].filter(k => !ignored.includes(k))); demo = event = null; }
    return { scene: { ...scene, part: one('part', ids, null), cut, visible: list('visible', ids), opacity, uncut: list('uncut', ids.filter(id => rules.parts[id])), dims: flag('dims', false), demo, event }, ignored };
  } catch (e) { if (e instanceof Refused) return { error: e.message }; throw e; }
}
/** The address of a scene, without '#'. Numbers keep all their digits */
export function encodeScene(s, rules) {
  const q = new URLSearchParams({ v: VERSION }), put = (k, v) => q.set(k, v), list = l => l.length ? [...l].sort().join() : '-'; if (s.lang) put('lang', s.lang); put('view', s.view);
  if (rules.kind === 'ring') { put('mode', s.mode); put('stage', s.stage); put('t', s.t); if (s.mode === 'chain') { put('shot', s.shot); put('follow', +s.follow); } if (s.circle) put('circle', 1); if (typeof s.surface === 'boolean') put('surface', +s.surface); if (s.section) put('section', 1); }
  else {
    if (s.part) put('part', s.part); if (s.cut) { put('cut', s.cut.mode); for (const k of CUTS[s.cut.mode]) put(k, s.cut[k]); } if (s.visible) put('visible', list(s.visible));
    const o = Object.entries(s.opacity ?? {}).sort(([a], [b]) => a < b ? -1 : 1); if (o.length) put('opacity', o.map(e => e.join(':')).join()); if (s.uncut) put('uncut', list(s.uncut)); if (s.dims) put('dims', 1); if (s.demo) put('demo', s.demo); if (s.event) put('event', s.event);
  }
  if (!s.labels) put('labels', 0); const text = q.toString(), { error } = decodeScene(text, rules); if (error) throw new Error(`This scene has no address: ${error}`); return text;
}
