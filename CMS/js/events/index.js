// "Real events" in the right panel of the CMS page. The panel and the data are fetched when somebody asks for them
import { $, el } from '../../../shared/js/util.js';
import { setMode } from '../../../shared/js/state.js';
import { say } from '../../../shared/js/i18n.js';
import { giveBack } from '../../../shared/js/keys.js';
import { IDS } from './ids.js';

const button = (key, onclick) => say(el('button', { type: 'button', className: 'btn', onclick }), key), ui = {};
let phase = 'idle', turn = 0, abort = null, wanted = null, opener = null, tries = 0;
/* idle: only the button. loading: can be cancelled. ready: the event. unavailable: the reason and a second try */
function enter(next) {
  phase = next; ui.open.hidden = next !== 'idle'; ui.head.hidden = next === 'idle'; ui.wait.hidden = next !== 'loading'; ui.fault.hidden = next !== 'unavailable'; ui.body.hidden = next !== 'ready'; ui.section.dataset.phase = next;
  say(ui.end, next === 'loading' ? 'event.cancel' : 'event.end'); if (next !== 'idle') say($('status'), `event.${next}`);
}
async function load() {
  const mine = ++turn; abort = new AbortController(); enter('loading');
  try {
    const panel = await (tries ? import(`./panel.js?try=${tries}`) : import('./panel.js')), show = await panel.open(ui.body, IDS, abort.signal, id => { wanted = id; });
    if (mine !== turn) return; ui.show = show; show(wanted); enter('ready'); ui.section.scrollIntoView();
  } catch (e) { if (mine !== turn) return; tries++; console.warn('The events could not be loaded', e); enter('unavailable'); } // an answer that comes after the end counts for nothing
}
/** why: see setMode in state.js */
function end(why) { const held = ui.section.contains(document.activeElement); turn++; abort?.abort(); abort = wanted = ui.show = null; ui.body.replaceChildren(); enter('idle'); if (why === 'close') { say($('status'), 'event.ended'); if (held) giveBack(ui.section, opener ?? ui.open, ui.open); } }

/** Opens one of the twelve events. from: the button that was pressed, null for an address */
function open(id, from = null) {
  if (!IDS.includes(id)) return; opener = from; wanted = id; setMode('event', end);
  if (phase === 'ready') ui.show(id); else if (phase !== 'loading') load();
  if (from) { ui.end.focus(); return; } const b = document.querySelector('#toggles [data-p=right]'); if (b.offsetParent && b.ariaExpanded !== 'true') b.click(); ui.section.scrollIntoView();
}
function setup() {
  ui.section = el('section', { id: 'events' }, say(el('h2'), 'event.title'), say(el('p', { className: 'sub' }), 'event.intro'),
    ui.open = button('event.open', () => open(IDS[0], ui.open)),
    ui.head = el('div', { className: 'head' }, say(el('span', { className: 'badge' }), 'event.badge'), ui.end = button('event.end', () => setMode('none'))),
    ui.wait = say(el('p'), 'event.loading'), ui.fault = el('div', {}, say(el('p'), 'event.unavailable'), button('event.retry', () => { load(); ui.end.focus(); })), ui.body = el('div'));
  enter('idle'); $('lessons').after(ui.section);
}
/** What the shared code needs: see events in shared/js/site.js */
export const events = { ids: IDS, setup, open, current: () => wanted };
