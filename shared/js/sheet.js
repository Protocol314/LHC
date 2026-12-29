// Panels on narrow screens. One at a time, as a sheet at the bottom: half of the height, so that the model stays in sight, or nearly all of it
import { $, el } from './util.js';
import { say } from './i18n.js';

/** buttons: they open the panel named by data-p. opened(button or null) is called after every change */
export function sheets(buttons, opened = () => {}) {
  const narrow = matchMedia('(max-width:1000px)'), heads = new Map(); let now = null;
  for (const id of new Set(buttons.map(b => b.dataset.p))) {
    const title = el('b'), more = say(el('button', { type: 'button', className: 'btn', ariaExpanded: 'false' }), 'ui.more'); more.setAttribute('aria-controls', id);
    more.onclick = () => size(id, !$(id).classList.contains('full')); $(id).prepend(el('div', { className: 'grip' }, title, more, say(el('button', { type: 'button', className: 'btn', onclick: () => { const b = now; close(); b?.focus(); } }), 'ui.close'))); heads.set(id, [title, more]);
  }
  function size(id, full) { $(id).classList.toggle('full', full); const [, more] = heads.get(id); more.ariaExpanded = String(full); say(more, full ? 'ui.less' : 'ui.more'); }
  function set(b) {
    if (now) { now.ariaExpanded = 'false'; $(now.dataset.p).classList.remove('open'); size(now.dataset.p, false); } now = b;
    if (b) { const id = b.dataset.p; b.ariaExpanded = 'true'; $(id).classList.add('open'); $(id).scrollTop = 0; say(heads.get(id)[0], b.dataset.t); } opened(now);
  }
  const close = () => { if (!now) return false; set(null); return true; };
  for (const b of buttons) b.onclick = () => set(now === b ? null : b);
  narrow.addEventListener('change', close); $('views').addEventListener('focusin', e => e.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })); // the row of views scrolls on narrow screens, and a button cut off at its end comes in whole
  return { close, get open() { return now; } };
}
