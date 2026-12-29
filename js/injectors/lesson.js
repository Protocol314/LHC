// The card "Inside the injectors": six magnets and cavities at one scale, cut open, and the moments at which bunches split and batches arrive
import { $, el } from '../../shared/js/util.js';
import { t, num, say, onLocaleChange } from '../../shared/js/i18n.js';
import { giveBack } from '../../shared/js/keys.js';
import { state, cover, dock, wake } from '../view.js';
import { cycle, seek } from '../beams.js';
import { sampleChain } from '../physics/chain.js';
import { PATHS } from '../injectors.js';
import { SHOWN, device } from './catalog.js';
import { stops, stopAt, splitting } from './stops.js';
import { open, close as closeModel, setPart, partOn } from './detail.js';

const button = (key, onclick, params) => say(el('button', { type: 'button', className: 'btn', onclick }), key, params), put = (tag, key, props = {}) => say(el(tag, props), key);
/* The same camera for every device: [outward, up, along the beam] from the middle of the beam pipe */
const CAMERA = [-1.12, .5, -2.86];
/** What the lesson shows: null, 'device' or 'bunches' */
export const lesson = { tab: null, device: null, stop: -1 };
let host, card, opener = null, shot = 0, until = null, seenMachine = '', key = '';
const ui = {};

export function setupLesson(h) {
  host = h; card = $('card'); say(card, 'lesson.title', undefined, 'tLabel');
  const tabs = el('div', { className: 'tabs' }); ui.tabs = ['device', 'bunches'].map(id => { const b = put('button', `lesson.tab.${id}`, { type: 'button', onclick: () => id === 'device' ? openDevice() : openBunches() }); tabs.append(b); return [id, b]; });
  const head = el('div', { className: 'head' }, tabs, el('button', { type: 'button', className: 'x', textContent: '×', onclick: leaveLesson })); say(head.lastChild, 'lesson.close', undefined, 'tTitle'); say(head.lastChild, 'lesson.close', undefined, 'tLabel');
  /* page 1: devices */
  const pick = el('div', { className: 'pick' }); ui.pick = Object.entries(SHOWN).map(([name, id]) => { const b = button(`${device(id).textKey}.name`, () => openDevice(name)); pick.append(b); return [name, b]; });
  ui.name = el('h2'); ui.text = el('p'); ui.parts = el('div', { className: 'parts' }); ui.id = el('p', { className: 'sub' }); ui.note = el('p', { className: 'sub' });
  const ask = (q, a, ...more) => el('details', {}, put('summary', q), put('p', a), ...more), rows = el('table');
  { const [a, b] = ['sps-144', 'sps-450'].map(id => { const s = stops(0).find(x => x.id === id); return sampleChain(s.stageIndex, s.t, 0); }); rows.append(el('thead', {}, el('tr', {}, el('th', { textContent: 'SPS' }), put('th', 'ask.field.start'), put('th', 'ask.field.end'))), el('tbody', {}, ...[['p', o => `${num(o.momentumGeVc, 1)} GeV/c`], ['b', o => `${num(o.fieldT, 2)} T`], ['v', o => num(o.beta*100, 4)]].map(([k, f]) => el('tr', {}, put('th', `ask.field.${k}`), el('td', { textContent: f(a) }), el('td', { textContent: f(b) }))))); }
  ui.device = el('div', { className: 'page' }, pick, ui.name, ui.text, ui.parts, ui.note, ask('ask.energy.q', 'ask.energy.a'), ask('ask.shape.q', 'ask.shape.a'), ask('ask.field.q', 'ask.field.a', rows), put('p', 'lesson.scale', { className: 'sub' }), ui.id);
  /* page 2: bunches */
  ui.moment = el('p', { className: 'sub' }); ui.count = el('h2'); ui.what = el('p'); ui.picture = el('div', { className: 'bunches' }); ui.picture.setAttribute('role', 'img'); ui.caption = el('p', { className: 'sub' });
  ui.prev = button('stop.prev', () => step(-1)); ui.next = button('stop.next', () => step(1)); ui.again = button('stop.again', replay); ui.beams = [0, 1].map(k => button('stop.beam', () => { shot = k; goStop(Math.max(0, lesson.stop)); }, { n: k+1 }));
  ui.live = el('div', { role: 'status' }, ui.moment, ui.count, ui.what); ui.bunches = el('div', { className: 'page' }, el('div', { className: 'pick two' }, ...ui.beams), ui.live, ui.picture, ui.caption, el('div', { className: 'pick three' }, ui.prev, ui.next, ui.again), button('stop.follow', () => { closeLesson(); host.follow(); }), put('p', 'stop.example', { className: 'sub' }));
  card.replaceChildren(head, ui.device, ui.bunches);
  onLocaleChange(() => { key = ''; wake(); }); // the texts of a moment are written again
  new ResizeObserver(place).observe($('view')); new ResizeObserver(place).observe(card);
}
function place() { if (lesson.tab) dock(card); }
function show(tab) {
  if (tab && !lesson.tab) opener = document.activeElement; lesson.tab = tab; card.hidden = !tab; for (const [id, b] of ui.tabs) b.setAttribute('aria-pressed', id === tab); ui.device.hidden = tab !== 'device'; ui.bunches.hidden = tab !== 'bunches'; key = ''; if (tab) place(); else cover(0, 0); wake();
}
export function openDevice(name = lesson.device ?? 'psMain') {
  lesson.device = name; host.hold(); until = null; show('device'); const o = open(SHOWN[name]), d = o.device, at = (x, y, z) => host.from(o.frame, x, y, z);
  for (const [n, b] of ui.pick) b.setAttribute('aria-pressed', n === name); say(ui.name, `${d.textKey}.name`); say(ui.text, d.textKey); say(ui.id, 'lesson.id', { id: d.id }); say(ui.note, !o.parts.length ? 'lesson.note.closed' : name === 'psMain' ? 'lesson.note.ps' : 'lesson.note.cut');
  ui.parts.replaceChildren(...o.parts.map(p => { const i = el('input', { type: 'checkbox', checked: partOn(p), onchange: () => setPart(p, i.checked) }); return el('label', { className: 'chk' }, i, put('span', `part.${p}`)); }));
  host.notes([...o.labels.map(([text, x, y, z]) => [text, at(x, y, z)]), ...o.arrows.filter(a => a[0]).map(([k, , b]) => [k, at(...b), true])]);
  card.scrollTop = 0; place(); host.fly(at(...CAMERA), at(0, 0, 0)); host.mark(d.machineId === 'ps' ? 'ps' : d.kind === 'accelerate' ? 'cavities' : 'sps');
}
export function openBunches() {
  if (lesson.tab === 'device') closeModel(); host.notes([]); host.hold(); seenMachine = ''; show('bunches');
  const o = cycle.now; if (cycle.mode === 'chain') shot = cycle.shot; if (cycle.mode === 'chain' && ['ps', 'sps'].includes(o.segmentId)) look(o.segmentId); else goStop(0);
}
export function closeLesson() { if (!lesson.tab) return; closeModel(); host.notes([]); until = null; show(null); }
/** Close the card and give the focus back to the button that opened it */
export function leaveLesson() { giveBack(card, opener, $('c')); closeLesson(); }
/* Show the whole ring of the PS or the SPS */
function look(machine) { if (machine === seenMachine) return; seenMachine = machine; host.hold(); host.fly(...host.ring(PATHS[machine])); host.mark(machine); }
function goStop(i) { const s = stops(shot)[i]; if (!s) return; until = null; lesson.stop = i; seek({ mode: 'chain', stageIndex: s.stageIndex, t: s.t, shot }); look(s.machineId); key = ''; wake(); }
/* From a moment between two stops, Next and Back go to the neighbours */
function step(by) { const list = stops(shot), i = stopAt(cycle.now, list), exact = i >= 0 && cycle.now.stageIndex === list[i].stageIndex && Math.abs(cycle.now.t-list[i].t) < 1e-6; goStop(Math.min(list.length-1, Math.max(0, by > 0 ? i+1 : exact ? i-1 : i))); }
/* Play from the stop before up to this one */
function replay() { const list = stops(shot), i = Math.max(0, stopAt(cycle.now, list)), from = i ? list[i-1] : { stageIndex: 2, t: 0 }; goStop(i); seek({ mode: 'chain', stageIndex: from.stageIndex, t: from.t, shot }); until = i; state.playing = true; wake(); }
/** Called for every frame */
export function stepLesson() {
  if (!lesson.tab) return; const o = cycle.now, chained = cycle.mode === 'chain';
  if (until !== null) { const s = stops(shot)[until]; if (!state.playing || !chained || cycle.shot !== shot) until = null; else if (cycle.stage > s.stageIndex || cycle.stage === s.stageIndex && cycle.t >= s.t) goStop(until); }
  if (lesson.tab !== 'bunches') return; const inside = chained && ['ps', 'sps'].includes(o.segmentId); if (chained) shot = cycle.shot;
  const list = stops(shot), i = chained ? stopAt(o, list) : -1, at = i >= 0 && list[i].stageIndex === o.stageIndex && Math.abs(list[i].t-o.t) < 1e-6 ? i : -1, now = [shot, inside, o.segmentId, o.bunches, chained && splitting(o), at].join(); if (now === key) return; key = now; lesson.stop = i;
  ui.beams.forEach((b, k) => b.setAttribute('aria-pressed', k === shot)); ui.prev.disabled = i < 0 || at === 0; ui.next.disabled = i === list.length-1;
  ui.moment.textContent = at >= 0 ? t('stop.now', { i: at+1, n: list.length }) : t('stop.between'); ui.count.textContent = !inside ? '–' : splitting(o) ? t('stop.splitting') : t('stop.bunches', { n: o.bunches }); ui.what.textContent = !inside ? t('stop.outside') : at >= 0 ? t(`stop.${list[at].id}`) : '';
  if (!inside) { ui.picture.replaceChildren(); ui.picture.removeAttribute('aria-label'); ui.caption.textContent = ''; return; }
  const n = o.bunches, ps = o.segmentId === 'ps', slots = Array.from({ length: 36 }, (_, k) => k), row = (count, full) => el('div', { className: 'batch' }, ...slots.filter(k => k%(36/count) === 0).map(k => { const d = el('i', { className: full ? 'full' : '' }); d.style.left = `${(k+.5)/36*100}%`; return d; }));
  ui.picture.replaceChildren(...ps ? [row(n, true)] : [0, 1, 2, 3].map(b => row(36, b < n/36))); ui.picture.setAttribute('aria-label', ps ? t('picture.text.ps', { n, k: n/3 }) : t('picture.text.sps', { n, k: n/36 })); ui.caption.textContent = `${t(ps ? 'picture.ps' : 'picture.sps')}: ${ps ? t('picture.text.ps', { n, k: n/3 }) : t('picture.text.sps', { n, k: n/36 })}.`;
}
