// Entry point of the ring page: selection, views, labels, panels and the frame loop
import * as THREE from 'three';
import { $, el, min, max, hypot } from '../shared/js/util.js';
import { renderer, scene, camera, controls, canvas, state, wake, unit, metresPerPixel, view, fit, resize, flyTo, flying, stopFlight, stepFlight, draw, calm } from './view.js';
import { POINT, LHCB, RADIUS, ring, at } from './ring.js';
import { tunnel, ringLine, circleLine, SPOT } from './machine.js';
import { setLineSize } from './lines.js';
import { STAGES, MODES, SPURS, cycle, machine, goTo, hits, stepBeams } from './beams.js';
import { groups, PARTS, stepTracks } from './previews.js';
import { PAGES, DETECTORS, PLACES, place } from './text.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), spot = { atlas: POINT(1), alice: POINT(2), cms: POINT(5), lhcb: LHCB };
const num = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
/* World position from path position, distance outward, height and distance along the beam */
const from = (s, out, up = 0, on = 0) => { const p = at(s); return V(p.x+p.ox*out+p.hx*on, up, p.z+p.oz*out+p.hz*on); };

/* ---------- views ---------- */
const HOME = { ring: [0, 11500, 13500], above: [0, 19000, 1] };
/* target offset [out, up, on] and camera offset [out, up, on] in metres */
const CLOSE = { atlas: [[0, -4, 0], [47, 36, 52]], alice: [[0, -2.5, 4], [36, 26, 27]], cms: [[0, -2.4, 0], [31, 23, 27]], lhcb: [[0, -1, 9], [36, 16, -12]], tunnel: [[-.4, -.1, -1], [-9, 4.2, -7]] };
const VIEWS = [['ring', 'Ring'], ['above', 'From above'], ['tunnel', 'Tunnel'], ['atlas', 'ATLAS'], ['alice', 'ALICE'], ['cms', 'CMS'], ['lhcb', 'LHCb']];
/* Camera position and target that show the whole ring from this direction, with room for the labels on every side.
   Perspective pushes the ring down and makes the near side larger, so the place is found by projecting the ring */
const probe = new THREE.PerspectiveCamera(), outline = ring.filter((_, i) => i%40 === 0).map(p => V(p.x, 0, p.z));
function ringPose(direction) {
  const dir = V(...direction).normalize(), { w, h } = view, top = min(74, max(52, h*.12)), bottom = top+(h < 400 ? 6 : 15), side = min(125, w*.18), t = V(0, 0, 0), p = V(0, 0, 0); let d = 20000;
  probe.fov = camera.fov; probe.aspect = w/h; probe.near = 1; probe.far = 1e5; probe.updateProjectionMatrix();
  for (let i = 0; i < 12; i++) {
    probe.position.copy(dir).multiplyScalar(d).add(t); probe.lookAt(t); probe.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of outline) { p.copy(q).project(probe); const x = (p.x+1)/2*w, y = (1-p.y)/2*h; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    const size = max((x1-x0)/(w-2*side), (y1-y0)/(h-top-bottom)), px = d*unit.value;
    t.x += ((x0+x1-w)/2)*px; t.z += ((y0+y1-(h+top-bottom))/2)*px/dir.y; d = min(controls.maxDistance, d*size);
  }
  return [dir.multiplyScalar(d).add(t), t];
}
function pose(key) {
  if (HOME[key]) return ringPose(HOME[key]);
  const k = fit();
  if (CLOSE[key]) { const s = spot[key] ?? SPOT, [t, c] = CLOSE[key], q = key === 'tunnel' ? min(k, 1.6) : k; return [from(s, t[0]+c[0]*q, t[1]+c[1]*q, t[2]+c[2]*q), from(s, ...t)]; }
  const s = POINT(place(key)[1]); return key === 'point6' ? [from(s, 900*k, 3000*k), from(s, -60)] : [from(s, 900*k, 1500*k), from(s, 0)];
}
let selected = 'ring';
export function select(key, move = true) {
  const known = key === 'above' ? 'ring' : key;
  if (move) { const [p, t] = pose(key); flyTo(p, t); }
  if (known !== selected || !$('info').querySelector('.shown')) { selected = known; showInfo(); }
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key)); history.replaceState(null, '', key === 'ring' ? location.pathname : '#'+key); wake();
}
const link = (id, text) => el('a', { className: 'btn go', href: PAGES[id], textContent: text });
/* All texts share one grid cell and only one is visible, so the panels keep the height of the longest text */
const stack = (box, items) => { box.classList.add('stack'); box.replaceChildren(...items); };
const showOnly = (box, i) => [...box.children].forEach((n, k) => { n.classList.toggle('shown', k === i); n.setAttribute('aria-hidden', k !== i); });
stack($('info'), PLACES.map(([key, , name, , text, facts]) => {
  const dl = el('dl'); for (const [k, v] of facts) dl.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
  const box = el('div', {}, el('h2', { textContent: name }), el('p', { textContent: text }), dl); if (!PAGES[key]) return box;
  const more = el('p', { className: 'sub' }, 'Other full models: '); for (const id of DETECTORS) if (id !== key) more.append(el('a', { href: PAGES[id], textContent: place(id)[2] }), ' ');
  box.append(link(key, `Open the full ${name} model`), more); return box;
}));
function showInfo() {
  const [key, , name] = place(selected); showOnly($('info'), PLACES.findIndex(p => p[0] === key));
  const go = $('go'); go.hidden = !PAGES[key]; if (PAGES[key]) { go.href = PAGES[key]; go.textContent = `Open full ${name} model`; }
  document.querySelectorAll('#points .row').forEach(r => { const on = r.dataset.key === key; r.classList.toggle('on', on); r.firstChild.setAttribute('aria-pressed', on); });
}
for (const [key, n, name, short] of PLACES) if (n) {
  const row = el('div', { className: 'row' }, el('button', { type: 'button', onclick: () => { select(key); closePanels(); } }, el('b', { textContent: `P${n}` }), name, el('small', { textContent: short }))); row.dataset.key = key; $('points').append(row);
}
for (const [key, name] of VIEWS) { const b = el('button', { type: 'button', textContent: name, onclick: () => select(key) }); b.dataset.key = key; $('views').append(b); }

/* ---------- experiment rectangles ---------- */
const WIDE = 300, marks = DETECTORS.map(id => {
  const n = place(id)[1], p = at(POINT(n)), g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, 528).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color: 0xe0924a, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-WIDE/2, 0, -264), V(WIDE/2, 0, -264), V(WIDE/2, 0, 264), V(-WIDE/2, 0, 264)]), new THREE.LineBasicMaterial({ color: 0xe0924a, transparent: true, depthWrite: false, toneMapped: false }));
  face.renderOrder = 1; edge.renderOrder = 2; g.add(face, edge); scene.add(g); return { id, p, g, face, edge };
});
let hover = null;
const ray = new THREE.Raycaster(), ground = new THREE.Plane(V(0, 1, 0), 0), hit = V(0, 0, 0);
function markAt(e) {
  if (metresPerPixel() < 1) return null;
  ray.setFromCamera(new THREE.Vector2(e.offsetX/view.w*2-1, 1-e.offsetY/view.h*2), camera); if (!ray.ray.intersectPlane(ground, hit)) return null;
  const pad = 10*metresPerPixel(); return marks.find(({ p }) => { const x = hit.x-p.x, z = hit.z-p.z; return Math.abs(x*p.ox+z*p.oz) < WIDE/2+pad && Math.abs(x*p.hx+z*p.hz) < 264+pad; })?.id ?? null;
}
const setHover = id => { if (id !== hover) { hover = id; canvas.style.cursor = id ? 'pointer' : ''; wake(); } };
let press = null;
canvas.addEventListener('pointerdown', e => { stopFlight(); press = [e.clientX, e.clientY]; });
canvas.addEventListener('wheel', () => stopFlight(), { passive: true });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) setHover(markAt(e)); });
canvas.addEventListener('pointerup', e => { if (press && hypot(e.clientX-press[0], e.clientY-press[1]) < 6) { const id = markAt(e); if (id) select(id); else closePanels(); } press = null; });

/* ---------- labels ---------- */
const labels = [], svg = 'http://www.w3.org/2000/svg';
function label(text, cls, position, { out, show, key, lead }) {
  const n = el(key ? 'button' : 'div', { className: 'lab '+cls, textContent: text }); if (key) { n.type = 'button'; n.onclick = () => select(key); } $('labels').append(n);
  const L = { n, position, out, show, lead, on: false }; if (lead) { L.line = document.createElementNS(svg, 'line'); L.dot = document.createElementNS(svg, 'circle'); L.dot.setAttribute('r', 3); $('overlay').append(L.line, L.dot); } labels.push(L);
}
for (const [key, n, name] of PLACES) if (n) { const d = DETECTORS.includes(key); label(d ? name : `P${n} ${name}`, d ? 'main' : 'small', from(POINT(n), d ? WIDE/2 : 0), { out: from(POINT(n), 900), key, show: m => m > (d ? .9 : 1.2) }); }
label('Beam 1 in', 'small fixed', from(SPURS.sps[0], 0, 0, SPURS.sps[1]), { out: from(SPURS.sps[0], 700, 0, SPURS.sps[1]), show: m => m > .9 && m < 14 });
label('Beam 2 in', 'small fixed', from(SPURS.sps[2], 0, 0, SPURS.sps[3]), { out: from(SPURS.sps[2], 700, 0, SPURS.sps[3]), show: m => m > .9 && m < 14 });
for (const id of DETECTORS) for (const [text, out, up, on] of PARTS[id]) label(text, 'fixed', from(spot[id], out, up, on), { lead: true, show: (m, near) => near === id && m < .2 });
for (const [text, out, up, on] of [['Dipole magnet', -.32, .32, -2.6], ['Helium supply line', .75, .2, -.3], ['Quadrupole magnet', -.32, .32, 2.2]]) label(text, 'fixed', from(SPOT, out, up, on), { lead: true, show: (m, near, d) => d < 60 && m < .05 });
const a = V(0, 0, 0), b = V(0, 0, 0);
function placeLabels(mpp, near) {
  const W = view.w, H = view.h, used = [], away = hypot(controls.target.x-at(SPOT).x, controls.target.z-at(SPOT).z), wanted = $('oLab').checked && !state.bare;
  for (const L of labels) {
    a.copy(L.position).project(camera); const x = (a.x+1)/2*W, y = (1-a.y)/2*H; let on = wanted && a.z < 1 && x > -40 && x < W+40 && y > -20 && y < H+20 && L.show(mpp, near, away) && !(L.lead && y < 50), X = x, Y = y;
    if (on) {
      if (!L.on) L.n.style.display = 'block'; L.w ??= L.n.offsetWidth; const w = L.w, h = 26;
      if (L.lead) Y = y-44; else { b.copy(L.out).project(camera); let dx = (b.x+1)/2*W-x, dy = (1-b.y)/2*H-y; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const r = 14+Math.abs(dx)*w/2+Math.abs(dy)*h/2; X += dx*r; Y += dy*r; }
      for (let t = 0; t < 6; t++) { const c = used.find(u => Math.abs(u[0]-X) < (u[2]+w)/2+4 && Math.abs(u[1]-Y) < h+3); if (!c) break; Y = c[1]+(L.lead || Y < c[1] ? -1 : 1)*(h+4); }
      X = min(W-w/2-4, max(w/2+4, X)); used.push([X, Y, w]); L.n.style.transform = `translate(${Math.round(X-w/2)}px,${Math.round(Y-h/2)}px)`;
      if (L.lead) { for (const [k, v] of [['x1', x], ['y1', y], ['x2', X], ['y2', Y+13]]) L.line.setAttribute(k, v.toFixed(1)); L.dot.setAttribute('cx', x.toFixed(1)); L.dot.setAttribute('cy', y.toFixed(1)); }
    }
    if (on !== L.on) { L.on = on; if (!on) L.n.style.display = 'none'; if (L.lead) L.line.style.display = L.dot.style.display = on ? '' : 'none'; }
  }
}
for (const L of labels) if (L.lead) L.line.style.display = L.dot.style.display = 'none';

/* ---------- simulated fill ---------- */
STAGES.forEach(([name, time], i) => $('stages').append(el('button', { type: 'button', onclick: () => goTo(i) }, name, el('small', { textContent: time }))));
stack($('stagetext'), STAGES.map(s => el('p', { textContent: s[4] })));
const setPlay = on => { state.playing = on; $('play').textContent = on ? 'Pause' : 'Play'; wake(); };
$('play').onclick = () => setPlay(!state.playing);
/* Energy and bunches over the whole fill. Every stage has the same width */
const draws = [['Energy', '6.8 TeV', m => m.energy/6800], ['Bunches', '2,500', m => m.bunches/2500]].map(([name, top, value]) => {
  const d = STAGES.flatMap((_, i) => Array.from({ length: 41 }, (_, k) => `${(i+k/40)*100} ${(38-34*value(machine(i, min(k/40, .9999)))).toFixed(1)}`)).join('L'), g = document.createElementNS(svg, 'svg'), p = document.createElementNS(svg, 'path');
  g.setAttribute('viewBox', '0 0 500 40'); g.setAttribute('preserveAspectRatio', 'none'); p.setAttribute('d', 'M'+d); g.append(p); return [el('span', {}, name, el('small', { textContent: `max ${top}` })), g];
});
const cursor = el('i'); $('plots').append(...draws.flat(), cursor);
/* Beam status, with the names used on the real LHC status screen */
const FLAGS = [['Global Beam Permit', m => m.stage < 3], ['Beam Presence', (m, b) => m.stage < 3 && m.n[b] > 0 || m.stage === 3 && m.bunches > 0], ['Moveable Devices Allowed In', m => m.stage === 2], ['Stable Beams', m => m.stage === 2]];
const flags = FLAGS.map(([name, test]) => { const cells = [0, 1].map(() => el('td', { textContent: 'false' })); $('flags').tBodies[0].append(el('tr', {}, el('th', { scope: 'row', textContent: name }), ...cells)); return { test, cells }; });
const put = (id, text) => { const n = $(id); if (n.textContent !== text) n.textContent = text; };
let shownStage = -1;
function readouts(mpp) {
  const c = cycle;
  if (shownStage !== c.stage) { [...$('stages').children].forEach((b, i) => b.setAttribute('aria-pressed', i === c.stage)); shownStage = c.stage; showOnly($('stagetext'), c.stage); put('modename', MODES[c.stage]); }
  $('plots').style.setProperty('--at', ((c.stage+c.t)/STAGES.length).toFixed(4));
  for (const { test, cells } of flags) cells.forEach((n, b) => { const on = `${test(c, b)}`; if (n.textContent !== on) n.textContent = on; n.className = on; });
  const energy = !c.energy ? 'No beam' : c.energy < 1000 ? `${num(c.energy)} GeV` : `${num(c.energy/1000, 2)} TeV`;
  put('rE', energy); put('rE1', energy); put('rV', c.energy ? num(c.speed*100, 7) : 'No beam'); put('rT', c.energy ? num(c.speed*299792458/26658.883) : 'No beam');
  put('rN', num(c.bunches)); put('rB', `${num(c.field, 2)} T`);
  const slow = c.slow, r = 10**Math.floor(Math.log10(slow)-1); put('slow', `${num(Math.round(slow/r)*r)} times`); put('dot', c.slots > 1 ? `${num(c.slots)} bunch slots` : '1 bunch');
  let n = 10**Math.floor(Math.log10(mpp*120)); n *= mpp*120/n >= 5 ? 5 : mpp*120/n >= 2 ? 2 : 1; $('scale').firstElementChild.style.width = `${(n/mpp).toFixed(0)}px`; put('scaleText', n >= 1000 ? `${num(n/1000)} km` : n >= 1 ? `${num(n)} m` : `${num(n*100)} cm`);
  $('north').firstElementChild.setAttribute('transform', `rotate(${(controls.getAzimuthalAngle()*180/Math.PI).toFixed(1)})`);
}
$('scale').lastElementChild.id = 'scaleText';

/* ---------- display options ---------- */
$('oLab').onchange = () => wake();
$('circle').textContent = `The dashed circle has the same circumference and a radius of ${num(RADIUS.circle)} m. The ring stays between ${num(RADIUS.min)} m and ${num(RADIUS.max)} m from its centre. It dips inside the circle at the straight sections.`;
$('oCircle').onchange = e => { circleLine.visible = e.target.checked; $('circle').hidden = !e.target.checked; if (e.target.checked && metresPerPixel() > 3) select('above'); wake(); };
const setBare = on => { state.bare = on; document.body.classList.toggle('bare', on); $(on ? 'show' : 'hide').focus({ preventScroll: true }); wake(); };
$('hide').onclick = () => setBare(true); $('show').onclick = () => setBare(false);
$('reset').onclick = () => { $('oLab').checked = true; $('oCircle').checked = false; circleLine.visible = false; $('circle').hidden = true; goTo(0); setPlay(!calm.matches); select('ring'); closePanels(); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; if (e.code === 'KeyH') setBare(!state.bare); else if (e.code === 'Space' && !e.target.closest?.('button,a')) { e.preventDefault(); setPlay(!state.playing); } });
const tabs = [...document.querySelectorAll('#toggles button')];
function closePanels(keep) { for (const t of tabs) if (t !== keep) { t.setAttribute('aria-expanded', false); $(t.dataset.p).classList.remove('open'); } }
for (const t of tabs) t.onclick = () => { closePanels(t); t.setAttribute('aria-expanded', $(t.dataset.p).classList.toggle('open')); };

/* ---------- frame loop ---------- */
const ramp = (x, lo, hi) => { const t = min(1, max(0, (x-lo)/(hi-lo))); return t*t*(3-2*t); };
let before = 0;
export function loop(now) {
  requestAnimationFrame(loop); const dt = min(.1, max(0, (now-before)/1000)); before = now;
  stepFlight(dt); controls.update(); if (state.dirty <= 0 && !state.playing) return; state.dirty--;
  const mpp = metresPerPixel(), t = controls.target, near = mpp < .25 ? DETECTORS.find(id => { const p = groups[id].position; return hypot(p.x-t.x, p.z-t.z) < 40; }) : undefined;
  const { clock, colliding } = stepBeams(dt), far = ramp(mpp, .7, 1.4);
  tunnel.visible = mpp < .9; ringLine.u.alpha.value = ramp(mpp, .12, .4); ringLine.visible = ringLine.u.alpha.value > 0;
  for (const id of DETECTORS) groups[id].visible = mpp < 1.4;
  for (const m of marks) { m.g.visible = far > 0; const on = hover === m.id; m.face.material.opacity = far*(on ? .55 : .3); m.edge.material.opacity = far; }
  for (const h of hits) h.visible &&= mpp > .3;
  stepTracks(near, clock, colliding); if (near && near !== selected && !flying()) select(near, false);
  camera.updateMatrixWorld(); placeLabels(mpp, near); readouts(mpp); draw();
}
const size = () => { resize(); setLineSize(view.w, view.h, renderer.getPixelRatio()); };
new ResizeObserver(size).observe($('view'));
/* On narrower screens the comments and the beam status move into the panel with the readings */
const narrow = matchMedia('(max-width:1240px)'), arrange = () => (narrow.matches ? $('right') : $('band')).append($('notes')); narrow.onchange = arrange; arrange();
const wanted = () => { const k = location.hash.slice(1); return [...VIEWS, ...PLACES].some(v => v[0] === k) ? k : 'ring'; };
addEventListener('hashchange', () => select(wanted()));
size(); setPlay(state.playing); circleLine.visible = false;
{ const [p, t2] = pose(wanted()); camera.position.copy(p); controls.target.copy(t2); select(wanted(), false); }
window.LHC = { THREE, scene, camera, controls, renderer, state, cycle, goTo, select, loop, metresPerPixel };
requestAnimationFrame(t => { before = t; loop(t); $('load').remove(); });
