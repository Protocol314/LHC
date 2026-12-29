// The card of the guided tour. It stands where the card "Inside the injectors" stands, and only one of the two is open
import { $, el } from '../shared/js/util.js';
import { say } from '../shared/js/i18n.js';
import { giveBack } from '../shared/js/keys.js';
import { cover, dock, wake } from './view.js';
import { GUIDE, progress } from './guide.js';

const button = (key, onclick) => say(el('button', { type: 'button', className: 'btn', onclick }), key);
let host, opener = null; const ui = {};
const tour = progress((step, moment) => { draw(step); host.show(step, moment); });
export const touring = () => tour.open;

/** host: show(step, moment) moves the view and the simulation, left() is called when the card closes */
export function setupGuide(h) {
  host = h; const card = $('guide'); say(card, 'guide.title', undefined, 'tLabel');
  const x = say(el('button', { type: 'button', className: 'x', onclick: endGuide }), 'guide.end');
  ui.step = el('p', { className: 'at' }); ui.name = el('h2'); ui.q = el('p'); ui.a = el('p'); ui.more = el('details', {}, say(el('summary'), 'guide.answer'), ui.a); ui.moments = el('div', { className: 'moments', role: 'group' }); ui.values = el('dl'); ui.live = el('div', { role: 'status' }, ui.name, ui.q);
  ui.prev = button('guide.prev', () => { tour.back(); }); ui.next = button('guide.next', () => { tour.next(); if (ui.next.disabled) ui.again.focus(); }); ui.again = button('guide.again', () => tour.again()); ui.next.classList.add('go');
  card.replaceChildren(el('div', { className: 'head' }, ui.step, x), el('div', { className: 'page' }, ui.live, ui.moments, ui.values, ui.more, el('div', { className: 'pick three' }, ui.prev, ui.next, ui.again)));
  new ResizeObserver(place).observe($('view')); new ResizeObserver(place).observe(card);
}
function place() { if (tour.open) dock($('guide')); }
function draw(step) {
  const i = GUIDE.indexOf(step), k = `guide.${step.id}`, fresh = ui.shown !== step; $('guide').hidden = false; wake();
  if (fresh) {
    ui.shown = step; say(ui.step, 'guide.step', { i: i+1 }); say(ui.name, `${k}.name`); say(ui.q, `${k}.q`); say(ui.a, `${k}.a`); ui.more.open = false; $('guide').scrollTop = 0;
    ui.values.replaceChildren(...(step.values ?? []).flatMap(() => [el('dt'), el('dd')])); ui.values.hidden = !step.values;
    ui.moments.hidden = step.moments.length < 2; ui.moments.replaceChildren(...step.moments.length < 2 ? [] : step.moments.map((m, j) => say(el('button', { type: 'button', className: 'btn', onclick: () => tour.go(j) }), `guide.at.${m.at}`, m.n && { n: m.n })));
  }
  [...ui.moments.children].forEach((b, j) => b.setAttribute('aria-pressed', j === tour.moment)); ui.prev.disabled = i === 0; ui.next.disabled = i === GUIDE.length-1; place();
}
export function startGuide(from = document.activeElement) { opener = from; ui.shown = null; tour.start(); ui.next.focus({ preventScroll: true }); }
/** Readings of this moment, see values in guide.js */
export function showValues(list) { (ui.shown.values ?? []).forEach((v, i) => list[v].forEach((text, k) => { const n = ui.values.children[2*i+k]; if (n.textContent !== text) n.textContent = text; })); }
/** Close the card. The view and the simulation stay where they are, and the simulation stays stopped */
export function endGuide() { if (!tour.open) return; tour.end(); giveBack($('guide'), opener, $('c')); $('guide').hidden = true; cover(0, 0); host.left(); wake(); }
