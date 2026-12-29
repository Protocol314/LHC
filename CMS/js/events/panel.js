// One event of two muons: directions, table, mass. The numbers of the table are shown as they are in the file, calculated ones are rounded only here
import { $, el } from '../../../shared/js/util.js';
import { t, say, onLocaleChange } from '../../../shared/js/i18n.js';
import { closePanels } from '../../../shared/js/ui.js';
import { pairSums, direction } from './kinematics.js';
import { loadSample } from './store.js';

const NS = 'http://www.w3.org/2000/svg', svg = (tag, a = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); n.append(...kids); return n; };
const p = (key, params, cls = '') => say(el('p', { className: cls }), key, params), raw = v => String(v).replace('-', '−'), fixed = (v, n) => { const s = v.toFixed(n); return (+s === 0 ? s.replace('-', '') : s).replace('-', '−'); }, sign = q => q > 0 ? '+1' : '−1';
const link = (href, key, params) => say(el('a', { href, target: '_blank', rel: 'noopener' }), key, params), RECORD = 'https://opendata.cern.ch/record/700';
const GROUPS = [['2', '5'], ['8', '12'], ['60', '110']];

/* ---------- directions ---------- */
/* Seen from the outside of the ring and a little from above: the beam axis z runs to the right, y up, x away from the eye. C: way to the eye */
const unit = v => { const n = Math.hypot(...v); return v.map(c => c/n); }, cross = ([a, b, c], [d, e, f]) => [b*f-c*e, c*d-a*f, a*e-b*d], dot = (a, b) => a.reduce((s, v, i) => s+v*b[i], 0);
const C = unit([-.8, .42, .46]), RIGHT = unit(cross(C.map(v => -v), [0, 1, 0])), UP = cross(RIGHT, C.map(v => -v)), SIZE = 78, AT = [128, 100];
export const project = v => [AT[0]+SIZE*dot(v, RIGHT), AT[1]-SIZE*dot(v, UP)];
const line = (a, b, cls) => { const [x1, y1] = project(a), [x2, y2] = project(b); return svg('line', { x1, y1, x2, y2, class: cls }); };
function arrow(u, cls) {
  const [x, y] = project(u), dx = x-AT[0], dy = y-AT[1], n = Math.hypot(dx, dy) || 1, [ex, ey] = [dx/n, dy/n], h = Math.min(9, n), g = svg('g', { class: cls, 'data-unit': u.join() });
  g.append(line([0, 0, 0], [u[0], 0, u[2]], 'shadow'), line([u[0], 0, u[2]], u, 'shadow'), svg('line', { x1: AT[0], y1: AT[1], x2: x-ex*h*.8, y2: y-ey*h*.8, class: 'way' }), svg('path', { d: `M${x} ${y}L${x-ex*h-ey*4} ${y-ey*h+ex*4}L${x-ex*h+ey*4} ${y-ey*h-ex*4}z`, class: 'tip' })); return { g, x: x+ex*22, y: y+ey*13+4 };
}
function picture({ muons }) {
  const s = say(svg('svg', { viewBox: '0 0 256 200', role: 'img' }), 'event.picture', undefined, 'tLabel'), text = (x, y, v, cls, a = 'middle') => s.append(svg('text', { x: Math.max(12, Math.min(244, x)), y: Math.max(11, Math.min(196, y)), class: cls, 'text-anchor': a }, v));
  s.append(svg('path', { d: `M${Array.from({ length: 48 }, (_, i) => project([Math.sin(i*Math.PI/24), 0, Math.cos(i*Math.PI/24)]).map(v => v.toFixed(1)).join(' ')).join('L')}z`, class: 'floor' }));
  for (const [i, name] of ['x', 'y', 'z'].entries()) { const v = [0, 0, 0]; v[i] = 1.12; s.append(line(v.map(c => -c), v, 'axis')); v[i] = 1.26; const [x, y] = project(v); text(x, y+4, name, 'name'); }
  const [a, b] = muons.map((m, i) => arrow(direction(m.pGeVc), `muon m${i+1}`)); s.append(a.g, b.g); if (Math.hypot(a.x-b.x, (a.y-b.y)*1.6) < 26) { const up = a.y <= b.y ? a : b, low = up === a ? b : a; up.y -= 8; low.y += 8; } // the two names stay apart
  [a, b].forEach((o, i) => text(o.x, o.y, `μ${i+1} ${muons[i].charge > 0 ? '+' : '−'}`, `m${i+1}`)); return s;
}

/* ---------- table and mass ---------- */
const ROWS = [['charge', m => sign(m.charge)], ['type', m => m.type], ['energy', m => raw(m.energyGeV)], ['px', m => raw(m.pGeVc[0])], ['py', m => raw(m.pGeVc[1])], ['pz', m => raw(m.pGeVc[2])], ['pt', m => raw(m.ptGeVc)], ['eta', m => raw(m.eta)], ['phi', m => raw(m.phiRad)]];
const cell = (tag, a, ...kids) => { const n = el(tag, {}, ...kids); for (const k in a) n.setAttribute(k, a[k]); return n; };
const table = ({ muons }) => el('div', { className: 'wide', tabIndex: 0 }, el('table', {}, say(el('caption'), 'event.table'), el('thead', {}, el('tr', {}, say(cell('th', { scope: 'col' }), 'event.quantity'), ...muons.map((m, i) => cell('th', { scope: 'col', class: `m${i+1}` }, `μ${i+1}`)))),
  el('tbody', {}, ...ROWS.map(([key, get]) => el('tr', {}, say(cell('th', { scope: 'row' }), `event.row.${key}`), ...muons.map(m => el('td', { textContent: get(m) })))))));
const value = (key, kind, v) => [el('dt', {}, say(el('span'), key), ' ', say(el('span', { className: `kind ${kind}` }), `source.${kind}`)), el('dd', { textContent: `${v} GeV` })];
function sums({ muons: [a, b] }, { energy, momentum: P, square, mass }) {
  const row = (name, x, y, s) => `${name} = ${raw(x)} ${y < 0 ? '−' : '+'} ${raw(Math.abs(y))} = ${fixed(s, 4)}`;
  return el('details', {}, say(el('summary'), 'event.how'), p('event.howText'), el('ol', { className: 'sums' }, ...[row('E', a.energyGeV, b.energyGeV, energy), ...['x', 'y', 'z'].map((k, i) => row(`P${k}`, a.pGeVc[i], b.pGeVc[i], P[i])), `m² = E² − (Px² + Py² + Pz²) = ${fixed(square, 4)}`, `m = √m² = ${fixed(mass, 4)} GeV`].map(textContent => el('li', { textContent }))));
}
const look = (key, view) => say(el('button', { type: 'button', className: 'btn', onclick: () => { closePanels(true); document.querySelector(`#views [data-view=${view}]`).click(); } }), key);

/** Builds the panel once the data are there. Returns a function that shows one event. chosen(id) is called when somebody picks another one */
export async function open(box, ids, signal, chosen) {
  const sample = await loadSample(ids, signal); signal.throwIfAborted();
  const pick = el('select', { id: 'eventPick' }), groups = GROUPS.map(([from, to], i) => { const g = el('optgroup', {}, ...sample.slice(i*4, i*4+4).map(e => el('option', { value: e.id, textContent: `${fixed(e.massPublishedGeV, 3)} GeV, ${e.event}` }))), name = () => { g.label = t('event.range', { from, to }); }; name(); return [g, name]; });
  pick.append(...groups.map(g => g[0])); const off = onLocaleChange(() => groups.forEach(g => g[1]())); signal.addEventListener('abort', off);
  const label = say(el('label'), 'event.pick'); label.htmlFor = 'eventPick'; const now = el('div', { id: 'event' });
  const show = id => {
    const e = sample.find(v => v.id === id), s = pairSums(...e.muons); pick.value = id; now.dataset.event = id;
    now.replaceChildren(picture(e), p('event.pictureText', undefined, 'sub'), table(e), el('dl', { className: 'mass' }, ...value('event.massPublished', 'published', raw(e.massPublishedGeV)), ...value('event.massOwn', 'calculated', fixed(s.mass, 6)), ...value('event.massDifference', 'calculated', fixed(s.mass-e.massPublishedGeV, 6))),
      p('event.differenceText', undefined, 'sub'), sums(e, s), p('event.from', { run: e.run, event: e.event, row: e.sourceRow }, 'sub'));
  };
  pick.onchange = () => { chosen(pick.value); show(pick.value); say($('status'), 'event.changed', { event: sample.find(e => e.id === pick.value).event }); };
  box.replaceChildren(p('event.scope'), label, pick, now, say(el('h3'), 'event.where'), p('event.whereText'), el('div', { className: 'acts' }, look('event.toTracker', 'tracker'), look('event.toMuons', 'muonChambers')), p('event.limits'),
    el('p', { className: 'sub' }, link(RECORD, 'event.record'), ' ', say(el('span'), 'event.credit')), el('p', { className: 'sub' }, link('https://opendata.cern.ch/visualise/events/CMS', 'event.ispy'), ' ', say(el('span'), 'event.ispyText')));
  return show;
}
