// Entry point of the ring page: selection, views, labels, panels and the frame loop
import * as THREE from 'three';
import { $, el, min, max, hypot } from '../shared/js/util.js';
import { renderer, scene, camera, controls, canvas, state, wake, FOV, setLens, metresPerPixel, view, fit, resize, flyTo, flying, stopFlight, stepFlight, draw, calm } from './view.js';
import { POINT, DUMP, LHCB, RADIUS, ring, at, dumpAt } from './ring.js';
import { middle } from './layout.js';
import { ringLine, circleLine } from './machine.js';
import { tunnel, stepTunnel, prepareTunnel, SPOT } from './tunnel.js';
import { stepStraights } from './straights.js';
import { stepTransfers } from './transfers/meshes.js';
import { LINE_VIEWS, PARTS as STOPS } from './transfers/views.js';
import { DETAIL } from './transfers/junctions.js';
import { setLineSize } from './lines.js';
import { STAGES, MODES, cycle, goTo, setMode, seek as seekTo, getSnapshot, hits, stepBeams, setReach } from './beams.js';
import { STEPS } from './relay.js';
import { sampleChain, PER_SHOT, TOP } from './physics/chain.js';
import { sampleFill, PROFILE, E1, EVENTS } from './physics/fill.js';
import { groups, PARTS, stepTracks } from './previews.js';
import { injectors, PATHS, markLine } from './injectors.js';
import { stepWorks } from './works.js';
import { LEIR, LINAC3, lineAt, stepIons } from './ions.js';
import { halls, HALL, ENDS } from './areas.js';
import { chain, stepChain, HIGH } from './chain.js';
import { SPS, PS, BOOSTER, LINAC4 } from './survey.js';
import { lesson, setupLesson, stepLesson, openDevice, openBunches, closeLesson } from './injectors/lesson.js';
import { PAGES, DETECTORS, INJECTORS, EXTRA, ALSO, SITE_OF, PLACES, place } from './text.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), spot = { atlas: POINT(1), alice: POINT(2), cms: POINT(5), lhcb: LHCB };
const num = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
/* World position from path position, distance outward, height and distance along the beam */
const from = (s, out, up = 0, on = 0) => { const p = typeof s === 'number' ? at(s) : s; return V(p.x+p.ox*out+p.hx*on, up+(p.y ?? 0), p.z+p.oz*out+p.hz*on); };

/* ---------- views ---------- */
const HOME = { ring: [0, 11500, 13500], above: [0, 19000, 1] };
/* target offset [out, up, on] and camera offset [out, up, on] in metres */
const CLOSE = { atlas: [[0, -4, 0], [47, 36, 52]], alice: [[0, -2.5, 4], [36, 26, 27]], cms: [[0, -2.4, 0], [31, 23, 27]], lhcb: [[0, -1, 9], [36, 16, -12]], tunnel: [[-.3, .05, 1.1], [-1.12, .62, -5.9]] };
/* Equipment in the straight sections: path position or frame, target and camera [out, up, on], labels [text, out, up, on] */
const GEAR = {
  inject2: [middle(2)-216, [0, -.1, 1.5], [-3.8, 2, -4.2], [['Injection septum', -.2, .13, 3.2], ['Line TI 2', .19, -.03, -2.6], ['Beam pipes of the ring', -.097, .04, -1], ['Helium supply line', .93, -.2, .6]]],
  point3: [middle(3)-177, [0, 0, 1.2], [-3.4, 1.7, -3.4], [['Collimator, beam 1', -.1, .11, .3], ['Stepping motors', -.18, -.32, -.3], ['Collimator, beam 2', .1, .11, -2], ['Fixed absorber', -.1, .24, 8.8], ['Bending magnet', -.2, .36, 12]]],
  point4: [middle(4)-12, [-.1, .2, 1.6], [-6, 3, -7], [['Superconducting cavities', -.45, .5, 1.3], ['Power coupler', -.21, 1.4, -.93], ['Waveguide', -.3, .9, -2.4], ['Helium safety valve', -.21, 1.4, .15], ['Pipe of beam 2', .21, .04, -4.8]]],
  point6: [middle(6)+30, [0, .1, 4.5], [-4.8, 2.4, 14], [['Septum magnets', -.23, .4, 0], ['Coil', -.3, .3, 6.7], ['Absorber', -.1, .19, 8.8], ['Pipe to the dump, beam 1', .17, .16, 10.7]]],
  dump: [dumpAt(1, DUMP), [.3, -.4, -1], [-10.5, 6.6, -13], [['Graphite core', 0, .1, 2.6], ['Iron shielding', .9, 1.5, 5], ['End of the vacuum line', 0, .39, -9.5], ['Former connecting pipe', 1.15, -.55, -5], ['Cooling air', 3.2, 1.3, -4.4]]],
  point7: [middle(7)+203, [0, 0, .8], [-3.5, 1.8, -4.4], [['Collimator at an angle', -.1, .15, -2], ['Horizontal collimator', -.1, .11, 0], ['Vertical collimator', -.1, .12, 2], ['Bending magnet', -.2, .36, 6.4]]],
  inject8: [middle(8)+154, [.05, 0, .8], [-3.8, 1.9, -5], [['Kicker magnet', .1, .28, -1.6], ['Pulse cables', .5, 1, 1.05], ['Ion pump', .1, -.47, -1.95], ['Beam 1', -.097, .04, .3]]],
  linac4: [LINAC4.at(29.2), [.1, -.12, 2.2], [-1.85, .72, -6.2], [['Drift tube linac', -.2, .3, -2.4], ['Coupling cell', 0, .5, .95], ['CCDTL cavity', -.25, .15, 1.5], ['Waveguide', -1.3, .99, 1.6], ['Survey target', -.31, .62, -.75]]],
  booster: [BOOSTER.at(BOOSTER.L/16*5), [-.1, -.2, .6], [-2.35, .75, -5], [['Bending magnet', -.29, .5, -.8], ['Quadrupole magnets', -.34, .45, 2.2], ['Four beam pipes', 0, 0, .1]]],
  ps: [PS.at(PS.view), [-.35, -.1, 1], [-2.7, .95, -6.2], [['Main magnet', -.4, .62, -3], ['Coil', -.3, .3, -.95], ['Ion pump', -.14, -.5, -.02], ['Cable trays', 1.9, 2.3, 4]]],
  sps: [SPS.at(104*SPS.L/216), [-.35, -.05, .6], [-1.72, .5, -6.6], [['Dipole magnet', -.38, .22, -4.4], ['Coil end', -.15, .15, -2.36], ['Quadrupole magnet', -.38, .38, .4], ['Sextupole magnet', -.2, .27, -1], ['Cable trays', .75, 1.3, 1.5]]],
  cavities: [SPS.at(2864.9), [-.3, 0, .5], [-1.85, .6, -8.6], [['Accelerating cavity', -.3, .3, -2], ['Coaxial power line', -.35, 1.1, -6.35], ['Support', -.3, -.45, -5.5]]],
};
Object.assign(GEAR, LINE_VIEWS);
/* Shafts and buildings of the eight points, in the same form */
const SITE = {
  site1: [POINT(1), [6, 32, 0], [-240, 52, 78], [['Shaft for large parts, 18 m', 0, 45, -14], ['Second shaft, 12.6 m', 0, 45, 17.8], ['ATLAS cavern', -8, 20, 24], ['Service cavern', 60, 3, 0], ['Lift shaft', -20, 30, 0], ['Assembly hall', 0, 93, 25]]],
  site2: [POINT(2), [-4, 15, 0], [-215, 52, 105], [['Main shaft, 23 m', 0, 28, -24], ['ALICE cavern', 0, 13, 12], ['Lift shaft', -21, 25, 0], ['Gallery beside the tunnel', -14, 1, 110], ['Assembly hall', 3, 58, -35]]],
  site3: [POINT(3)-560, [-350, 25, -350], [-1080, 500, -520], [['Access tunnel', -330, 1, -302, POINT(3)-770], ['Main shaft', -651, 35, -595, POINT(3)-770], ['Second shaft', -37, 50, -303, POINT(3)], ['LHC tunnel', 0, 0, -20]]],
  site4: [POINT(4), [8, 68, 5], [-330, 86, 150], [['Main shaft', 22.7, 75, 24], ['Cavern with the klystrons', 45, 9, 0], ['Lift shaft', -21.6, 70, 0], ['Narrow shaft', 57.5, 90, 0], ['Gallery beside the tunnel', -14, 1, 110], ['Surface building', 20, 150, 55]]],
  site5: [POINT(5), [-6, 33, 5], [-215, 54, 150], [['Shaft for large parts, 20.5 m', 0, 48, 13.5], ['CMS cavern', 0, 15, 24], ['Service cavern', -30, 9, -50], ['Lift shaft', -27, 40, -16], ['Assembly hall', 4, 94, 60]]],
  site6: [POINT(6), [6, 45, 0], [-265, 62, 120], [['Main shaft', 23.6, 60, -28], ['Cavern', 45, 9, 0], ['Lift shaft', -20, 50, 0], ['Narrow shaft', 53, 70, 0], ['Gallery beside the tunnel', -14, 1, 110]]],
  site7: [POINT(7), [-205, 38, 14], [-470, 165, 440], [['Access tunnel', -200, 1, 12], ['Shaft', -379, 50, -12], ['Small cavern', -4, 5, 50], ['LHC tunnel', 0, 0, -110]]],
  site8: [POINT(8), [6, 46, 0], [-275, 64, 125], [['Main shaft', 20, 60, -27], ['LHCb cavern', 45, 12, 0], ['Lift shaft', -21, 50, 0], ['Narrow shaft', 52, 70, 0], ['Gallery beside the tunnel', -14, 1, 110]]],
};
/* Linac3 and LEIR, seen from above */
const FLAT = { hx: 0, hz: 1, ox: 1, oz: 0 }, IONS = [{ x: -1433, y: 71.5, z: 4575, ...FLAT }, [1, -1, 0], [-86, 94, 14], []];
const VIEWS = [['ring', 'Ring'], ['above', 'From above'], ['injectors', 'Injectors'], ['tunnel', 'Tunnel'], ['atlas', 'ATLAS'], ['alice', 'ALICE'], ['cms', 'CMS'], ['lhcb', 'LHCb']];
/* The parts that a view of the injectors has to show */
const SHOWS = { injectors: ['sps', 'ps', 'linac4'].flatMap(id => PATHS[id]).filter((_, i) => i%4 === 0).map(p => V(p.x, p.y, p.z)), areas: [HALL.ehn1, HALL.ehn2, HALL.awake, HALL.east, HALL.isolde, ENDS.ntof], meyrin: [HALL.east, HALL.ad, HALL.isolde, HALL.leir, ENDS.ntof, ...PATHS.ps.filter((_, i) => i%8 === 0).map(p => V(p.x, p.y, p.z))] };
/* Camera position and target that show these points from this direction (the whole ring by default), with room for the labels on every side.
   Perspective pushes the ring down and makes the near side larger, so the place is found by projecting the ring */
const probe = new THREE.PerspectiveCamera(), outline = ring.filter((_, i) => i%40 === 0).map(p => V(p.x, 0, p.z));
function ringPose(direction, points = outline) {
  const dir = V(...direction).normalize(), { w, h } = view, free = w-view.right, open = h-view.bottom, top = min(74, max(52, open*.12)), bottom = top+(open < 400 ? 6 : 15), side = min(125, free*.18), t = points[0].clone(), p = V(0, 0, 0); let d = 20000;
  probe.fov = FOV; probe.aspect = w/h; probe.near = 1; probe.far = 1e5; probe.updateProjectionMatrix();
  for (let i = 0; i < 12; i++) {
    probe.position.copy(dir).multiplyScalar(d).add(t); probe.lookAt(t); probe.updateMatrixWorld(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of points) { p.copy(q).project(probe); const x = (p.x+1)/2*w, y = (1-p.y)/2*h; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
    const size = max((x1-x0)/(free-2*side), (y1-y0)/(open-top-bottom)), px = d*2*Math.tan(FOV*Math.PI/360)/h;
    t.x += ((x0+x1-w)/2)*px; t.z += ((y0+y1-(h+top-bottom))/2)*px/dir.y; d = min(controls.maxDistance, d*size);
  }
  return [dir.multiplyScalar(d).add(t), t];
}
function pose(key) {
  if (DETAIL[key]) key += '.start';
  if (HOME[key]) return ringPose(HOME[key]);
  if (SHOWS[key]) return ringPose(HOME.ring, SHOWS[key]);
  const k = fit();
  if (CLOSE[key]) { const s = spot[key] ?? SPOT, [t, c] = CLOSE[key], q = key === 'tunnel' ? 1 : k; return [from(s, t[0]+c[0]*q, t[1]+c[1]*q, t[2]+c[2]*q), from(s, ...t)]; }
  const [s, t, c] = GEAR[key] ?? SITE[key] ?? IONS; if (SITE[key]) return [from(s, ...t.map((v, i) => v+c[i]*k)), from(s, ...t)]; return [from(s, ...t.map((v, i) => v+(c[i]-v)*k)), from(s, ...t)];
}
let selected = 'ring', follow = false;                // follow: the view goes along with the protons until the visitor moves it
export function select(key, move = true) {
  const known = key === 'above' ? 'ring' : key;
  if (move) { showStop(key, 'start'); closeLesson(); follow = false; const [p, t] = pose(key); flyTo(p, t); }
  if (known !== selected || !$('info').querySelector('.shown')) { selected = known; showInfo(); }
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key)); history.replaceState(null, '', key === 'ring' ? location.pathname : '#'+key); wake();
}
/** Go to the start, the middle or the end of a transfer line */
export function visit(key, stop) { select(key, false); showStop(key, stop); closeLesson(); follow = false; const [p, t] = pose(`${key}.${stop}`); flyTo(p, t); }
const showStop = (key, stop) => document.querySelectorAll('[data-stop]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stop === `${key}.${stop}`));
const link = (id, text) => el('a', { className: 'btn go', href: PAGES[id], textContent: text });
/* Ways into the lesson about the injectors */
const LESSON = { ps: [['Look inside', () => openDevice('psMain')], ['Bunches', openBunches]], sps: [['Look inside', () => openDevice('spsBend')], ['Bunches', openBunches]], cavities: [['Look inside', () => openDevice('spsRf')]] };
/* All texts share one grid cell and only one is visible, so the panels keep the height of the longest text */
const stack = (box, items) => { box.classList.add('stack'); box.replaceChildren(...items); };
const showOnly = (box, i) => [...box.children].forEach((n, k) => { n.classList.toggle('shown', k === i); n.setAttribute('aria-hidden', k !== i); });
stack($('info'), PLACES.map(([key, , name, , text, facts]) => {
  const dl = el('dl'); for (const [k, v] of facts) dl.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
  const box = el('div', {}, el('h2', { textContent: name }), el('p', { textContent: text }), dl);
  if (key === 'injectors') box.append(el('button', { type: 'button', className: 'btn', textContent: 'Follow the protons', onclick: () => { run('chain'); setPlay(!calm.matches); closePanels(); } }));
  if (DETAIL[key]) box.append(el('div', { className: 'also', role: 'group', ariaLabel: `Places along ${name}` }, ...STOPS.map(([stop, text]) => { const b = el('button', { type: 'button', className: 'btn', textContent: text, onclick: () => { visit(key, stop); closePanels(); } }); b.dataset.stop = `${key}.${stop}`; b.setAttribute('aria-pressed', false); return b; })));
  const also = el('div', { className: 'also' }, ...(ALSO[key] ?? []).map(([to, text]) => el('button', { type: 'button', className: 'btn', textContent: text, onclick: () => { select(to); closePanels(); } })), ...(LESSON[key] ?? []).map(([text, start]) => el('button', { type: 'button', className: 'btn', textContent: text, onclick: () => { closePanels(); start(); } }))); if (also.firstChild) box.append(also); if (!PAGES[key]) return box;
  const more = el('p', { className: 'sub' }, 'Other full models: '); for (const id of DETECTORS) if (id !== key) more.append(el('a', { href: PAGES[id], textContent: place(id)[2] }), ' ');
  also.prepend(link(key, `Full ${name} model`)); box.append(more); return box;
}));
function showInfo() {
  const [key, , name] = place(selected); showOnly($('info'), PLACES.findIndex(p => p[0] === key));
  const go = $('go'); go.hidden = !PAGES[key]; if (PAGES[key]) { go.href = PAGES[key]; go.textContent = `Open full ${name} model`; }
  document.querySelectorAll('.row').forEach(r => { const on = r.dataset.key === (SITE_OF[key] ?? key); r.classList.toggle('on', on); r.firstChild.setAttribute('aria-pressed', on); });
}
for (const [key, n, name, short] of [...PLACES.filter(p => p[1]), ...INJECTORS.map(place)]) {
  const row = el('div', { className: 'row' }, el('button', { type: 'button', onclick: () => { select(key); closePanels(); } }, el('b', { textContent: n ? `P${n}` : INJECTORS.indexOf(key)+1 }), name, el('small', { textContent: short }))); row.dataset.key = key; $(n ? 'points' : 'chain').append(row);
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
canvas.addEventListener('pointerdown', e => { stopFlight(); follow = false; press = [e.clientX, e.clientY]; });
canvas.addEventListener('wheel', () => { stopFlight(); follow = false; }, { passive: true });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) setHover(markAt(e)); });
canvas.addEventListener('pointerup', e => { if (press && hypot(e.clientX-press[0], e.clientY-press[1]) < 6) { const id = markAt(e); if (id) select(id); else closePanels(); } press = null; });

/* ---------- labels ---------- */
const labels = [], svg = 'http://www.w3.org/2000/svg';
function label(text, cls, position, { out, show, key, lead, home }) {
  const n = el(key ? 'button' : 'div', { className: 'lab '+cls, textContent: text }); if (key) { n.type = 'button'; n.onclick = () => select(key); } $('labels').append(n);
  const L = { n, position, out, show, lead, home, on: false }; if (lead) { L.line = document.createElementNS(svg, 'line'); L.dot = document.createElementNS(svg, 'circle'); L.dot.setAttribute('r', 3); $('overlay').append(L.line, L.dot); } labels.push(L);
}
for (const [key, n, name] of PLACES) if (n && !EXTRA.includes(key)) { const d = DETECTORS.includes(key); label(d ? name : `P${n} ${name}`, d ? 'main' : 'small', from(POINT(n), d ? WIDE/2 : 0), { out: from(POINT(n), 900), key, show: m => m > (d ? .9 : 1.2) && (d || !SITE[selected]) }); }
/* Names of the injectors: text, class, path, place along it (0 to 1), direction to push the label, selected view, range of scales */
for (const [text, id, f, dx, dz, key, show] of [
  ['SPS', 'sps', .37, 0, -1, 'sps', m => m > .3], ['PS', 'ps', .85, .5, 1, 'ps', m => m > .12 && m < 14], ['Booster', 'booster', .45, -1, -.2, 'booster', m => m > .12 && m < 2.6], ['Linac4', 'linac4', .4, -1, .3, 'linac4', m => m > .12 && m < 2.6],
  ['TI 2, beam 1', 'ti2', .5, -.5, 1, 'ti2', m => m > .9 && m < 14], ['TI 8, beam 2', 'ti8', .45, .5, -1, 'ti8', m => m > .9 && m < 14], ['TT10', 'tt10', .6, -1, 0, 'tt10', m => m > .3 && m < 5]]) {
  const p = PATHS[id][Math.floor(f*(PATHS[id].length-1))]; label(text, 'small', V(p.x, p.y, p.z), { out: V(p.x+400*dx, p.y, p.z+400*dz), key, show: (m, near) => !near && show(m) });
}
for (const [key, [s, , , parts]] of Object.entries(SITE)) for (const [text, out, up, on, other = s] of parts) label(text, 'fixed', from(other, out, up, on), { lead: true, show: m => selected === key && m > .1 && m < 3.5 });
/* Experiments and the ion machines on the map: text, place, direction to push the label, selected view, range of scales */
for (const [text, p, dx, dz, key, show] of [
  ['North Area', HALL.ehn1, -1, -.2, 'areas', m => m > .4 && m < 9], ['Muon beam', HALL.ehn2, 1, .2, 'areas', m => m > .4 && m < 9], ['AWAKE', HALL.awake, 1, -.6, 'areas', m => m > .4 && m < 9 && selected !== 'injectors'], ['HiRadMat', ENDS.hiradmat, -.6, -1, 'areas', m => m > .4 && m < 5],
  ['East Area', HALL.east, 1, .3, 'meyrin', m => m > .2 && m < 2.6], ['Antiprotons', HALL.ad, -1, -.2, 'meyrin', m => m > .2 && m < 2.6], ['n_TOF', ENDS.ntof, -1, -.4, 'meyrin', m => m > .2 && m < 2.6], ['ISOLDE', HALL.isolde, .5, -1, 'meyrin', m => m > .2 && m < 2.6], ['Lead ions', HALL.leir, .2, 1, 'ions', m => m > .2 && m < 2.6]])
  label(text, 'small', p, { out: V(p.x+400*dx, p.y, p.z+400*dz), key, show: (m, near) => !near && show(m) });
for (const [text, p, out, up, on] of [['Ion source', LINAC3.at(-4.7), 0, .5, 0], ['Linac3', LINAC3.at(5.8), 0, .5, 0], ['Loop', lineAt(17), 0, .4, 0], ['Line to LEIR', lineAt(58), 0, .1, 0], ['LEIR', LEIR.at(LEIR.L-55.5), 0, .7, 0], ['Electron cooler', LEIR.at(LEIR.L-26.1), 0, 2.5, 1.7], ['Accelerating cavities', LEIR.at(LEIR.L-63.7), 0, 1, 0], ['Power supplies', lineAt(62), 4.6, .7, 0]])
  label(text, 'fixed', from(p, out, up, on), { lead: true, show: m => selected === 'ions' && m > .05 && m < .5 });
for (const id of DETECTORS) for (const [text, out, up, on] of PARTS[id]) label(text, 'fixed', from(spot[id], out, up, on), { lead: true, show: (m, near) => near === id && m < .2 });
/* Parts in the tunnel. The last value tells from where a part is in sight: 1 inside the tunnel, 2 outside, 3 both */
for (const [text, out, up, on, from_] of [['Dipole magnet', -.33, .32, -2.2, 3], ['Joint with bellows', -.3, .4, .2, 3], ['Quadrupole magnet', -.33, .32, 1.6, 3], ['Helium connection', 0, .93, 3.24, 3], ['Beam loss monitor', -.56, .02, 3.2, 3], ['Helium supply line', .72, -.29, -4, 2], ['Cable trays', .98, 1.24, -1.2, 3], ['Cooling water', -.44, 1.72, .6, 1]])
  label(text, 'fixed', from(SPOT, out, up, on), { lead: true, home: at(SPOT), show: (m, near, d, inside) => d < 60 && m < .05 && from_ & (inside ? 1 : 2) });
for (const [s, , , parts] of Object.values(GEAR)) for (const [text, out, up, on] of parts) label(text, 'fixed', from(s, out, up, on), { lead: true, home: from(s, 0), show: (m, near, d) => !lesson.tab && d < 45 && m*view.h < 30 });
/* Names of the parts of a model that is cut open. list: [text, place, is it an arrow?] */
function notes(list) {
  for (const L of labels.splice(0).reduce((o, L) => { if (L.note) { L.n.remove(); L.line.remove(); L.dot.remove(); } else o.push(L); return o; }, [])) labels.push(L);
  for (const [text, position, arrow] of list) { label(text, arrow ? 'fixed arrow' : 'fixed', position, { lead: true, show: m => m < .03 }); const L = labels.at(-1); L.note = true; L.line.style.display = L.dot.style.display = 'none'; }
}
const a = V(0, 0, 0), b = V(0, 0, 0);
function placeLabels(mpp, near, inside) {
  const W = view.w, H = view.h, R = W-view.right, B = H-view.bottom, used = [], t = controls.target, wanted = $('oLab').checked && !state.bare;
  for (const L of labels) {
    a.copy(L.position).project(camera); const x = (a.x+1)/2*W, y = (1-a.y)/2*H; let on = wanted && a.z < 1 && x > -40 && x < R+(view.right ? 0 : 40) && y > -20 && y < B+(view.bottom ? 0 : 20) && L.show(mpp, near, L.home && hypot(t.x-L.home.x, t.z-L.home.z), inside) && !(L.lead && y < 50), X = x, Y = y;
    if (on) {
      if (!L.on) L.n.style.display = 'block'; L.w ??= L.n.offsetWidth; const w = L.w, h = 26;
      if (L.lead) Y = y-44; else { b.copy(L.out).project(camera); let dx = (b.x+1)/2*W-x, dy = (1-b.y)/2*H-y; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const r = 14+Math.abs(dx)*w/2+Math.abs(dy)*h/2; X += dx*r; Y += dy*r; }
      for (let t = 0; t < 6; t++) { const c = used.find(u => Math.abs(u[0]-X) < (u[2]+w)/2+4 && Math.abs(u[1]-Y) < h+3); if (!c) break; Y = c[1]+(L.lead || Y < c[1] ? -1 : 1)*(h+4); }
      if (L.lead ? Y < h/2+2 : Y < h/2 || Y > B-h/2) { on = false; L.n.style.display = 'none'; } // no room left
      else used.push([min(R-w/2-4, max(w/2+4, X)), Y, w]);
      X = min(R-w/2-4, max(w/2+4, X)); L.n.style.transform = `translate(${Math.round(X-w/2)}px,${Math.round(Y-h/2)}px)`;
      if (L.lead) { for (const [k, v] of [['x1', x], ['y1', y], ['x2', X], ['y2', Y+13]]) L.line.setAttribute(k, v.toFixed(1)); L.dot.setAttribute('cx', x.toFixed(1)); L.dot.setAttribute('cy', y.toFixed(1)); }
    }
    if (on !== L.on) { L.on = on; if (!on) L.n.style.display = 'none'; if (L.lead) L.line.style.display = L.dot.style.display = on ? '' : 'none'; }
  }
}
for (const L of labels) if (L.lead) L.line.style.display = L.dot.style.display = 'none';

/* ---------- simulated fill ---------- */
/* Two simulations share the panel: a fill of the LHC with the total energy E, and one shot through the injectors with the kinetic energy T.
   A curve is a list of [step, how far through it, height 0..1]. null breaks the line where a value does not exist */
const even = n => Array.from({ length: n+1 }, (_, j) => j/n), sampled = (value, n = 40) => STAGES.flatMap((_, i) => even(n).map(t => [i, t, value(i, t)]));
const filling = b => [...Array.from({ length: EVENTS }, (_, k) => (k+1)/(EVENTS+1)).flatMap(t => [[0, t, sampleFill(0, t-1e-9)], [0, t, sampleFill(0, t)]]), [2, 1, sampleFill(2, 1)], ...even(80).map(t => [3, t, sampleFill(3, t)]), [4, 1, sampleFill(4, 1)]].map(([i, t, o]) => [i, t, o.bunchesByBeam[b]/PROFILE.bunches]);
const counts = sampled((i, t) => (sampleChain(i, t).bunches ?? 0)/PER_SHOT, 200), RUNS = {
  fill: ['LHC fill', STAGES, [['Energy E', 'max 6.8 TeV', [sampled((i, t) => { const E = sampleFill(i, t).totalGeV; return E === null ? null : E/E1; })]], ['Bunches', 'max 2,460', [[[0, 0, 0], ...filling(0)], [[0, 0, 0], ...filling(1)]]]]],
  chain: ['Injector chain', STEPS, [['Energy T', 'log, 449 GeV', [sampled((i, t) => Math.log(sampleChain(i, t).kineticGeV/4.5e-5)/Math.log(TOP/4.5e-5))]], ['Bunches', 'max 144', [counts]]]] };
const curve = points => points.reduce((d, [i, t, v], k) => v === null ? d : `${d}${k && points[k-1][2] !== null ? 'L' : 'M'}${((i+t)*100).toFixed(2)} ${(38-34*v).toFixed(1)}`, '');
stack($('stagetext'), [...STAGES, ...STEPS].map(s => el('p', { textContent: s[4] })));
const tabsOf = Object.entries(RUNS).map(([mode, [name]]) => { const b = el('button', { type: 'button', textContent: name, onclick: () => run(mode) }); $('modes').append(b); return [mode, b]; });
let shownMode = '';
/* Buttons and curves of the simulation that is played */
function showMode(mode) {
  shownMode = mode; shownStage = ''; for (const [m, b] of tabsOf) b.setAttribute('aria-pressed', m === mode); const [, steps, curves] = RUNS[mode];
  $('stages').replaceChildren(...steps.map(([name, time], i) => el('button', { type: 'button', onclick: () => { goTo(i); follow = mode === 'chain' && lesson.tab !== 'device'; if (follow) closeLesson(); shownStage = ''; } }, name, el('small', { textContent: time }))));
  curves.forEach(([name, top, lines], k) => { const [label, g] = draws[k]; label.firstChild.textContent = name; label.lastChild.textContent = top; [...g.children].forEach((p, j) => p.setAttribute('d', lines[j] ? curve(lines[j]) : '')); g.classList.toggle('two', lines.length > 1); });
}
function run(mode) { closeLesson(); setMode(mode); follow = mode === 'chain'; showMode(mode); wake(); }
/** Stop at exactly this moment without moving the view: { mode: 'fill' | 'chain', stageIndex: 0..4, t: 0..1, shot: 0 | 1 } */
export function seek(to) { follow = false; return seekTo(to); }
/* What the view shows in each step of the injector chain */
const WATCH = [['linac4', 'lt', 'booster'], ['booster', 'btp'], ['ps', 'btp'], ['sps', 'tt10'], ['sps']];
function goAlong(i, shot) {
  const [p, t] = ringPose(HOME.ring, [...WATCH[i], ...(i === 4 ? [shot ? 'ti8' : 'ti2'] : [])].flatMap(id => PATHS[id]).map(q => V(q.x, q.y, q.z))); flyTo(p, t);
  selected = STEPS[i][3]; showInfo(); history.replaceState(null, '', location.pathname); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', false));
}
const setPlay = on => { state.playing = on; wake(); };
$('play').onclick = () => setPlay(!state.playing);
/* Energy and bunches over the whole fill. Every stage has the same width */
const draws = ['Energy', 'Bunches'].map(name => {
  const g = document.createElementNS(svg, 'svg'); g.setAttribute('viewBox', '0 0 500 40'); g.setAttribute('preserveAspectRatio', 'none'); g.append(document.createElementNS(svg, 'path'), document.createElementNS(svg, 'path')); return [el('span', {}, name, el('small')), g];
});
const cursor = el('i'); $('plots').append(...draws.flat(), cursor, el('p', { className: 'axis', textContent: 'Width shows progress, not time' }));
/* Beam status, with the names used on the real LHC status screen. there: is this beam in the ring? */
const FLAGS = [['Global Beam Permit', i => i < 3], ['Beam Presence', (i, there) => there], ['Moveable Devices Allowed In', i => i === 2], ['Stable Beams', i => i === 2]];
const flags = FLAGS.map(([name, test]) => { const cells = [0, 1].map(() => el('td', { textContent: 'false' })); $('flags').tBodies[0].append(el('tr', {}, el('th', { scope: 'row', textContent: name }), ...cells)); return { test, cells }; });
const put = (id, text) => { const n = $(id); if (n.textContent !== text) n.textContent = text; };
/* Three digits after the point, or none if they are all zero */
const digits = v => num(v, Math.abs(v-Math.round(v)) < 5e-4 ? 0 : 3), energyText = v => v < .01 ? `${num(v*1000, 2)} MeV` : v < 1 ? `${num(v*1000)} MeV` : v < 1000 ? `${digits(v)} GeV` : `${num(v/1000, 3)} TeV`;
const WHERE = { linac4: 'Linac4', lt: 'Line to Booster', booster: 'Booster', btp: 'Line to PS', ps: 'PS', tt10: 'TT10', sps: 'SPS', ti2: 'TI 2', ti8: 'TI 8', lhc: 'LHC' };
let shownStage = '', marked = '';
function readouts(mpp) {
  const c = cycle, o = c.now, chained = c.mode === 'chain', step = `${c.mode} ${c.stage} ${c.shot}`; if (shownMode !== c.mode) showMode(c.mode);
  if (shownStage !== step) { [...$('stages').children].forEach((b, i) => b.setAttribute('aria-pressed', i === c.stage)); shownStage = step; showOnly($('stagetext'), c.stage+(chained ? STAGES.length : 0)); put('modename', MODES[chained ? 0 : c.stage]); if (chained && follow) goAlong(c.stage, c.shot); }
  put('play', state.playing ? 'Pause' : 'Play'); $('plots').style.setProperty('--at', ((c.stage+c.t)/STAGES.length).toFixed(4));
  const there = chained ? [0, 1].map(b => b === c.shot && o.enteredLhc > 0) : o.bunchesByBeam.map(n => n > 0);
  for (const { test, cells } of flags) cells.forEach((n, b) => { const on = `${test(chained ? 0 : c.stage, there[b])}`; if (n.textContent !== on) n.textContent = on; n.className = on; });
  /* The injectors are described by the kinetic energy T, the LHC by the total energy E. The other one is given below */
  const T = o.kineticGeV === null ? 'No beam' : energyText(o.kineticGeV), E = o.totalGeV === null ? chained ? 'Not given for ions' : 'No beam' : energyText(o.totalGeV), [first, second] = chained ? [T, E] : [E, T], names = chained ? ['T', 'Kinetic energy T', 'Total energy E'] : ['E', 'Total energy E', 'Kinetic energy T'];
  put('eN', names[0]); put('rE1', first); put('rE2', `${names[2]}: ${second}`); put('rEn', names[1]); put('rE', first); put('rFn', names[2]); put('rF', second);
  put('rV', o.beta === null ? 'No beam' : (o.betaApproximate ? '≈ ' : '')+num(o.beta*100, 7)); put('rT', o.turnsHz === null ? chained ? 'Not in a ring' : 'No beam' : num(o.turnsHz)); put('rB', o.fieldT === null ? 'Not in a ring' : `${num(o.fieldT, 2)} T`);
  put('tN', chained ? 'Bunches' : 'Bunches, B1 | B2'); put('rN', !chained ? o.bunchesByBeam.map(n => num(n)).join(' | ') : o.bunches === null ? 'Long pulse' : c.stage === 4 ? `${o.enteredLhc} of ${o.bunches} in LHC` : num(o.bunches));
  const current = chained ? o.segmentId : DETAIL[selected] ? selected : ''; if (current !== marked) markLine(marked = current); // the line in use stands out on the map
  put('where', WHERE[o.segmentId]); put('state', chained ? o.species === 'H-' ? 'H⁻ ions' : o.segmentId === 'lhc' ? o.arrival === 'complete' ? 'whole train' : 'first bunches' : `for beam ${c.shot+1}` : o.quantityContext === 'setpoint' ? 'empty, settings' : there[0] && there[1] ? 'both beams' : there[0] ? 'beam 1 only' : 'beam 2 only');
  const slow = c.slow, r = 10**Math.floor(Math.log10(slow)-1); put('slow', `${num(Math.round(slow/r)*r)} times`); put('dot', c.fine ? `${num(c.fine)} or ${num(c.slots)} slots` : c.slots > 1 ? `${num(c.slots)} bunch slots` : c.slots ? '1 bunch' : 'Sketch, no count');
  let n = 10**Math.floor(Math.log10(mpp*120)); n *= mpp*120/n >= 5 ? 5 : mpp*120/n >= 2 ? 2 : 1; if (lesson.tab === 'device' && mpp < .015) n = 1; $('scale').firstElementChild.style.width = `${(n/mpp).toFixed(0)}px`; put('scaleText', n >= 1000 ? `${num(n/1000)} km` : n >= 1 ? `${num(n)} m` : `${num(n*100)} cm`);
  $('north').firstElementChild.setAttribute('transform', `rotate(${(controls.getAzimuthalAngle()*180/Math.PI).toFixed(1)})`);
}
$('scale').lastElementChild.id = 'scaleText';

/* ---------- display options ---------- */
$('oLab').onchange = () => wake();
$('circle').textContent = `The dashed circle has the same circumference and a radius of ${num(RADIUS.circle)} m. The ring stays between ${num(RADIUS.min)} m and ${num(RADIUS.max)} m from its centre. It dips inside the circle at the straight sections.`;
$('oCircle').onchange = e => { circleLine.visible = e.target.checked; $('circle').hidden = !e.target.checked; if (e.target.checked && metresPerPixel() > 3) select('above'); wake(); };
const setBare = on => { if (on) closeLesson(); state.bare = on; document.body.classList.toggle('bare', on); $(on ? 'show' : 'hide').focus({ preventScroll: true }); wake(); };
$('hide').onclick = () => setBare(true); $('show').onclick = () => setBare(false);
$('reset').onclick = () => { $('oLab').checked = true; $('oCircle').checked = false; circleLine.visible = false; $('circle').hidden = true; run('fill'); setPlay(!calm.matches); select('ring'); closePanels(); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return; if (e.code === 'KeyH') setBare(!state.bare); else if (e.code === 'Space' && !e.target.closest?.('button,a')) { e.preventDefault(); setPlay(!state.playing); } });
const tabs = [...document.querySelectorAll('#toggles button')];
function closePanels(keep) { for (const t of tabs) if (t !== keep) { t.setAttribute('aria-expanded', false); $(t.dataset.p).classList.remove('open'); } }
for (const t of tabs) t.onclick = () => { closePanels(t); t.setAttribute('aria-expanded', $(t.dataset.p).classList.toggle('open')); };

/* ---------- frame loop ---------- */
/* Path position in the LHC closest to a place */
const pathAt = (x, z) => ring.reduce((b, p) => hypot(p.x-x, p.z-z) < hypot(b.x-x, b.z-z) ? p : b).s;
const ramp = (x, lo, hi) => { const t = min(1, max(0, (x-lo)/(hi-lo))); return t*t*(3-2*t); };
let before = 0;
export function loop(now) {
  requestAnimationFrame(loop); const dt = min(.1, max(0, (now-before)/1000)); before = now;
  stepFlight(dt); controls.update(); if (state.dirty <= 0 && !state.playing) return; state.dirty--;
  const t = controls.target; let mpp = metresPerPixel(); const high = t.y > HIGH, near = mpp < .25 && !high ? DETECTORS.find(id => { const p = groups[id].position; return hypot(p.x-t.x, p.z-t.z) < 40; }) : undefined;
  const far = ramp(mpp, .7, 1.4);
  const reach = camera.position.distanceTo(t); tunnel.visible = mpp < .9 && !(high && reach < 170); setLens(near ? FOV : lesson.tab === 'device' ? 40 : FOV+22*(1-ramp(reach, 11, 32)));
  stepStraights(t, reach); const hosted = [stepTunnel(t, reach), stepChain(t, reach, mpp)].some(Boolean), way = stepTransfers(t, reach, mpp, hosted, selected === 'ions' && 'tt10'), // the ion loop shares the tunnel of TT10 and is shown without it
     inside = hosted || way.inside, close = mpp < .9 && !near && reach < 170; setReach(close, inside, close && high, way.id); const { clock, colliding } = stepBeams(dt, { close: reach < 40, inside, get at() { return pathAt(t.x, t.z); } }); ringLine.u.alpha.value = ramp(mpp, .12, .4); ringLine.visible = ringLine.u.alpha.value > 0;
  for (const id of DETECTORS) groups[id].visible = mpp < 1.4;
  stepWorks(t, mpp, !!near || !high && reach < 45); // a viewer in the tunnel would look at the back of the cavern walls
  stepIons(t, mpp, way.inside || selected === 'tt10'); halls.visible = !near && mpp > .4 && mpp < 9;
  injectors.visible = !near && mpp > .12; for (const l of injectors.children) l.u.alpha.value = ramp(mpp, .12, .4);
  for (const m of marks) { m.g.visible = far > 0; const on = hover === m.id; m.face.material.opacity = far*(on ? .55 : .3); m.edge.material.opacity = far; }
  for (const h of hits) h.visible &&= mpp > .3;
  stepLesson(); stepTracks(near, clock, colliding); if (near && near !== selected && !flying()) select(near, false);
  camera.updateMatrixWorld(); placeLabels(mpp, near, inside); readouts(mpp); draw(close, state.playing ? dt*1000 : 0);
}
const size = () => { resize(); setLineSize(view.w, view.h, renderer.getPixelRatio()); };
new ResizeObserver(size).observe($('view'));
/* On narrower screens the comments and the beam status move into the panel with the readings */
const narrow = matchMedia('(max-width:1240px)'), arrange = () => (narrow.matches ? $('right') : $('band')).append($('notes')); narrow.onchange = arrange; arrange();
const wanted = () => { const k = location.hash.slice(1); return [...VIEWS, ...PLACES].some(v => v[0] === k) ? k : 'ring'; };
addEventListener('hashchange', () => select(wanted()));
setupLesson({
  from, notes, fly: flyTo, ring: path => ringPose(HOME.ring, path.map(p => V(p.x, p.y, p.z))), hold: () => { follow = false; },
  mark: key => select(key, false),                     // the text on the right follows, the camera stays
  follow: () => { follow = true; if (cycle.mode === 'chain') goAlong(cycle.stage, cycle.shot); wake(); },
});
run('fill'); size(); setPlay(state.playing); circleLine.visible = false;
{ const [p, t2] = pose(wanted()); camera.position.copy(p); controls.target.copy(t2); select(wanted(), false); }
window.LHC = { visit, THREE, scene, camera, controls, renderer, state, cycle, goTo, run, seek, getSnapshot, select, openDevice, openBunches, closeLesson, lesson, loop, metresPerPixel };
requestAnimationFrame(t => { before = t; loop(t); $('load').remove(); setTimeout(prepareTunnel, 300, ...chain); });
