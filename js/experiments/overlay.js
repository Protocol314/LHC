// What a scene of the catalog adds while it is selected: marks and names on the map, and a lesson in the panel. Everything is made when it is chosen and taken away after it
import * as THREE from 'three';
import { $, el } from '../../shared/js/util.js';
import { say } from '../../shared/js/i18n.js';
import { proof } from '../../shared/js/evidence.js';
import { scene } from '../view.js';
import { POINT, at } from '../ring.js';
import { strip, line } from '../lines.js';
import { HALL, markArea } from '../areas.js';
import { LINES } from '../area-data.js';
import { SCENES } from '../text.js';
import { resolveLhcf } from './catalog.js';

const V = p => new THREE.Vector3(p.x, p.y ?? 0, p.z), IP = V(at(POINT(1))), ACCENT = 0xe0924a, node = ([x, y, z]) => new THREE.Vector3(x, y, z);
/* A round mark with a fixed size on the screen, so that it says nothing about the size of the experiment */
function dot(p, size, color) {
  const m = new THREE.PointsMaterial({ size, color, sizeAttenuation: false, depthTest: false, transparent: true, toneMapped: false });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_particle_fragment>', 'if (length(gl_PointCoord-.5) > .5) discard;'); };
  const o = new THREE.Points(new THREE.BufferGeometry().setFromPoints([p]), m); o.renderOrder = 6; o.frustumCulled = false; return o;
}
const KINDS = {
  lhcf: {
    frame: () => [IP, V(resolveLhcf(1)), V(resolveLhcf(-1))],
    build({ anchor: { sign, distanceM: d } }) {
      const way = [0, .25, .5, .75, 1].map(f => ({ ...at(POINT(1)+sign*d*f), y: 0, s: d*f })), dashes = line(strip(way), { color: ACCENT, width: 3, dash: 14, over: true, order: 5 });
      return [dashes, dot(IP, 7, 0xe8ecef), dot(V(resolveLhcf(sign)), 12, ACCENT), dot(V(resolveLhcf(-sign)), 7, 0x9aa5ad)];
    },
    names: e => [['ipHere', IP, null, m => m <= .9], [e.titleKey, V(resolveLhcf(e.anchor.sign))], ...SCENES.filter(o => o.experiment === 'lhcf' && o !== e).map(o => [o.titleKey, V(resolveLhcf(o.anchor.sign)), o.id])],
    lesson: lhcfLesson,
  },
  awake: { frame: e => [HALL[e.anchor.hall], ...LINES[e.anchor.line].map(node)], build: e => { markArea(e.anchor.line); return [dot(HALL[e.anchor.hall], 12, ACCENT)]; }, end: () => markArea(null), names: e => [['awakeLine', node(LINES[e.anchor.line][9])]], lesson: awakeLesson },
};
export const sceneOf = id => SCENES.find(e => e.id === id);
/** Points that the first view of a scene has to hold */
export const framing = e => KINDS[e.experiment].frame(e);

/* ---------- drawings ---------- */
const NS = 'http://www.w3.org/2000/svg', svg = (tag, a = {}, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); n.append(...kids); return n; };
const word = (key, x, y, anchor = 'middle', cls = '') => say(svg('text', { x, y, 'text-anchor': anchor, class: cls }), key), tip = (x, y, dx, dy, cls) => svg('path', { d: `M${x} ${y}L${x-9*dx-4*dy} ${y-9*dy+4*dx}L${x-9*dx+4*dy} ${y-9*dy-4*dx}z`, class: `tip ${cls}` });
const picture = (label, h, ...kids) => say(svg('svg', { viewBox: `0 0 280 ${h}`, role: 'img' }, ...kids), label, undefined, 'tLabel');
/* The way from the collision to the detector. For the other side the picture is turned round, the words are not */
function lhcfPicture(sign) {
  const X = x => sign > 0 ? x : 280-x, near = sign > 0 ? 'start' : 'end', far = sign > 0 ? 'end' : 'start', d = Math.hypot(150, 34);
  return picture('experiment.lhcf.picture', 150,
    svg('path', { d: `M${X(18)} 78H${X(104)}L${X(254)} 44`, class: 'beam' }), tip(X(254), 44, sign*150/d, -34/d, 'beam'), svg('path', { d: `M${X(18)} 82H${X(236)}`, class: 'neutral' }), tip(X(246), 82, sign, 0, 'neutral'),
    svg('rect', { x: X(sign > 0 ? 84 : 122), y: 62, width: 38, height: 36, class: 'box' }), svg('rect', { x: X(sign > 0 ? 248 : 262), y: 66, width: 14, height: 32, class: 'box' }), svg('circle', { cx: X(18), cy: 80, r: 5, class: 'spot' }),
    word('experiment.lhcf.collision', X(8), 58, near), word('experiment.lhcf.magnet', X(103), 114), word('experiment.lhcf.protons', X(176), 34, 'middle', 'beam'), word('experiment.lhcf.neutral', X(180), 98, 'middle', 'neutral'), svg('text', { x: X(272), y: 114, 'text-anchor': far }, 'LHCf'),
    svg('path', { d: `M${X(18)} 126v10M${X(255)} 126v10M${X(18)} 131H${X(255)}`, class: 'size' }), svg('text', { x: 137, y: 147, 'text-anchor': 'middle' }, '140 m'));
}
/* Three moments in the plasma: the bunch arrives, it leaves a wave behind, electrons ride the wave */
function awakePicture(step) {
  const at = [24, 178, 214][step], from = 48, to = at-18, wave = step ? `M${Array.from({ length: 61 }, (_, i) => { const x = from+(to-from)*i/60; return `${x.toFixed(1)} ${(62+13*Math.sin((to-x)/32*2*Math.PI)).toFixed(1)}`; }).join('L')}` : '', out = [];
  out.push(svg('rect', { x: 40, y: 38, width: 204, height: 48, class: 'box' }), svg('path', { d: 'M40 24v8M244 24v8M40 28H244', class: 'size' }), word('experiment.awake.cell', 142, 18)); if (step) out.push(svg('path', { d: wave, class: 'wave' }), word('experiment.awake.wave', 110, 102, 'middle', 'wave'));
  out.push(svg('ellipse', { cx: at, cy: 62, rx: 13, ry: 7, class: 'protons' }), svg('path', { d: `M${at+13} 62h12`, class: 'beam' }), tip(at+32, 62, 1, 0, 'beam'), svg('text', { x: at, y: 80, 'text-anchor': 'middle', class: 'beam' }, 'p⁺'));
  if (step === 2) out.push(svg('circle', { cx: 124, cy: 62, r: 4, class: 'electron' }), svg('path', { d: 'M128 62h14', class: 'neutral' }), tip(150, 62, 1, 0, 'neutral'), svg('text', { x: 124, y: 52, 'text-anchor': 'middle', class: 'neutral' }, 'e⁻'));
  return picture(`experiment.awake.step.${step}`, 108, ...out);
}

/* ---------- lessons ---------- */
const p = (key, cls = '', params) => say(el('p', { className: cls }), key, params), press = (key, onclick) => say(el('button', { type: 'button', className: 'btn', onclick }), key);
/** A question with answers to choose from. question: its key, <head>.q. answers: [end of the key, is it right?]. again: what helps after a wrong answer */
function ask(question, answers, again) {
  const key = question.slice(0, -2), reply = el('div'), box = el('div', { className: 'pick' }), q = p(question, 'q'); reply.setAttribute('role', 'status'); box.setAttribute('role', 'group'); say(box, question, undefined, 'tLabel');
  for (const [id, right] of answers) { const b = press(`${key}.${id}`, () => { for (const n of box.children) n.setAttribute('aria-pressed', n === b); reply.replaceChildren(p(`${key}.${right ? 'yes' : 'no'}`), ...right || !again ? [] : [again()]); }); b.setAttribute('aria-pressed', false); box.append(b); }
  return [q, box, reply];
}
/* Under each drawing: that it is a sketch, and why */
const caption = (key, id) => { const [chip, note] = proof(id, 'p'), c = p(key, 'sub'); return [el('div', {}, c, chip), note]; };
function lhcfLesson(e) {
  return [lhcfPicture(e.anchor.sign), ...caption('experiment.lhcf.caption', e.drawing), ...ask('experiment.lhcf.ask.q', [['bend', false], ['straight', true]]), ...['why', 'both'].map(k => el('details', {}, say(el('summary'), `experiment.lhcf.${k}.q`), p(`experiment.lhcf.${k}.a`)))];
}
function awakeLesson(e) {
  let step = 0; const box = el('div'), text = el('p'), count = el('p', { className: 'sub' }), live = el('div', {}, count, text), back = press('experiment.awake.back', () => go(step-1)), next = press('experiment.awake.next', () => go(step+1)); live.setAttribute('role', 'status');
  const go = i => { step = i; box.replaceChildren(awakePicture(i)); say(count, 'experiment.awake.count', { i: i+1, n: 3 }); say(text, `experiment.awake.step.${i}`); const at = document.activeElement; back.disabled = i === 0; next.disabled = i === 2; if (at === back && i === 0) next.focus(); if (at === next && i === 2) back.focus(); }; go(0);
  const again = i => () => press(`experiment.awake.again.${i}`, () => { go(i); box.scrollIntoView({ block: 'nearest' }); });
  return [box, live, el('div', { className: 'pick' }, back, next), ...caption('experiment.awake.caption', e.drawing), ...ask('experiment.awake.wave_.q', [['protons', true], ['electrons', false]], again(1)), ...ask('experiment.awake.gain.q', [['protons', false], ['electrons', true]], again(2))];
}

/* ---------- selection ---------- */
let shown = null, parts = [];
/** Show what belongs to this scene, or nothing. names(list): puts names on the map, [text, place, scene behind it, when to show it] */
export function showExperiment(id, names) {
  const e = sceneOf(id) ?? null; if (e?.id === shown?.id) return;
  if (shown) { for (const o of parts) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); } parts = []; KINDS[shown.experiment].end?.(); $('experiment').replaceChildren(); }
  shown = e; names(e ? KINDS[e.experiment].names(e) : []); $('experiment').hidden = !e; if (!e) return; const kind = KINDS[e.experiment];
  parts = kind.build(e); scene.add(...parts); $('experiment').replaceChildren(say(el('h2'), e.lessonKey), ...kind.lesson(e));
}
/** For tests: how many things the scene has added */
export const added = () => parts.length;
