// The language of the page. Texts live in shared/locales, one file per page and language. Keys, ids and numbers of the model are never translated
import { sceneLanguage } from './scene-link.js';
export const LOCALES = ['en', 'ko'], KEY = 'lhc.locale.v1';
const page = globalThis.document, known = v => LOCALES.includes(v) ? v : null;
/* Order: the language of a shared scene, a language named in the address, the visitor's own choice, English */
const store = { get: () => { try { return known(localStorage.getItem(KEY)); } catch { return null; } }, set: v => { try { localStorage.setItem(KEY, v); return localStorage.getItem(KEY) === v; } catch { return false; } } };
let locale = page && (sceneLanguage(location.hash) ?? known(new URLSearchParams(location.search).get('lang')) ?? store.get()) || 'en';
const texts = { en: {}, ko: {} }, loaders = [], listeners = new Set();
/* The language of a scene stays after the scene is left, because the address names it a second time */
if (page && sceneLanguage(location.hash)) nameLanguage(locale === (store.get() ?? 'en') ? null : locale);
function nameLanguage(v) { const u = new URL(location); if (v) u.searchParams.set('lang', v); else u.searchParams.delete('lang'); if (sceneLanguage(u.hash)) u.hash = u.hash.replace(/([#&]lang=)(en|ko)/, `$1${locale}`); if (u.href !== location.href) history.replaceState(history.state, '', u); }
export const getLocale = () => locale;

/** { place: { atlas: { name: 'x' } } } becomes { 'place.atlas.name': 'x' }. Lists stay whole */
export const flatten = (o, head = '', out = {}) => { for (const [k, v] of Object.entries(o)) if (typeof v === 'string' || Array.isArray(v)) out[head+k] = v; else flatten(v, `${head}${k}.`, out); return out; };
async function load(add) { try { Object.assign(texts.ko, flatten((await add()).default)); } catch (e) { console.warn('Korean texts could not be loaded, English is shown instead', e); } }
/** Add the texts of a page. The Korean ones are fetched only when they are needed */
export async function addTexts(en, ko) { Object.assign(texts.en, flatten(en)); if (locale === 'ko') await load(ko); else loaders.push(ko); }

/** The text for a key. A list is addressed by its row and column: place.ps.facts.0.1. {n} is replaced by params.n, and a value that starts with @ is a key itself. A missing Korean text falls back to English */
export function t(key, params) {
  const find = o => { const [, list, i, j] = /^(.+)\.(\d+)\.(\d+)$/.exec(key) ?? []; return o[key] ?? o[list]?.[i]?.[j]; }, v = find(texts[locale]) ?? find(texts.en); if (v === undefined) { if (!('lang.choose' in texts.en)) return ''; console.warn(`No text for ${key}`); return key; } // the markup is there before the texts, see page.js
  return typeof v === 'string' && params ? v.replace(/\{(\w+)\}/g, (all, k) => { const p = params[k]; return p === undefined ? all : typeof p === 'string' && p[0] === '@' ? t(p.slice(1)) : p; }) : v;
}
export const has = key => texts.en[key] !== undefined;
const formats = {};
/** A number with this many digits after the point */
export const num = (v, digits = 0) => (formats[`${locale}${digits}`] ??= new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })).format(v);

/* An element remembers its keys, so that a change of language only touches texts. Nothing is built again */
const PLACES = [['t', (n, v) => { if (n.textContent !== v) n.textContent = v; }], ['tTitle', (n, v) => { n.title = v; }], ['tLabel', (n, v) => n.setAttribute('aria-label', v)]];
/** Put a text into an element. where: 't' for its content, 'tTitle' for the tooltip, 'tLabel' for the accessible name */
export function say(n, key, params, where = 't') {
  if (params) n.dataset.args = JSON.stringify(params); else if (where === 't') delete n.dataset.args; n.dataset[where] = key; PLACES.find(p => p[0] === where)[1](n, t(key, params)); return n;
}
export function refresh(root = page) { for (const [k, put] of PLACES) for (const n of root.querySelectorAll(`[data-${k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}]`)) put(n, t(n.dataset[k], n.dataset.args && JSON.parse(n.dataset.args))); }

/** Called after every change of language. Returns a function that ends it */
export function onLocaleChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export async function setLocale(v, { keep = true } = {}) {
  if (!known(v)) return; if (v === 'ko') while (loaders.length) await load(loaders.shift());
  const saved = keep && store.set(v); locale = v;
  if (page) { page.documentElement.lang = v; nameLanguage(saved ? null : v); refresh(); links(); }
  for (const fn of listeners) fn(v);
}
/** The address of another page of this site. It names the language only if that page would not find it out by itself */
export function localised(url) { if (locale === (store.get() ?? 'en')) return url; const [path, hash] = url.split('#'); return `${path}${path.includes('?') ? '&' : '?'}lang=${locale}${hash === undefined ? '' : `#${hash}`}`; }
export const setLink = (a, url) => { a.dataset.to = url; a.href = localised(url); return a; };
const links = () => { for (const a of page.querySelectorAll('a[data-to]')) a.href = localised(a.dataset.to); };

/** Two buttons, one per language, each with its name in that language */
export function languageButtons() {
  const box = Object.assign(page.createElement('div'), { className: 'lang', role: 'group' }); say(box, 'lang.choose', undefined, 'tLabel');
  for (const [v, short, name] of [['en', 'EN', 'English'], ['ko', 'KO', '한국어']]) { const b = Object.assign(page.createElement('button'), { type: 'button', textContent: short, title: name, ariaLabel: name, lang: v, onclick: () => setLocale(v) }), mark = () => b.setAttribute('aria-pressed', v === locale); mark(); onLocaleChange(mark); box.append(b); }
  return box;
}
if (page) { page.documentElement.lang = locale; }
/** Texts written into index.html. Call this once the texts are there */
export function translatePage() { refresh(); links(); page.fonts?.ready.then(() => { for (const fn of listeners) fn(locale); }); }
