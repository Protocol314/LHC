// "Share this scene": the address, a copy of it, and what it does not keep. Also the line that tells about an address that could not be used
import { el } from './util.js';
import { say } from './i18n.js';

/** address(): the part after '#'. Called when the button is pressed, so everything belongs to one moment */
export function shareBox(address) {
  const field = say(el('input', { type: 'text', readOnly: true, onfocus: () => field.select() }), 'share.address', undefined, 'tLabel'), state = el('span', { role: 'status' }), box = el('div', { className: 'share', hidden: true }, field, state, say(el('p', { className: 'sub' }), 'share.limits'));
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) box.append(say(el('p', { className: 'sub' }), 'share.local'));
  const b = say(el('button', { type: 'button', className: 'btn' }), 'share.button'); b.onclick = async () => {
    field.value = `${location.origin}${location.pathname}#${address()}`; box.hidden = false; let done = false; try { await navigator.clipboard.writeText(field.value); done = true; } catch { /* not allowed here. The address can be copied from the field */ }
    say(state, done ? 'share.copied' : 'share.copy'); if (!done) field.focus();
  };
  return [el('div', { className: 'acts' }, b), box];
}
let line = null;
export function notice(key) {
  line?.remove(); line = null; if (key) line = el('div', { id: 'notice' }, say(el('p', { role: 'alert' }), key), say(el('button', { type: 'button', className: 'btn', onclick: () => { line.remove(); line = null; } }), 'ui.close')); if (line) document.body.append(line);
}
