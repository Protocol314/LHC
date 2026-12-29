// Small drawings next to the text of a signal
import { say } from '../i18n.js';

const NS = 'http://www.w3.org/2000/svg', node = (tag, a = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); n.append(...kids); return n; };
/* A chamber filled with gas, seen from the side. The track frees electrons along its way, and these drift to the nearer end plate */
function drift() {
  const s = say(node('svg', { viewBox: '0 0 256 118', role: 'img' }), 'demo.drift.name', undefined, 'tLabel'), line = (x1, y1, x2, y2, c) => s.append(node('line', { x1, y1, x2, y2, class: c }));
  s.append(node('rect', { x: 14, y: 20, width: 228, height: 74, class: 'gas' })); for (const x of [14, 242]) line(x, 16, x, 98, 'plate'); line(128, 20, 128, 94, 'middle');
  line(140, 94, 218, 20, 'track'); for (let i = 0; i < 5; i++) { const x = 151+i*14, y = 94-(x-140)*74/78; s.append(node('circle', { cx: x, cy: y, r: 2.6, class: 'free' })); line(x+5, y, 232, y, 'way'); s.append(node('path', { d: `M238 ${y}l-7 -3v6z`, class: 'free' })); }
  for (const [x, y, key, a] of [[242, 11, 'plate', 'end'], [128, 11, 'middle', 'middle'], [128, 111, 'electrons', 'middle']]) s.append(say(node('text', { x, y, 'text-anchor': a }), `demo.drift.${key}`)); return s;
}
export const figure = name => ({ drift })[name]();
