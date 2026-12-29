// "Signals by particle" in the right panel: pick a particle, go from signal to signal, end, and everything is as it was before
import * as THREE from 'three';
import { $, el } from '../util.js';
import { site } from '../site.js';
import { SYS } from '../systems.js';
import { camera, controls, canvas } from '../scene.js';
import { cut, state, wake, applySys, onDraw, setMode, overlayMode } from '../state.js';
import { calm, fit, flyPose } from '../camera.js';
import { select, setCut, setWalk, syncTree, closePanels } from '../ui.js';
import { say, setLink, onLocaleChange } from '../i18n.js';
import { SOURCES } from '../evidence.js';
import { giveBack } from '../keys.js';
import { SITES, DEMOS, lessonsOf } from './model.js';
import { figure } from './figures.js';
import * as paths from './overlay.js';

const button = (key, onclick, params, cls = 'btn') => say(el('button', { type: 'button', className: cls, onclick }), key, params), text = (tag, key, params, props = {}) => say(el(tag, props), key, params);
const narrow = matchMedia('(max-width:1000px)'), TIME = 5; // seconds a path takes when it is played
let lessons = new Map(), lesson = null, step = 0, saved = null, playing = null, opener = null; const ui = {};

/* ---------- state before the lesson ---------- */
const save = () => ({ parts: Object.values(SYS).map(s => [s, { on: s.on, opacity: s.opacity, clip: s.clip }]), selected: state.selected, cut: { ...cut }, p: (state.fly?.p1 ?? camera.position).clone(), t: (state.fly?.t1 ?? controls.target).clone() });
function restore({ parts, selected, cut: c, p, t }, now) {
  for (const [s, o] of parts) Object.assign(s, o); setCut(c); select(selected, false); syncTree();
  if (now) { state.fly = null; controls.target.copy(t); camera.position.copy(p); controls.update(); } else flyPose(p, t);
}
/** Ends the lesson. why: see setMode in state.js. After a reset the page sets its own start values, so nothing is brought back */
function end(why) {
  if (!lesson) return; if (why === 'close') giveBack(ui.demo, opener, canvas); const old = saved; paths.hide(); lesson = saved = playing = null; ui.demo.hidden = true; for (const [, b] of ui.pick) b.ariaPressed = 'false';
  if (why !== 'reset') restore(old, why !== 'close'); say($('status'), 'demo.ended');
}

/* ---------- one lesson ---------- */
function start(id, from, part) {
  const l = lessons.get(id); if (!l) return; if (state.walk) { ui.walk.hidden = false; ui.walk.onclick = () => { ui.walk.hidden = true; setWalk(false); start(id, from); }; ui.walk.focus(); return; }
  if (!saved) { opener = from; saved = save(); setMode('demo', end); } lesson = l; playing = null; ui.walk.hidden = true;
  const off = l.signals.map(s => SYS[s.partId]).filter(s => !paths.isOn(s)); for (const s of off) { s.on = true; if (s.opacity <= .01) s.opacity = 1; }
  ui.shown.hidden = !off.length; if (off.length) say(ui.shown, 'demo.shown', { n: off.length });
  setCut(l.cut); syncTree(); paths.show(id, l.pathM, l.signals, id === 'photon'); ui.demo.hidden = false; for (const [d, b] of ui.pick) b.ariaPressed = String(d === id);
  say(ui.name, `demo.${id}`); say(ui.note, `demo.note.${id}`); say(ui.via, l.viaKey); ui.parts.replaceChildren(...l.via.map(p => button(`part.${p}.name`, () => select(p)))); compare(id); ui.play.hidden = calm.matches || l.signals.length < 2;
  ui.from.replaceChildren(text('span', 'demo.from'), ' ', ...l.sourceIds.flatMap((s, i) => [i ? ', ' : '', el('a', { href: SOURCES[s].url, target: '_blank', rel: 'noopener', textContent: SOURCES[s].title })]));
  if (narrow.matches) closePanels(true); step = 0; place(); measure(); look(l.pose); go(Math.max(0, l.signals.findIndex(s => s.partId === part)));
}
/* On a narrow screen the card covers the lower part of the picture, so the model moves up */
function look([px, py, pz, tx, ty, tz]) {
  const t = new THREE.Vector3(tx, ty, tz), p = new THREE.Vector3(px, py, pz).sub(t).multiplyScalar(fit()*(narrow.matches ? 1.15 : 1)).add(t);
  if (narrow.matches) { const d = p.distanceTo(t), k = (ui.demo.offsetHeight+$('dock').offsetHeight-48)/innerHeight, v = p.clone().sub(t).normalize(), side = new THREE.Vector3(0, 1, 0).cross(v).normalize(), up = v.cross(side), s = up.multiplyScalar(d*Math.tan(camera.fov*Math.PI/360)*k); p.sub(s); t.sub(s); }
  flyPose(p, t);
}
function describe(s) {
  say(ui.part, `part.${s.partId}.name`); say(ui.kind, `demo.kind.${s.kind}`); ui.sign.setAttribute('d', paths.SIGN[paths.KIND[s.kind]]); say(ui.text, s.explanationKey);
  ui.figure.replaceChildren(...s.figure ? [figure(s.figure)] : []);
}
/* The box is as high as its longest text, so the panel keeps its size from signal to signal */
function measure() { if (!lesson) return; ui.signal.style.minHeight = ''; let h = 0; for (const s of lesson.signals) { describe(s); h = Math.max(h, Math.ceil(ui.signal.getBoundingClientRect().height)); } ui.signal.style.minHeight = `${h}px`; describe(lesson.signals[step]); }
function go(i) {
  const L = lesson.signals; step = Math.max(0, Math.min(L.length-1, i)); paths.setStep(step); select(L[step].partId); describe(L[step]); say(ui.step, 'demo.step', { i: step+1, n: L.length }); ui.prev.disabled = step === 0; ui.next.disabled = step === L.length-1;
}
const move = d => { stop(); go(step+d); if (ui.next.disabled && d > 0) ui.prev.focus(); else if (ui.prev.disabled && d < 0) ui.next.focus(); };
function play() { if (playing !== null) return stop(); playing = 0; clock = performance.now(); go(0); paths.reveal(0); say(ui.play, 'demo.stop'); }
function stop() { if (playing === null) return; playing = null; paths.reveal(1); say(ui.play, 'demo.play'); }
let clock = 0;
/* Runs with each picture, so a hidden part or a moved cut shows here at once. Nothing runs while the picture stands still */
function follow() {
  if (!lesson) return;
  if (playing !== null) { const now = performance.now(); playing += Math.min(.1, (now-clock)/1000)/TIME; clock = now; const s = paths.reveal(Math.min(1, playing)); if (s > step) go(s); if (playing >= 1) stop(); }
  paths.update(); const away = playing === null && !paths.stepSeen(); if (ui.gone.hidden === away) ui.gone.hidden = !away;
}
function bringBack() { const s = SYS[lesson.signals[step].partId]; s.on = true; if (s.opacity <= .01) s.opacity = 1; applySys(s); syncTree(); if (!paths.stepSeen()) setCut(lesson.cut); wake(); ui.next.disabled ? ui.prev.focus() : ui.next.focus(); }

/* ---------- the four detectors side by side ---------- */
let compared = '';
function compare(id) {
  if (compared === id) return; compared = id; say(ui.caption, 'demo.compareHow', { name: `@demo.${id}` });
  ui.rows.replaceChildren(...SITES.map(s => el('tr', {}, el('th', { scope: 'row' }, s === site.id ? el('b', { textContent: s }) : setLink(el('a', { textContent: s }), `../${s}/#v=1&demo=${id}`)), text('td', `demo.compare.${id}.${s}`))));
}
const place = () => { const out = narrow.matches; ui.demo.classList.toggle('sheet', out); (out ? document.body : ui.box).append(ui.demo); if (!out) ui.box.append(ui.compare); };

/** Called once after the parts are built. Without lessons in the settings the page stays as it is */
export function setupLessons() {
  if (!site.lessons) return; lessons = lessonsOf(site.id, site.lessons, Object.keys(SYS)); if (!lessons.size) return;
  const box = ui.box = $('lessons'); ui.pick = DEMOS.map(id => { const b = button(`demo.${id}`, () => lesson?.demoId === id ? setMode('none') : start(id, b), undefined, ''); b.ariaPressed = 'false'; b.disabled = !lessons.has(id); return [id, b]; });
  const svg = tag => document.createElementNS('http://www.w3.org/2000/svg', tag), icon = svg('svg'); icon.setAttribute('viewBox', '-1.1 -1.1 2.2 2.2'); icon.setAttribute('class', 'sign'); icon.setAttribute('aria-hidden', 'true'); ui.sign = svg('path'); icon.append(ui.sign);
  Object.assign(ui, { walk: button('demo.walk', null), name: el('h2'), step: el('span'), part: el('b'), kind: el('span'), text: el('p'), figure: el('div', { className: 'figure' }), shown: el('p', { className: 'sub', hidden: true }), note: el('p'), via: el('p'), parts: el('div', { className: 'acts' }), from: el('p', { className: 'sub' }), rows: el('tbody'), caption: el('p', { className: 'sub' }) }); ui.walk.hidden = true;
  ui.prev = button('demo.prev', () => move(-1)); ui.next = button('demo.next', () => move(1)); ui.play = button('demo.play', play); ui.end = button('demo.end', () => setMode('none'));
  ui.gone = el('p', { className: 'gone', hidden: true }, text('span', 'demo.gone'), ' ', button('demo.again', bringBack));
  ui.demo = el('div', { id: 'demo', hidden: true }, el('div', { className: 'head' }, ui.name, text('span', 'demo.badge', undefined, { className: 'badge' }), ui.end), ui.shown, el('div', { className: 'steps' }, ui.prev, ui.step, ui.next),
    ui.signal = el('div', {}, el('div', { role: 'status' }, el('p', { className: 'at' }, icon, ui.part, ' ', ui.kind), ui.text), ui.figure, ui.gone), ui.play, ui.note,
    el('details', {}, text('summary', 'demo.via'), ui.via, ui.parts), ui.from);
  ui.compare = el('details', { className: 'compare' }, text('summary', 'demo.compareTitle'), ui.caption, el('table', {}, ui.rows)); compare('electron');
  box.append(text('h2', 'demo.title'), say(el('div', { className: 'seg', role: 'group' }, ...ui.pick.map(p => p[1])), 'demo.title', undefined, 'tLabel'), ui.walk, ui.demo, ui.compare); box.hidden = false;
  narrow.addEventListener('change', () => { place(); measure(); }); onLocaleChange(measure); onDraw.push(follow); if (narrow.matches) place();
}
/** What a shared address may name on this page */
export const demoIds = () => [...lessons.keys()];
export const lessonState = () => ({ mode: overlayMode(), demo: lesson?.demoId ?? null, step, groups: paths.active() ? 1 : 0 });
export { start as startLesson };
