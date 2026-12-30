// Depth section: a strip at the bottom of the view with the height of the ground and of every machine. It shows the LHC unrolled, or the machines before it side by side
import { $, el, max } from '../shared/js/util.js';
import { say, t, num } from '../shared/js/i18n.js';
import { proof } from '../shared/js/evidence.js';
import { cover, wake } from './view.js';
import { SITE_OF } from './text.js';
import { RING, POINTS, MACHINES, shareAt, span } from './terrain.js';

const NS = 'http://www.w3.org/2000/svg', H = 100, box = $('section'), toggle = $('depth'), at = [...MACHINES.map(m => m.key)]; let host, tab = 'ring', shown = null, mark, columns = {}, tabs = [];
/* Lines in a picture that is stretched to the width of its place. Heights are metres above sea level */
function drawing(width, [lo, hi], shapes) {
  const s = document.createElementNS(NS, 'svg'), y = v => ((hi-v)/(hi-lo)*H).toFixed(2); s.setAttribute('viewBox', `0 0 ${width} ${H}`); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
  for (const [cls, points, closed] of shapes) { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); p.setAttribute('d', `M${points.map(([x, v]) => `${(+x).toFixed(2)} ${y(v)}`).join('L')}${closed ? `L${points.at(-1)[0]} ${H}L${points[0][0]} ${H}Z` : ''}`); s.append(p); }
  return s;
}
const grid = ([lo, hi], step) => { const g = el('div', { className: 'heights', ariaHidden: 'true' }); scale.replaceChildren(g); for (let v = lo; v <= hi; v += step) { const n = el('span', { textContent: num(v) }); n.style.top = `${(hi-v)/(hi-lo)*100}%`; g.append(n); } };
/* The words for a depth. Less than 3 m counts as ground level */
const depthOf = ({ from, to }) => to < 3 ? ['section.surface'] : to-from < 3 ? ['section.about', { n: num(to) }] : ['section.range', { a: num(from), b: num(to) }];
function drawRing() {
  const limits = span([RING], 100), n = RING.length-1, line = k => RING.map((p, i) => [i/n*1000, p[k]]), plot = el('div', { className: 'plot' }, drawing(1000, limits, [['ground', line(1), true], ['soil', line(1)], ['beam', line(0)], ...POINTS.map(p => ['shaft', [[p.share*1000, p.ground], [p.share*1000, p.beam]]])]));
  grid(limits, 100); mark = el('i', { className: 'here' }); plot.append(mark); const names = el('div', { className: 'names' }); columns = {};
  for (const p of POINTS) { const b = el('button', { type: 'button', onclick: () => host.go(p.key) }, say(el('b'), 'section.point', { n: p.n, name: `@place.${SITE_OF[p.key]}.name` }), say(el('small'), 'section.deep', { n: num(p.depth) })); b.style.left = `${p.share*100}%`; names.append(b); columns[p.key] = b; }
  return el('div', { className: 'unrolled' }, plot, names);
}
function drawMachines() {
  const limits = span(MACHINES.map(m => m.line), 50), row = el('div', { className: 'columns' }); grid(limits, 50); columns = {}; mark = null;
  for (const m of MACHINES) {
    const n = m.line.length-1, line = k => m.line.map((p, i) => [i/n*100, p[k]]), b = el('button', { type: 'button', onclick: () => host.go(m.key) }, drawing(100, limits, [['ground', line(1), true], ['soil', line(1)], ['beam', line(0)]]), say(el('b'), `section.name.${m.key}`), say(el('small'), ...depthOf(m)));
    row.append(b); columns[m.key] = b;
  }
  return row;
}
const body = el('div', { className: 'chart' }), scale = el('div', { className: 'scale' });
function show(which) { tab = which; for (const b of tabs) b.setAttribute('aria-pressed', b.dataset.tab === tab); body.replaceChildren(tab === 'ring' ? drawRing() : drawMachines()); body.scrollLeft = 0; shown = null; wake(); }
/** host: go(key) goes to a view */
export function setupSection(h) {
  host = h; tabs = ['ring', 'machines'].map(k => { const b = say(el('button', { type: 'button', onclick: () => show(k) }), `section.${k}`); b.dataset.tab = k; return b; }); say(box, 'section.title', undefined, 'tLabel'); const [chip, note] = proof('section.ground', 'p');
  box.append(el('div', { className: 'head' }, el('div', { className: 'tabs', role: 'group' }, ...tabs), el('p', { className: 'sub' }, say(el('span'), 'section.axis'), ' ', chip), say(el('button', { type: 'button', className: 'x', textContent: '×', onclick: () => { openSection(false); toggle.focus({ preventScroll: true }); } }), 'section.close', undefined, 'tLabel')), note, el('div', { className: 'chartrow' }, scale, body));
  toggle.onclick = () => openSection(box.hidden); new ResizeObserver(() => cover(0, box.offsetHeight, 'section')).observe(box);
}
export const sectionOpen = () => !box.hidden;
export function openSection(on) { if (on === !box.hidden) return; box.hidden = !on; toggle.setAttribute('aria-pressed', on); const refit = host.fits(); if (on) show(at.includes(host.key()) || !/^(site|point)\d$/.test(host.key()) && host.high() ? 'machines' : 'ring'); cover(0, on ? box.offsetHeight : 0, 'section'); if (refit) host.refit(); wake(); }
/** Once per picture: the selected place stands out, and a line shows where in the ring the view is */
export function stepSection(target, key, near) {
  if (box.hidden) return; if (key !== shown) {
    const other = at.includes(key) ? 'machines' : /^(site|point)\d$/.test(key) || near ? 'ring' : tab; if (shown !== null && other !== tab) show(other); shown = key;
    for (const [k, b] of Object.entries(columns)) { const on = k === key || k === near; b.classList.toggle('on', on); if (on) { b.setAttribute('aria-current', 'true'); if (body.scrollWidth > body.clientWidth) body.scrollLeft = max(0, b.offsetLeft-body.clientWidth/2); } else b.removeAttribute('aria-current'); }
  }
  if (mark) { const [share, away] = shareAt(target.x, target.z); mark.hidden = away > 400; mark.style.left = `${share*100}%`; }
}
