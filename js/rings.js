// The three large rings next to perfect circles: a dashed circle, a line across it, and a legend with diameter and circumference
import { $, el, PI, sin, cos, max, min } from '../shared/js/util.js';
import { num, say } from '../shared/js/i18n.js';
import { scene } from './view.js';
import { C, RADIUS } from './ring.js';
import { SPS, PS, height } from './survey.js';
import { strip, line } from './lines.js';

/* Name, circumference and centre [x, z]. The circles of SPS and PS lie in the slope of their machine */
const middle = m => { const p = Array.from({ length: 721 }, (_, i) => m.at(i*m.L/721)), mid = k => (max(...p.map(q => q[k]))+min(...p.map(q => q[k])))/2; return [mid('x'), mid('z')]; };
const RINGS = [['LHC', C, [0, 0]], ['SPS', SPS.L, middle(SPS), SPS.H], ['PS', PS.L, middle(PS), PS.H]], DASHES = [166, 100, 16];

const lines = RINGS.map(([, L, [x, z], H], i) => {
  const r = L/2/PI, spot = (dx, dz) => ({ x: x+dx, y: H ? height(x+dx, z+dz, H) : 0, z: z+dz });
  const round = strip(Array.from({ length: 721 }, (_, k) => { const a = 2*PI*k/720; return { ...spot(r*sin(a), -r*cos(a)), s: r*a, hx: cos(a), hz: sin(a) }; }));
  return [line(round, { color: 0xe8eaeb, width: 1.5, dash: L/DASHES[i], order: 3, over: true }), line(strip([-1, 0, 1].map(e => ({ ...spot(r*e, 0), s: r*(e+1), hx: 1, hz: 0 }))), { color: 0xe0924a, width: 1.5, order: 3, over: true })];
});
for (const m of lines.flat()) { m.visible = false; scene.add(m); }

const legend = $('rings'), metres = v => say(el('td'), 'rings.metres', { n: num(Math.round(v)) });
legend.tBodies[0].append(...RINGS.map(([name, L]) => { const r = el('tr'), h = el('th', { scope: 'row', textContent: name }); r.append(h, metres(L/PI), metres(L)); return r; }));
say($('circle'), 'panel.circleNote', { min: num(RADIUS.min), max: num(RADIUS.max) });

/** all: every circle with its diameter and the legend. one: only the circle of the LHC, for the guided tour */
let all = false, one = false, far = true;
const draw = () => lines.forEach(([round, across], i) => { round.visible = far && (all || one && !i); across.visible = far && all; });
export function showRings(...now) { [all, one] = now; draw(); legend.hidden = $('circle').hidden = !all; }

/** Close up, inside a tunnel or a hall, the lines go. Returns the places the legend and the switches take in the view, as rows of the height of a label: [middle x, middle y, width]. Measured again only when the view changes */
let key = '', rows = [];
export function stepRings(mpp, now) {
  if (far !== mpp > .1) { far = !far; draw(); }
  if (legend.hidden) return []; if (now === key) return rows; key = now;
  /* the two switches as well: on a narrow screen they stand above the legend */
  return rows = [legend, $('layers')].flatMap(({ offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h }) => w ? Array.from({ length: Math.ceil(h/26) }, (_, i) => [x+w/2, min(y+13+26*i, y+h-13), w]) : []);
}
