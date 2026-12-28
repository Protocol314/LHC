// Panels, section controls and view presets
import { $, el } from './util.js';
import { GROUPS, SYS } from './systems.js';
import { cut, CUT0, state, wake, updateCut, applySys, applyAll } from './state.js';
import { flyTo } from './camera.js';
import { enterWalk, exitWalk, walkTo, face, forgetPose, justFreed } from './walk.js';

const rowUI = {}, grpUI = {};
export function buildTree() {
  const root = $('tree');
  for (const [g, title] of GROUPS) {
    const list = Object.values(SYS).filter(s => s.grp === g), cb = el('input', { type: 'checkbox', checked: true });
    cb.onchange = () => { list.forEach(s => { s.on = cb.checked; applySys(s); }); syncTree(); };
    const box = el('div', { className: 'grp' }, el('label', {}, cb, title)); grpUI[g] = [cb, list];
    for (const s of list) {
      const c = el('input', { type: 'checkbox', checked: s.on, ariaLabel: `Show ${s.name}` }), sw = el('span', { className: 'sw' });
      sw.style.background = '#'+s.sw.toString(16).padStart(6,'0');
      c.onchange = () => { s.on = c.checked; applySys(s); syncTree(); };
      const b = el('button', { type: 'button' }, sw, s.name); b.onclick = () => select(s.id); b.ondblclick = () => showPart(s);
      const r = el('div', { className: 'row' }, c, b); rowUI[s.id] = [r, c]; box.append(r);
    }
    root.append(box);
  }
}
function syncTree() {
  for (const s of Object.values(SYS)) { const [r, c] = rowUI[s.id]; c.checked = s.on; r.classList.toggle('off', !s.on); r.classList.toggle('on', state.selected === s.id); }
  for (const [cb, list] of Object.values(grpUI)) { const n = list.filter(s => s.on).length; cb.checked = n === list.length; cb.indeterminate = n > 0 && n < list.length; }
}
const slider = (label, lo, hi, step, val, fmt, on) => {
  const o = el('output', { textContent: fmt(val) }), i = el('input', { type: 'range', min: lo, max: hi, step, value: val });
  i.oninput = () => { const v = +i.value; o.textContent = fmt(v); on(v); };
  return el('label', { className: 'field' }, el('span', {}, label, o), i);
};
export function buildCut() {
  document.querySelectorAll('#mode button').forEach(b => { b.ariaPressed = String(b.dataset.m === cut.mode); b.onclick = () => { cut.mode = b.dataset.m; updateCut(); applyAll(); buildCut(); }; });
  const f = $('cutf'); f.replaceChildren(); const deg = v => `${v}°`, m = v => `${v.toFixed(2)} m`;
  if (cut.mode === 'wedge') f.append(
    slider('Start azimuth', -180, 180, .5, cut.a, deg, v => { cut.a = v; updateCut(); }),
    slider('Opening angle', 5, 180, 1, cut.w, deg, v => { cut.w = v; updateCut(); }),
    slider('Cut from z', -23, 22, .05, cut.z0, v => v <= -23 ? 'Full length' : m(v), v => { cut.z0 = v; updateCut(); }));
  if (cut.mode === 'x') f.append(slider('Plane x', -12.5, 12.5, .05, cut.x, m, v => { cut.x = v; updateCut(); }));
  if (cut.mode === 'z') f.append(slider('Plane z', -23, 23, .05, cut.z, m, v => { cut.z = v; updateCut(); }));
}
export function select(id, pulse = true) {
  state.selected = id; const box = $('info'), s = SYS[id]; box.replaceChildren();
  if (!s) { box.append(el('h2', { textContent: 'Nothing selected' }), el('p', { textContent: state.walk ? 'Click a part or a name in the list to see its specifications and opacity. Click the floor or a walkway to go there.'
    : 'Click the model or a name in the list to see its specifications and opacity. Double-click the model to orbit around that point.' })); syncTree(); return; }
  const dl = el('dl'); s.spec.forEach(([k, v]) => dl.append(el('dt', { textContent: k }), el('dd', { textContent: v })));
  box.append(el('h2', { textContent: s.name }), el('p', { textContent: s.text }), dl,
    slider('Opacity', 0, 100, 1, Math.round(s.opacity*100), v => `${v}%`, v => { s.opacity = v/100; applySys(s); }));
  if (!s.fixed) { const c = el('input', { type: 'checkbox', checked: !s.clip }); c.onchange = () => { s.clip = !c.checked; applySys(s); }; box.append(el('label', { className: 'chk' }, c, 'Keep this part uncut')); }
  const iso = el('button', { type: 'button', className: 'btn', textContent: 'Show only this' }), go = el('button', { type: 'button', className: 'btn', textContent: 'Zoom to part' });
  const alone = () => Object.values(SYS).every(t => t.on === (t === s || t.id === 'cavern'));
  iso.textContent = alone() ? 'Show all' : 'Show only this';
  iso.onclick = () => { const all = alone(); Object.values(SYS).forEach(t => { t.on = all || t === s || t.id === 'cavern'; applySys(t); }); iso.textContent = all ? 'Show only this' : 'Show all'; syncTree(); };
  go.onclick = () => showPart(s); box.append(el('div', { className: 'acts' }, go, iso));
  if (pulse) { s.pulse.value = .5; wake(60); }
  syncTree();
}

export const setCut = o => { Object.assign(cut, o); updateCut(); applyAll(); buildCut(); };
const showPart = s => state.walk ? face(s.view) : flyTo(s.view);
const full = { mode: 'wedge', a: 0, w: 90, z0: -23 };
/* name, orbit camera (position, target), cut, eye-level stop (x, level, z, target, field of view) */
export const VIEWS = [
  ['Overview', [40,22,50, 0,-.8,0], full, [13.35,5,14, 0,-1,1]], ['Exterior', [40,16,48, 0,-.8,0], { mode: 'none' }, [11.5,0,20, 7.5,-7,0]], ['Beam view', [0,0,62, 0,0,0], { mode: 'z', z: .6 }, [0,0,17, 0,-1.5,0]],
  ['Side section', [66,3,0, 0,0,0], { mode: 'x', x: 0 }, [13.35,3,2, 0,.4,2]], ['Toroids', [21,14,24, 2,.5,3], { ...full, a: -22.5 }, [13.35,4,10, 0,0,2]], ['Calorimeters', [10.5,7,11.5, 0,.4,2.2], full, [13.35,4,6, 0,.4,2, 40]],
  ['Inner detector', [2.7,1.9,3.0, 0,.15,.55], full, [13.35,3,2, 0,.15,.4, 14]], ['Muon wheels', [20,11,36, 0,0,15], full, [11,0,19.5, 0,-3,15]],
];
let last = VIEWS[0];
for (const view of VIEWS) { const [name, pose, c, stop] = view, b = el('button', { type: 'button', textContent: name }); b.onclick = () => { last = view; setCut(c); if (state.walk) { forgetPose(); walkTo(stop); } else flyTo(pose); }; $('views').append(b); }

const orbitB = $('orbit'), walkB = $('walk');
function setWalk(on) {
  if (on === state.walk) return;
  if (on) enterWalk(last[3]); else if (!exitWalk()) flyTo(last[1]);
  $('walkbar').hidden = !on; walkB.ariaPressed = String(on); orbitB.ariaPressed = String(!on); applySys(SYS.support); if (!state.selected) select(null);
}
walkB.onclick = () => setWalk(true); orbitB.onclick = () => setWalk(false);
addEventListener('keydown', e => {
  if (e.code === 'KeyH' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) hideUI(!state.bare);
  if (e.code === 'Escape' && !justFreed()) setWalk(false);
  const n = /^Digit([1-9])$/.exec(e.code)?.[1]; if (n && state.walk && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) $('views').children[n-1]?.click();
});
function hideUI(on) { state.bare = on; document.body.classList.toggle('bare', on); if (state.walk) $('c').focus({ preventScroll: true }); else $(on ? 'show' : 'hide').focus({ focusVisible: false }); wake(); }
$('hide').onclick = () => hideUI(true); $('show').onclick = () => hideUI(false);
$('reset').onclick = () => {
  setWalk(false); last = VIEWS[0];
  for (const s of Object.values(SYS)) Object.assign(s, { on: true, opacity: 1, clip: s.clip0 });
  $('oLab').checked = true; for (const id of ['oDim', 'oHi']) if ($(id).checked) $(id).click();
  setCut(CUT0); select(null); flyTo(last[1]);
};
new ResizeObserver(() => { document.documentElement.style.setProperty('--dock', `${$('dock').offsetHeight}px`); wake(); }).observe($('dock'));
document.querySelectorAll('#toggles button').forEach(b => b.onclick = () => { const o = $(b.dataset.p).classList.toggle('open'); b.ariaExpanded = String(o);
  if (o) document.querySelectorAll('#toggles button').forEach(q => { if (q !== b) { $(q.dataset.p).classList.remove('open'); q.ariaExpanded = 'false'; } }); });
