// Panels, section controls and view presets
import { $, el } from './util.js';
import { site } from './site.js';
import { SYS } from './systems.js';
import { cut, state, wake, updateCut, applySys, applyAll, setMode } from './state.js';
import { calm, cover, flyTo, standAt } from './camera.js';
import { t, say, onLocaleChange } from './i18n.js';
import { sheets } from './sheet.js';
import { typing } from './keys.js';
import { facts } from './evidence.js';
import { enterWalk, exitWalk, walkTo, face, forgetPose, justFreed } from './walk.js';

const rowUI = {}, grpUI = {};
export function buildTree() {
  const root = $('tree');
  for (const g of site.groups) {
    const list = Object.values(SYS).filter(s => s.grp === g), cb = el('input', { type: 'checkbox', checked: true });
    cb.onchange = () => { list.forEach(s => { s.on = cb.checked; applySys(s); }); syncTree(); };
    const box = el('div', { className: 'grp' }, el('label', {}, cb, say(el('span'), `group.${g}`))); grpUI[g] = [cb, list];
    for (const s of list) {
      const c = el('input', { type: 'checkbox', checked: s.on }), sw = el('span', { className: 'sw' });
      say(c, 'part.showPart', { name: `@part.${s.id}.name` }, 'tLabel'); sw.style.background = '#'+s.sw.toString(16).padStart(6,'0');
      c.onchange = () => { s.on = c.checked; applySys(s); syncTree(); };
      const b = el('button', { type: 'button' }, sw, say(el('span'), `part.${s.id}.name`)); b.onclick = () => select(s.id); b.ondblclick = () => showPart(s);
      const r = el('div', { className: 'row' }, c, b); rowUI[s.id] = [r, c]; box.append(r);
    }
    root.append(box);
  }
}
export function syncTree() {
  for (const s of Object.values(SYS)) { const [r, c] = rowUI[s.id]; c.checked = s.on; r.classList.toggle('off', !s.on); r.classList.toggle('clear', s.on && !s.opacity); r.title = s.on && !s.opacity ? t('part.clear') : ''; r.classList.toggle('on', state.selected === s.id); }
  for (const [cb, list] of Object.values(grpUI)) { const n = list.filter(s => s.on).length; cb.checked = n === list.length; cb.indeterminate = n > 0 && n < list.length; }
}
/* fmt gives the value as shown, and said the same value with its unit in words. The name of the slider leaves the value out */
const slider = (key, lo, hi, step, val, fmt, spoken, on) => {
  const id = `s-${key}`, o = el('span', { className: 'val', textContent: fmt(val) }), i = el('input', { id, type: 'range', min: lo, max: hi, step, value: val });
  o.ariaHidden = 'true'; i.setAttribute('aria-valuetext', spoken(val));
  i.oninput = () => { const v = +i.value; o.textContent = fmt(v); i.setAttribute('aria-valuetext', spoken(v)); on(v); };
  return el('div', { className: 'field' }, el('div', {}, el('label', { htmlFor: id, textContent: t(`part.${key}`) }), o), i);
};
export function buildCut() {
  document.querySelectorAll('#mode button').forEach(b => { b.ariaPressed = String(b.dataset.m === cut.mode); b.onclick = () => { cut.mode = b.dataset.m; updateCut(); applyAll(); buildCut(); }; });
  const f = $('cutf'), { x: X, z: Z } = site.bounds; f.replaceChildren(); const deg = v => `${v}°`, m = v => `${v.toFixed(2)} m`, degS = n => t('part.degrees', { n }), mS = v => t('part.metres', { n: v.toFixed(2) }), full = v => v <= Z[0];
  if (cut.mode === 'wedge') f.append(
    slider('azimuth', -180, 180, .5, cut.a, deg, degS, v => { cut.a = v; updateCut(); }),
    slider('opening', 5, 180, 1, cut.w, deg, degS, v => { cut.w = v; updateCut(); }),
    slider('from', Z[0], Z[1]-1, .05, cut.z0, v => full(v) ? t('part.full') : m(v), v => full(v) ? t('part.full') : mS(v), v => { cut.z0 = v; updateCut(); }));
  if (cut.mode === 'x') f.append(slider('planeX', ...X, .05, cut.x, m, mS, v => { cut.x = v; updateCut(); }));
  if (cut.mode === 'z') f.append(slider('planeZ', ...Z, .05, cut.z, m, mS, v => { cut.z = v; updateCut(); }));
}
export function select(id, pulse = true) {
  state.selected = id; const box = $('info'), s = SYS[id]; box.replaceChildren();
  if (!s) { box.append(el('h2', { textContent: t('part.nothing') }), el('p', { textContent: t(state.walk ? 'part.nothingWalk' : 'part.nothingOrbit') })); syncTree(); return; }
  const dl = facts(s.spec, site.proof?.[id]);
  box.append(el('h2', { textContent: s.name }), el('p', { textContent: s.text }), dl,
    slider('opacity', 0, 100, 1, Math.round(s.opacity*100), v => `${v}%`, n => t('part.percent', { n }), v => { s.opacity = v/100; applySys(s); syncTree(); }));
  if (!s.fixed) { const c = el('input', { type: 'checkbox', checked: !s.clip }); c.onchange = () => { s.clip = !c.checked; applySys(s); }; box.append(el('label', { className: 'chk' }, c, t('part.uncut'))); }
  const only = el('button', { type: 'button', className: 'btn', textContent: t('part.only') }), all = el('button', { type: 'button', className: 'btn', textContent: t('part.all') }), go = el('button', { type: 'button', className: 'btn', textContent: t('part.zoom') });
  const show = test => { Object.values(SYS).forEach(t => { t.on = test(t); applySys(t); }); syncTree(); };
  only.onclick = () => show(t => t === s || t.id === 'cavern'); all.onclick = () => show(() => true);
  go.onclick = () => showPart(s); box.append(el('div', { className: 'acts' }, go, only, all));
  if (pulse) { say($('status'), 'part.selected', { name: `@part.${id}.name` }); if (!calm.matches) { s.pulse.value = .5; wake(60); } }
  syncTree();
}

export const setCut = o => { Object.assign(cut, o); updateCut(); applyAll(); buildCut(); };
const showPart = s => state.walk ? face(s.view) : flyTo(s.view);
let last;
export const lastView = () => last[0];
/** One of the views by its name, at once and without a flight if now is set. keep: leave the section cut as it is */
export function goView(name, now) { last = site.views.find(v => v[0] === name) ?? site.views[0]; if (now) standAt(last[1]); else flyTo(last[1]); return last; }
export function buildViews() {
  last = site.views[0]; $('count').textContent = `1–${site.views.length}`;
  for (const view of site.views) { const [name, pose, c, stop] = view, b = say(el('button', { type: 'button' }), `view.${name}`); b.dataset.view = name; b.onclick = () => { last = view; setCut(c); if (state.walk) { forgetPose(); walkTo(stop); } else flyTo(pose); }; $('views').append(b); }
}

const orbitB = $('orbit'), walkB = $('walk');
export function setWalk(on) {
  if (on === state.walk) return; if (on) setMode('none', null, 'walk');
  if (on) enterWalk(last[3]); else if (!exitWalk()) flyTo(last[1]);
  $('walkbar').hidden = !on; walkB.ariaPressed = String(on); orbitB.ariaPressed = String(!on); applyAll(); if (!state.selected) select(null);
}
walkB.onclick = () => setWalk(true); orbitB.onclick = () => setWalk(false);
addEventListener('keydown', e => {
  if (typing(e)) return;
  if (e.code === 'KeyH' && !e.repeat) hideUI(!state.bare);
  if (e.code === 'Escape' && !justFreed() && !closePanels()) setWalk(false);
  const n = /^Digit([1-9])$/.exec(e.code)?.[1]; if (n && state.walk && !e.repeat) $('views').children[n-1]?.click();
});
function hideUI(on) { state.bare = on; document.body.classList.toggle('bare', on); if (state.walk) $('c').focus({ preventScroll: true }); else $(on ? 'show' : 'hide').focus(); wake(); }
$('hide').onclick = () => hideUI(true); $('show').onclick = () => hideUI(false);
$('reset').onclick = () => {
  setMode('none', null, 'reset'); setWalk(false); last = site.views[0];
  for (const s of Object.values(SYS)) Object.assign(s, { on: true, opacity: 1, clip: s.clip0 });
  $('oLab').checked = true; for (const id of ['oDim', 'oHi']) if ($(id).checked) $(id).click();
  setCut(site.cut); select(null); flyTo(last[1]);
};
new ResizeObserver(() => { document.documentElement.style.setProperty('--dock', `${$('dock').offsetHeight}px`); wake(); }).observe($('dock'));
const toggles = [...document.querySelectorAll('#toggles [data-p]')];
/* The model moves up into the part of the picture that an open panel leaves free */
const sheet = sheets(toggles, () => moveUp()), moveUp = () => { const n = sheet.open && $(sheet.open.dataset.p); cover(n && !n.classList.contains('full') ? n.offsetHeight : 0); };
addEventListener('resize', () => requestAnimationFrame(moveUp));
/** Upper edge of the open panel, for the labels */
export const panelTop = () => sheet.open ? innerHeight-$(sheet.open.dataset.p).offsetHeight : Infinity;
/* On a narrow screen Esc closes the open panel, and the focus goes back to the button that opened it */
export function closePanels(quiet) { const b = sheet.open; if (!b) return false; sheet.close(); if (!quiet) b.focus(); return true; }
onLocaleChange(() => { if ($('count').textContent) { buildCut(); select(state.selected, false); } });
