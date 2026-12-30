// Entry point of the ring page: selection, views, labels, panels and the frame loop
import * as THREE from 'three';
import { $, el, min, max, hypot } from '../shared/js/util.js';
import { t, num, say, has, setLink, getLocale, setLocale, languageButtons, translatePage, onLocaleChange } from '../shared/js/i18n.js';
import { typing, pressing } from '../shared/js/keys.js';
import { proof, facts } from '../shared/js/evidence.js';
import { sheets } from '../shared/js/sheet.js';
import { isScene, decodeScene, encodeScene } from '../shared/js/scene-link.js';
import { shareBox, notice } from '../shared/js/share.js';
import { wordList, textLink } from '../shared/js/words.js';
import { texts } from '../shared/locales/index.js';
import en from '../shared/locales/en/ring.js';
import { renderer, scene, camera, controls, canvas, state, wake, FOV, setLens, metresPerPixel, view, fit, resize, flyTo, flying, stopFlight, stepFlight, draw, settle, resolution, cover, calm } from './view.js';
import { POINT, DUMP, LHCB, RADIUS, ring, at, dumpAt } from './ring.js';
import { middle } from './layout.js';
import { ringLine, circleLine } from './machine.js';
import { tunnel, stepTunnel, prepareTunnel, SPOT } from './tunnel.js';
import { stepStraights } from './straights.js';
import { stepTransfers } from './transfers/meshes.js';
import { LINE_VIEWS, PARTS as STOPS } from './transfers/views.js';
import { DETAIL } from './transfers/junctions.js';
import { setLineSize } from './lines.js';
import { STAGES, cycle, goTo, setMode, seek as seekTo, getSnapshot, hits, stepBeams, setReach } from './beams.js';
import { STEPS } from './relay.js';
import { sampleChain, PER_SHOT, TOP } from './physics/chain.js';
import { sampleFill, PROFILE, E1, EVENTS } from './physics/fill.js';
import { groups, PARTS, stepTracks } from './previews.js';
import { injectors, PATHS, markLine } from './injectors.js';
import { stepWorks } from './works.js';
import { showGround } from './ground.js';
import { setupSection, openSection, sectionOpen, stepSection } from './section.js';
import { LEIR, LINAC3, lineAt, stepIons } from './ions.js';
import { halls, HALL, ENDS } from './areas.js';
import { chain, stepChain, HIGH } from './chain.js';
import { stepLines } from './areas/beamlines.js';
import { stepHalls } from './areas/halls.js';
import { NEAR } from './areas/rooms.js';
import { AREAS, MARKS, heightAlong } from './areas/views.js';
import { SPS, PS, BOOSTER, LINAC4 } from './survey.js';
import { lesson, setupLesson, stepLesson, openDevice, openBunches, closeLesson, leaveLesson } from './injectors/lesson.js';
import { setupGuide, startGuide, endGuide, touring, showValues } from './guidecard.js';
import { tableOf } from './table.js';
import { PAGES, DETECTORS, INJECTORS, EXTRA, ALSO, SITE_OF, PLACES, PROOF, MOVED } from './text.js';
import { sceneOf, framing, showExperiment, added } from './experiments/overlay.js';

await texts(en, () => import('../shared/locales/ko/ring.js'));
for (const n of [$('name'), $('toggles')]) n.append(languageButtons()); $('words').append(wordList(), textLink('')); translatePage();

const V = (x, y, z) => new THREE.Vector3(x, y, z), spot = { atlas: POINT(1), alice: POINT(2), cms: POINT(5), lhcb: LHCB };
/* A button with a text of the locale files */
const button = (key, onclick, params, cls = 'btn') => say(el('button', { type: 'button', className: cls, onclick }), key, params);
/* World position from path position, distance outward, height and distance along the beam */
const from = (s, out, up = 0, on = 0) => { const p = typeof s === 'number' ? at(s) : s; return V(p.x+p.ox*out+p.hx*on, up+(p.y ?? 0), p.z+p.oz*out+p.hz*on); };

/* ---------- views ---------- */
const HOME = { ring: [0, 11500, 13500], detectors: [0, 11500, 13500], above: [0, 19000, 1] };
/* target offset [out, up, on] and camera offset [out, up, on] in metres */
const CLOSE = { atlas: [[0, -4, 0], [47, 36, 52]], alice: [[0, -2.5, 4], [36, 26, 27]], cms: [[0, -2.4, 0], [31, 23, 27]], lhcb: [[0, -1, 9], [36, 16, -12]], tunnel: [[-.3, .05, 1.1], [-1.12, .62, -5.9]] };
/* Equipment in the straight sections: path position or frame, target and camera [out, up, on], labels [text, out, up, on] */
const GEAR = {
  inject2: [middle(2)-216, [0, -.1, 1.5], [-3.8, 2, -4.2], [['injectionSeptum', -.2, .13, 3.2], ['lineTI2', .19, -.03, -2.6], ['beamPipesOfTheRing', -.097, .04, -1], ['heliumSupplyLine', .93, -.2, .6]]],
  point3: [middle(3)-177, [0, 0, 1.2], [-3.4, 1.7, -3.4], [['collimatorBeam1', -.1, .11, .3], ['steppingMotors', -.18, -.32, -.3], ['collimatorBeam2', .1, .11, -2], ['fixedAbsorber', -.1, .24, 8.8], ['bendingMagnet', -.2, .36, 12]]],
  point4: [middle(4)-12, [-.1, .2, 1.6], [-6, 3, -7], [['superconductingCavities', -.45, .5, 1.3], ['powerCoupler', -.21, 1.4, -.93], ['waveguide', -.3, .9, -2.4], ['heliumSafetyValve', -.21, 1.4, .15], ['pipeOfBeam2', .21, .04, -4.8]]],
  point6: [middle(6)+30, [0, .1, 4.5], [-4.8, 2.4, 14], [['septumMagnets', -.23, .4, 0], ['coil', -.3, .3, 6.7], ['absorber', -.1, .19, 8.8], ['pipeToTheDumpBeam1', .17, .16, 10.7]]],
  dump: [dumpAt(1, DUMP), [.3, -.4, -1], [-10.5, 6.6, -13], [['graphiteCore', 0, .1, 2.6], ['ironShielding', .9, 1.5, 5], ['endOfTheVacuumLine', 0, .39, -9.5], ['formerConnectingPipe', 1.15, -.55, -5], ['coolingAir', 3.2, 1.3, -4.4]]],
  point7: [middle(7)+203, [0, 0, .8], [-3.5, 1.8, -4.4], [['collimatorAtAnAngle', -.1, .15, -2], ['horizontalCollimator', -.1, .11, 0], ['verticalCollimator', -.1, .12, 2], ['bendingMagnet', -.2, .36, 6.4]]],
  inject8: [middle(8)+154, [.05, 0, .8], [-3.8, 1.9, -5], [['kickerMagnet', .1, .28, -1.6], ['pulseCables', .5, 1, 1.05], ['ionPump', .1, -.47, -1.95], ['beam1', -.097, .04, .3]]],
  linac4: [LINAC4.at(29.2), [.1, -.12, 2.2], [-1.85, .72, -6.2], [['driftTubeLinac', -.2, .3, -2.4], ['couplingCell', 0, .5, .95], ['ccdtlCavity', -.25, .15, 1.5], ['waveguide', -1.3, .99, 1.6], ['surveyTarget', -.31, .62, -.75]]],
  booster: [BOOSTER.at(BOOSTER.L/16*5), [-.1, -.2, .6], [-2.35, .75, -5], [['bendingMagnet', -.29, .5, -.8], ['quadrupoleMagnets', -.34, .45, 2.2], ['fourBeamPipes', 0, 0, .1]]],
  ps: [PS.at(PS.view), [-.35, -.1, 1], [-2.7, .95, -6.2], [['mainMagnet', -.4, .62, -3], ['coil', -.3, .3, -.95], ['ionPump', -.14, -.5, -.02], ['cableTrays', 1.9, 2.3, 4]]],
  sps: [SPS.at(104*SPS.L/216), [-.35, -.05, .6], [-1.72, .5, -6.6], [['dipoleMagnet', -.38, .22, -4.4], ['coilEnd', -.15, .15, -2.36], ['quadrupoleMagnet', -.38, .38, .4], ['sextupoleMagnet', -.2, .27, -1], ['cableTrays', .75, 1.3, 1.5]]],
  cavities: [SPS.at(2864.9), [-.3, 0, .5], [-1.85, .6, -8.6], [['acceleratingCavity', -.3, .3, -2], ['coaxialPowerLine', -.35, 1.1, -6.35], ['support', -.3, -.45, -5.5]]],
};
Object.assign(GEAR, LINE_VIEWS);
/* Shafts and buildings of the eight points, in the same form */
const SITE = {
  site1: [POINT(1), [6, 32, 0], [-240, 52, 78], [['shaftForLargeParts18M', 0, 45, -14], ['secondShaft126M', 0, 45, 17.8], ['atlasCavern', -8, 20, 24], ['serviceCavern', 60, 3, 0], ['liftShaft', -20, 30, 0], ['assemblyHall', 0, 93, 25]]],
  site2: [POINT(2), [-4, 15, 0], [-215, 52, 105], [['mainShaft23M', 0, 28, -24], ['aliceCavern', 0, 13, 12], ['liftShaft', -21, 25, 0], ['galleryBesideTheTunnel', -14, 1, 110], ['assemblyHall', 3, 58, -35]]],
  site3: [POINT(3)-560, [-350, 25, -350], [-1080, 500, -520], [['accessTunnel', -330, 1, -302, POINT(3)-770], ['mainShaft', -651, 35, -595, POINT(3)-770], ['secondShaft', -37, 50, -303, POINT(3)], ['lhcTunnel', 0, 0, -20]]],
  site4: [POINT(4), [8, 68, 5], [-330, 86, 150], [['mainShaft', 22.7, 75, 24], ['cavernWithTheKlystrons', 45, 9, 0], ['liftShaft', -21.6, 70, 0], ['narrowShaft', 57.5, 90, 0], ['galleryBesideTheTunnel', -14, 1, 110], ['surfaceBuilding', 20, 150, 55]]],
  site5: [POINT(5), [-6, 33, 5], [-215, 54, 150], [['shaftForLargeParts205M', 0, 48, 13.5], ['cmsCavern', 0, 15, 24], ['serviceCavern', -30, 9, -50], ['liftShaft', -27, 40, -16], ['assemblyHall', 4, 94, 60]]],
  site6: [POINT(6), [6, 45, 0], [-265, 62, 120], [['mainShaft', 23.6, 60, -28], ['cavern', 45, 9, 0], ['liftShaft', -20, 50, 0], ['narrowShaft', 53, 70, 0], ['galleryBesideTheTunnel', -14, 1, 110]]],
  site7: [POINT(7), [-205, 38, 14], [-470, 165, 440], [['accessTunnel', -200, 1, 12], ['shaft', -379, 50, -12], ['smallCavern', -4, 5, 50], ['lhcTunnel', 0, 0, -110]]],
  site8: [POINT(8), [6, 46, 0], [-275, 64, 125], [['mainShaft', 20, 60, -27], ['lhcbCavern', 45, 12, 0], ['liftShaft', -21, 50, 0], ['narrowShaft', 52, 70, 0], ['galleryBesideTheTunnel', -14, 1, 110]]],
};
/* Linac3 and LEIR, seen from above */
const FLAT = { hx: 0, hz: 1, ox: 1, oz: 0 }, IONS = [{ x: -1433, y: 71.5, z: 4575, ...FLAT }, [1, -1, 0], [-86, 94, 14], []];
const VIEWS = ['ring', 'above', 'injectors', 'tunnel', ...DETECTORS];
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
  if (sceneOf(key)) return ringPose(HOME.ring, framing(sceneOf(key)));
  const k = fit();
  if (CLOSE[key]) { const s = spot[key] ?? SPOT, [t, c] = CLOSE[key], q = key === 'tunnel' ? 1 : k; return [from(s, t[0]+c[0]*q, t[1]+c[1]*q, t[2]+c[2]*q), from(s, ...t)]; }
  const [s, t, c] = GEAR[key] ?? SITE[key] ?? AREAS[key] ?? IONS; if (SITE[key] || AREAS[key]) return [from(s, ...t.map((v, i) => v+c[i]*k)), from(s, ...t)]; return [from(s, ...t.map((v, i) => v+(c[i]-v)*k)), from(s, ...t)];
}
/* Three things that do not depend on each other: follow (the view goes along with the protons until the visitor moves it), the progress of the guided tour (guide.js), and whether the simulation plays (state.playing) */
let selected = 'ring', follow = false, named = 'ring', opening = false; // named: the last view with a name, which a shared address keeps. opening: a shared scene is being set up, and its address stays
const address = hash => { if (!opening) history.replaceState(null, '', location.pathname+location.search+hash); };
export function select(key, move = true) {
  const known = key === 'above' ? 'ring' : key; named = key;
  if (move) { showStop(key, 'start'); closeLesson(); follow = false; const [p, t] = pose(key); flyTo(p, t); }
  if (known !== selected || !$('info').querySelector('.shown')) { selected = known; showInfo(); } ground_.setAttribute('aria-pressed', surfaceOn());
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.key === key)); address(key === 'ring' ? '' : '#'+key); wake();
}
/** Go to the start, the middle or the end of a transfer line */
export function visit(key, stop) { select(key, false); named = `${key}.${stop}`; showStop(key, stop); closeLesson(); follow = false; const [p, t] = pose(`${key}.${stop}`); flyTo(p, t); }
const showStop = (key, stop) => document.querySelectorAll('[data-stop]').forEach(b => b.setAttribute('aria-pressed', b.dataset.stop === `${key}.${stop}`));
const nameKey = key => `place.${key}.name`, nameOf = key => ({ name: `@${nameKey(key)}` }), modelLink = (id, key, cls = 'btn go') => setLink(say(el('a', { className: cls }), key, nameOf(id)), PAGES[id]);
/* Ways into the lesson about the injectors */
const LESSON = { ps: [['inside', () => openDevice('psMain')], ['bunches', openBunches]], sps: [['inside', () => openDevice('spsBend')], ['bunches', openBunches]], cavities: [['inside', () => openDevice('spsRf')]] };
/* All texts share one grid cell and only one is visible, so the panels keep the height of the longest text */
const stack = (box, items) => { box.classList.add('stack'); box.replaceChildren(...items); };
const showOnly = (box, i) => [...box.children].forEach((n, k) => n.classList.toggle('shown', k === i)); // the others are not visible, so a screen reader leaves them out as well
const followBeam = () => { endGuide(); run('chain'); setPlay(!calm.matches); closePanels(); };
/* The ways into the page. The same block is reached by the button "Start" on narrow screens */
const startBlock = () => el('div', { className: 'start' }, button('start.follow', followBeam), button('start.explore', () => { endGuide(); select('ring'); closePanels(); say($('status'), 'start.exploring'); }),
  button('start.detectors', () => { endGuide(); select('detectors'); }), button('start.tour', e => { closePanels(); startGuide(e.currentTarget); }));
/* The four experiments: what each one is for, the model in the ring and the page with the full model */
const detectorRows = () => el('div', { className: 'four' }, ...DETECTORS.map(id => el('div', {}, el('p', {}, say(el('b'), nameKey(id)), say(el('span'), `place.${id}.short`)), el('div', { className: 'also' }, say(button('go.inRing', () => { select(id); closePanels(); }), 'go.preview', nameOf(id), 'tLabel'), say(modelLink(id, 'go.model', 'btn'), 'go.full', nameOf(id), 'tLabel')))));
stack($('info'), PLACES.map(([key]) => {
  const k = `place.${key}`, go = to => () => { const covered = sheet.open; select(to); closePanels(); if (covered) covered.focus({ preventScroll: true }); else { const h = $('info').querySelector('.shown h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); } }, count = t(`${k}.facts`).length, cell = (i, j) => say(el('span'), `${k}.facts.${i}.${j}`);
  const box = el('div', {}, say(el('h2'), nameKey(key)), ...key === 'ring' ? [startBlock()] : [], say(el('p'), `${k}.text`), count ? facts(Array.from({ length: count }, (_, i) => [cell(i, 0), cell(i, 1)]), PROOF[key]) : '');
  if (key === 'injectors') box.append(button('start.follow', followBeam)); if (key === 'detectors') box.append(detectorRows());
  if (DETAIL[key]) box.append(say(el('div', { className: 'also', role: 'group' }, ...STOPS.map(stop => { const b = button(`go.${stop}`, () => { visit(key, stop); closePanels(); }); b.dataset.stop = `${key}.${stop}`; b.setAttribute('aria-pressed', false); return b; })), 'go.along', nameOf(key), 'tLabel'));
  const also = el('div', { className: 'also' }, ...(ALSO[key] ?? []).map(([to, text]) => button(`go.${text}`, go(to))), ...(LESSON[key] ?? []).map(([text, start]) => button(`go.${text}`, () => { closePanels(); endGuide(); start(); }))); if (also.firstChild) box.append(also); if (sceneOf(key)?.page) also.append(modelLink(sceneOf(key).page, 'go.full', 'btn')); if (!PAGES[key]) return box;
  const more = el('p', { className: 'sub' }, say(el('span'), 'go.others')); for (const id of DETECTORS) if (id !== key) more.append(modelLink(id, nameKey(id), ''), ' ');
  also.prepend(modelLink(key, 'go.full')); box.append(more); return box;
}));
function showInfo(key = selected) {
  showOnly($('info'), PLACES.findIndex(p => p[0] === key)); showExperiment(selected, list => notes(list.map(([text, position, to, show = () => true]) => [text, position, { key: to, show }]), 'scene')); const own = !!sceneOf(key); $('experiment').hidden = !own; $('info').classList.toggle('own', own);
  const go = $('go'); go.hidden = !PAGES[key]; if (PAGES[key]) setLink(say(go, 'go.open', nameOf(key)), PAGES[key]);
  document.querySelectorAll('.row').forEach(r => { const on = r.dataset.key === (sceneOf(key)?.parent ?? SITE_OF[key] ?? key); r.classList.toggle('on', on); r.firstChild.setAttribute('aria-pressed', on); });
}
for (const [key, n] of [...PLACES.filter(p => p[1]), ...INJECTORS.map(k => [k, 0])]) {
  const b = el('button', { type: 'button', onclick: () => { select(key); closePanels(); } }, el('b', { textContent: n ? `P${n}` : INJECTORS.indexOf(key)+1 }), say(el('span'), nameKey(key)), say(el('small'), `place.${key}.short`)), row = el('div', { className: 'row' }, say(b, 'panel.goTo', undefined, 'tTitle')); row.dataset.key = key; $(n ? 'points' : 'chain').append(row);
}
for (const key of VIEWS) { const b = button(`view.${key}`, () => select(key), undefined, ''); if (has(`view.${key}Title`)) say(b, `view.${key}Title`, undefined, 'tTitle'); b.dataset.key = key; $('views').append(b); }

/* ---------- experiment rectangles ---------- */
const WIDE = 300, marks = DETECTORS.map(id => {
  const n = PLACES.find(q => q[0] === id)[1], p = at(POINT(n)), g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, 528).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color: 0xe0924a, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-WIDE/2, 0, -264), V(WIDE/2, 0, -264), V(WIDE/2, 0, 264), V(-WIDE/2, 0, 264)]), new THREE.LineBasicMaterial({ color: 0xe0924a, transparent: true, depthWrite: false, toneMapped: false }));
  face.renderOrder = 1; edge.renderOrder = 2; g.add(face, edge); scene.add(g); return { id, p, g, face, edge, half: [WIDE/2, 264], lo: 1, hi: 1e9, k: [1, 1] };
});
/* The other facilities have grey rectangles. They never get smaller than 14 px, so that they can still be seen and selected from far away */
for (const [id, { x, y, z, turn, half }, lo, hi] of MARKS) {
  const p = { x, y, z, ox: Math.cos(turn), oz: -Math.sin(turn), hx: Math.sin(turn), hz: Math.cos(turn) }, g = new THREE.Group(), paint = { color: 0xb4c0c9, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }; g.position.set(x, y, z); g.rotation.y = turn; g.name = `mark.${id}`;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ ...paint, side: THREE.DoubleSide })), edge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([V(-1, 0, -1), V(1, 0, -1), V(1, 0, 1), V(-1, 0, 1)]), new THREE.LineBasicMaterial(paint));
  face.renderOrder = 1; edge.renderOrder = 2; g.add(face, edge); scene.add(g); marks.push({ id, p, g, face, edge, half, lo, hi, grey: true, k: half });
}
const markOn = (m, mpp) => mpp > m.lo && mpp <= m.hi;
let hover = null;
const ray = new THREE.Raycaster(), ground = new THREE.Plane(V(0, 1, 0), 0), hit = V(0, 0, 0);
function markAt(e) {
  const mpp = metresPerPixel(), pad = 5*mpp; let best = null, size = 1e9; if (mpp < NEAR) return null;
  ray.setFromCamera(new THREE.Vector2(e.offsetX/view.w*2-1, 1-e.offsetY/view.h*2), camera);
  for (const m of marks) {                             // where two rectangles overlap, the smaller one is meant
    ground.constant = -(m.p.y ?? 0); if (!markOn(m, mpp) || !ray.ray.intersectPlane(ground, hit)) continue; const x = hit.x-m.p.x, z = hit.z-m.p.z, [a, b] = m.half.map(v => max(v, m.grey ? 7*mpp : v)); if (a*b < size && Math.abs(x*m.p.ox+z*m.p.oz) < a+pad && Math.abs(x*m.p.hx+z*m.p.hz) < b+pad) { best = m.id; size = a*b; }
  }
  return best;
}
const setHover = id => { if (id !== hover) { hover = id; canvas.style.cursor = id ? 'pointer' : ''; wake(); } };
/* A press becomes a drag after 6 px. Only a drag or the wheel takes the view away from a flight or from the beam. The simulation and its time are not touched */
const leave = () => { stopFlight(); if (follow) { follow = false; wake(); } }; let press = null;
canvas.addEventListener('pointerdown', e => { if (e.isPrimary) press = [e.clientX, e.clientY]; else { press = null; leave(); } });
canvas.addEventListener('wheel', e => { leave(); aim = [e.offsetX, e.offsetY]; }, { passive: true });
/* The machines before the LHC lie up to 80 m above it. After the wheel or a drag, the point the view turns around goes along the line of sight to the height of the machine that is meant. The picture stays the same.
   aim: the place of the wheel, or the middle of the view */
let aim = null;
function settleHeight() {
  const from = camera.position, sight = controls.target.clone().sub(from).normalize(), px = 2*Math.tan(camera.fov*Math.PI/360)/view.h, look = d => [d.x, d.y, d.z]; if (aim !== true) ray.setFromCamera(new THREE.Vector2(aim[0]/view.w*2-1, 1-aim[1]/view.h*2), camera);
  const y = (aim === true ? null : heightAlong(look(from), look(ray.ray.direction), 70*px)) ?? heightAlong(look(from), look(sight), 220*px), d = y === null || sight.y > -.08 ? 0 : (y-from.y)/sight.y; aim = null; if (d > controls.minDistance && d < 6e4) { controls.target.copy(from).addScaledVector(sight, d); controls.update(); }
}
canvas.addEventListener('pointermove', e => { if (press && hypot(e.clientX-press[0], e.clientY-press[1]) >= 6) { press = null; leave(); } if (e.pointerType === 'mouse' && !e.buttons) setHover(markAt(e)); });
canvas.addEventListener('pointerup', e => { if (!press) aim = true; if (press && e.isPrimary) { const id = markAt(e); if (id) select(id); else closePanels(); } press = null; });
canvas.addEventListener('pointercancel', () => { press = null; });

/* ---------- labels ---------- */
const ABOVE = ['assemblyHall', 'surfaceBuilding'], labels = [], svg = 'http://www.w3.org/2000/svg';
/* text: the end of a key label.<text>, a whole key, or [key, values] */
function label(text, cls, position, { out, show, key, lead, home }) {
  const [k, params] = [text].flat(), n = say(el(key ? 'button' : 'div', { className: 'lab '+cls }), k.includes('.') ? k : `label.${k}`, params); if (key) { n.type = 'button'; n.onclick = () => select(key); } $('labels').append(n);
  const L = { n, position, out, show, lead, home, on: false }; if (lead) { L.line = document.createElementNS(svg, 'line'); L.dot = document.createElementNS(svg, 'circle'); L.dot.setAttribute('r', 3); $('overlay').append(L.line, L.dot); } labels.push(L);
}
for (const [key, n] of PLACES) if (n && !EXTRA.includes(key)) { const d = DETECTORS.includes(key); label(d ? nameKey(key) : ['panel.point', { n, ...nameOf(key) }], d ? 'main' : 'small', from(POINT(n), d ? WIDE/2 : 0), { out: from(POINT(n), 900), key, show: m => m > (d ? .9 : 1.2) && (d || !SITE[selected]) }); }
/* Names of the injectors: text, class, path, place along it (0 to 1), direction to push the label, selected view, range of scales */
for (const [text, id, f, dx, dz, key, show] of [
  ['sps', 'sps', .37, 0, 1, 'sps', m => m > .3], ['ps', 'ps', .85, .5, 1, 'ps', m => m > .12 && m < 9], ['aroundThePs', 'ps', .85, .5, 1, 'meyrin', m => m >= 9], ['booster', 'booster', .45, -1, -.2, 'booster', m => m > .12 && m < 2.6], ['linac4', 'linac4', .4, -1, .3, 'linac4', m => m > .12 && m < 2.6],
  ['ti2Beam1', 'ti2', .5, -.5, 1, 'ti2', m => m > .9 && m < 14], ['ti8Beam2', 'ti8', .45, .5, -1, 'ti8', m => m > .9 && m < 14], ['tt10', 'tt10', .6, -1, 0, 'tt10', m => m > .3 && m < 5]]) {
  const p = PATHS[id][Math.floor(f*(PATHS[id].length-1))]; label(text, 'small', V(p.x, p.y, p.z), { out: V(p.x+400*dx, p.y, p.z+400*dz), key, show: (m, near) => !near && show(m) });
}
for (const [key, [s, , , parts]] of Object.entries(SITE)) for (const [text, out, up, on, other = s] of parts) label(text, 'fixed', from(other, out, up, on), { lead: true, show: m => selected === key && m > .1 && m < 3.5 && (surfaceOn() || !ABOVE.includes(text)) });
for (const [key, [s, , , parts]] of Object.entries(AREAS)) for (const [text, out, up, on, other = s] of parts) label(text, 'fixed', from(other, out, up, on), { lead: true, show: m => selected === key && m > .01 && m < .5 });
/* Experiments and the ion machines on the map: text, place, direction to push the label, selected view, range of scales */
for (const [text, p, dx, dz, key, show] of [
  ['northArea', HALL.ehn1, -1, -.2, 'ehn1', m => m > .4 && m < 40], ['muonBeam', HALL.ehn2, 1, .2, 'ehn2', m => m > .4 && m < 9], ['awake', HALL.awake, 1, -.6, sceneOf('awake') ? 'awake' : 'areas', m => m > .4 && m < 40 && selected !== 'injectors' || selected === 'awake'], ['hiRadMat', ENDS.hiradmat, -.6, -1, 'hiradmat', m => m > .4 && m < 5],
  ['eastArea', HALL.east, 1, .3, 'eastArea', m => m > .2 && m < 2.6], ['antiprotons', HALL.ad, -1, -.2, 'ad', m => m > .2 && m < 2.6], ['nTOF', ENDS.ntof, -1, -.4, 'ntof', m => m > .2 && m < 2.6], ['isolde', HALL.isolde, .5, -1, 'isolde', m => m > .2 && m < 2.6], ['leadIons', HALL.leir, .2, 1, 'ions', m => m > .2 && m < 2.6]])
  label(text, 'small', p, { out: V(p.x+400*dx, p.y, p.z+400*dz), key, show: (m, near) => !near && show(m) });
for (const [text, p, out, up, on] of [['ionSource', LINAC3.at(-4.7), 0, .5, 0], ['linac3', LINAC3.at(5.8), 0, .5, 0], ['loop', lineAt(17), 0, .4, 0], ['lineToLEIR', lineAt(58), 0, .1, 0], ['leir', LEIR.at(LEIR.L-55.5), 0, .7, 0], ['electronCooler', LEIR.at(LEIR.L-26.1), 0, 2.5, 1.7], ['acceleratingCavities', LEIR.at(LEIR.L-63.7), 0, 1, 0], ['powerSupplies', lineAt(62), 4.6, .7, 0]])
  label(text, 'fixed', from(p, out, up, on), { lead: true, show: m => selected === 'ions' && m > .05 && m < .5 });
for (const id of DETECTORS) for (const [text, out, up, on] of PARTS[id]) label(text, 'fixed', from(spot[id], out, up, on), { lead: true, show: (m, near) => near === id && m < .2 });
/* Parts in the tunnel. The last value tells from where a part is in sight: 1 inside the tunnel, 2 outside, 3 both */
for (const [text, out, up, on, from_] of [['dipoleMagnet', -.33, .32, -2.2, 3], ['jointWithBellows', -.3, .4, .2, 3], ['quadrupoleMagnet', -.33, .32, 1.6, 3], ['heliumConnection', 0, .93, 3.24, 3], ['beamLossMonitor', -.56, .02, 3.2, 3], ['heliumSupplyLine', .72, -.29, -4, 2], ['cableTrays', .98, 1.24, -1.2, 3], ['coolingWater', -.44, 1.72, .6, 1]])
  label(text, 'fixed', from(SPOT, out, up, on), { lead: true, home: at(SPOT), show: (m, near, d, inside) => d < 60 && m < .05 && from_ & (inside ? 1 : 2) });
for (const [s, , , parts] of Object.values(GEAR)) for (const [text, out, up, on] of parts) label(text, 'fixed', from(s, out, up, on), { lead: true, home: from(s, 0), show: (m, near, d) => !lesson.tab && d < 45 && m*view.h < 30 });
/* Names that come and go: those of the parts of a model that is cut open, and those of a scene of js/experiments. list: [text, place, is it an arrow? or { key: view behind it, show }] */
function notes(list, tag = 'part') {
  for (const L of labels.splice(0).reduce((o, L) => { if (L.note === tag) { L.n.remove(); L.line.remove(); L.dot.remove(); } else o.push(L); return o; }, [])) labels.push(L);
  for (const [text, position, more] of list) { label(text, more?.key ? 'small' : more === true ? 'fixed arrow' : 'fixed', position, { lead: true, key: more?.key, show: more?.show ?? (m => m < .03) }); const L = labels.at(-1); L.note = tag; L.line.style.display = L.dot.style.display = 'none'; }
}
const a = V(0, 0, 0), b = V(0, 0, 0);
function placeLabels(mpp, near, inside) {
  const W = view.w, H = view.h, R = W-view.right, B = H-view.bottom, used = Array.from({ length: Math.round(strip.height/26) }, (_, i) => [8+strip.width/2, 22+26*i, strip.width]), t = controls.target, wanted = $('oLab').checked && !state.bare;
  for (const L of labels) {
    a.copy(L.position).project(camera); const x = (a.x+1)/2*W, y = (1-a.y)/2*H; let on = wanted && a.z < 1 && x > -40 && x < R+(view.right ? 0 : 40) && y > -20 && y < B+(view.bottom ? 0 : 20) && L.show(mpp, near, L.home && hypot(t.x-L.home.x, t.z-L.home.z), inside) && !(L.lead && y < 50), X = x, Y = y;
    if (on) {
      if (!L.on) L.n.style.display = 'block'; L.w ??= L.n.offsetWidth; const w = L.w, h = 26;
      if (L.lead) Y = y-44; else { b.copy(L.out).project(camera); let dx = (b.x+1)/2*W-x, dy = (1-b.y)/2*H-y; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const r = 14+Math.abs(dx)*w/2+Math.abs(dy)*h/2; X += dx*r; Y += dy*r; }
      X = min(R-w/2-4, max(w/2+4, X)); const hit = () => used.find(u => Math.abs(u[0]-X) < (u[2]+w)/2+4 && Math.abs(u[1]-Y) < h+3);
      for (let t = 0; t < 6; t++) { const c = hit(); if (!c) break; Y = c[1]+(L.lead || Y < c[1] ? -1 : 1)*(h+4); }
      if (hit() || (L.lead ? Y < h/2+2 : Y < h/2 || Y > B-h/2)) { on = false; L.n.style.display = 'none'; } // no room left
      else used.push([X, Y, w]);
      L.n.style.transform = `translate(${Math.round(X-w/2)}px,${Math.round(Y-h/2)}px)`;
      if (L.lead) { for (const [k, v] of [['x1', x], ['y1', y], ['x2', X], ['y2', Y+13]]) L.line.setAttribute(k, v.toFixed(1)); L.dot.setAttribute('cx', x.toFixed(1)); L.dot.setAttribute('cy', y.toFixed(1)); }
    }
    if (on !== L.on) { L.on = on; if (!on) L.n.style.display = 'none'; if (L.lead) L.line.style.display = L.dot.style.display = on ? '' : 'none'; }
  }
}
for (const L of labels) if (L.lead) L.line.style.display = L.dot.style.display = 'none';
onLocaleChange(() => { for (const L of labels) L.w = undefined; strip.text = ''; shownMode = ''; wake(); }); // the widths are measured again, nothing is built again

/* ---------- simulated fill ---------- */
/* Two simulations share the panel: a fill of the LHC with the total energy E, and one shot through the injectors with the kinetic energy T.
   A curve is a list of [step, how far through it, height 0..1]. null breaks the line where a value does not exist */
const even = n => Array.from({ length: n+1 }, (_, j) => j/n), sampled = (value, n = 40) => STAGES.flatMap((_, i) => even(n).map(t => [i, t, value(i, t)]));
const filling = b => [...Array.from({ length: EVENTS }, (_, k) => (k+1)/(EVENTS+1)).flatMap(t => [[0, t, sampleFill(0, t-1e-9)], [0, t, sampleFill(0, t)]]), [2, 1, sampleFill(2, 1)], ...even(80).map(t => [3, t, sampleFill(3, t)]), [4, 1, sampleFill(4, 1)]].map(([i, t, o]) => [i, t, o.bunchesByBeam[b]/PROFILE.bunches]);
const counts = sampled((i, t) => (sampleChain(i, t).bunches ?? 0)/PER_SHOT, 200), RUNS = {
  fill: ['panel.fillTab', STAGES, [['read.energyE', 'read.maxE', [sampled((i, t) => { const E = sampleFill(i, t).totalGeV; return E === null ? null : E/E1; })]], ['read.bunches', 'read.maxFill', [[[0, 0, 0], ...filling(0)], [[0, 0, 0], ...filling(1)]]]]],
  chain: ['panel.chainTab', STEPS, [['read.energyT', 'read.logT', [sampled((i, t) => Math.log(sampleChain(i, t).kineticGeV/4.5e-5)/Math.log(TOP/4.5e-5))]], ['read.bunches', 'read.maxChain', [counts]]]] };
const curve = points => points.reduce((d, [i, t, v], k) => v === null ? d : `${d}${k && points[k-1][2] !== null ? 'L' : 'M'}${((i+t)*100).toFixed(2)} ${(38-34*v).toFixed(1)}`, '');
const stageKey = (mode, i) => `stage.${mode}.${RUNS[mode][1][i][0]}`;
stack($('stagetext'), ['fill', 'chain'].flatMap(mode => RUNS[mode][1].map((_, i) => say(el('p'), `${stageKey(mode, i)}.text`))));
const tabsOf = Object.entries(RUNS).map(([mode, [name]]) => { const b = button(name, () => { endGuide(); run(mode); }, undefined, ''); say(b, `panel.${mode}Title`, undefined, 'tTitle'); $('modes').append(b); return [mode, b]; });
let shownMode = '';
/* Buttons and curves of the simulation that is played */
function showMode(mode) {
  shownMode = mode; shownStage = ''; for (const [m, b] of tabsOf) b.setAttribute('aria-pressed', m === mode); const [, steps, curves] = RUNS[mode];
  $('stages').replaceChildren(...steps.map((_, i) => el('button', { type: 'button', onclick: () => { endGuide(); goTo(i); follow = mode === 'chain' && lesson.tab !== 'device'; if (follow) closeLesson(); shownStage = ''; } }, say(el('span'), `${stageKey(mode, i)}.name`), say(el('small'), `${stageKey(mode, i)}.time`))));
  curves.forEach(([name, top, lines], k) => { const [label, g] = draws[k]; say(label.firstChild, name); say(label.lastChild, top); [...g.children].forEach((p, j) => p.setAttribute('d', lines[j] ? curve(lines[j]) : '')); g.classList.toggle('two', lines.length > 1); });
  showTable(mode);
}
function run(mode) { closeLesson(); setMode(mode); follow = mode === 'chain'; showMode(mode); wake(); }
/** Stop at exactly this moment without moving the view: { mode: 'fill' | 'chain', stageIndex: 0..4, t: 0..1, shot: 0 | 1 } */
export function seek(to) { follow = false; return seekTo(to); }
/* What the view shows in each step of the injector chain */
const WATCH = [['linac4', 'lt', 'booster'], ['booster', 'btp'], ['ps', 'btp'], ['sps', 'tt10'], ['sps']];
const watched = (i, shot) => [...WATCH[i], ...(i === 4 ? [shot ? 'ti8' : 'ti2'] : [])].flatMap(id => PATHS[id]).map(q => V(q.x, q.y, q.z));
function goAlong(i, shot) {
  const [p, t] = ringPose(HOME.ring, watched(i, shot)); flyTo(p, t);
  selected = named = STEPS[i][2]; showInfo(); address(''); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', false));
}
const setPlay = on => { state.playing = on; wake(); };
$('play').onclick = () => setPlay(!state.playing);
/* Energy and bunches over the whole fill. Every stage has the same width */
const draws = [0, 1].map(() => {
  const g = document.createElementNS(svg, 'svg'); g.setAttribute('viewBox', '0 0 500 40'); g.setAttribute('preserveAspectRatio', 'none'); g.append(document.createElementNS(svg, 'path'), document.createElementNS(svg, 'path')); return [el('span', {}, el('span'), el('small')), g];
});
const cursor = el('i'); $('plots').append(...draws.flat(), cursor, say(el('p', { className: 'axis' }), 'read.axis'));
/* Beam status, with the names used on the real LHC status screen. there: is this beam in the ring? */
const FLAGS = [['permit', i => i < 3], ['presence', (i, there) => there], ['devices', i => i === 2], ['stable', i => i === 2]];
const flags = FLAGS.map(([name, test]) => { const cells = [0, 1].map(() => el('td')); $('flags').tBodies[0].append(el('tr', {}, say(el('th', { scope: 'row' }), `flag.${name}`), ...cells)); return { test, cells }; });
const put = (id, text) => { const n = $(id); if (n.textContent !== text) n.textContent = text; };
/* Three digits after the point, or none if they are all zero */
const digits = v => num(v, Math.abs(v-Math.round(v)) < 5e-4 ? 0 : 3), energyText = v => v < .01 ? `${num(v*1000, 2)} MeV` : v < 1 ? `${num(v*1000)} MeV` : v < 1000 ? `${digits(v)} GeV` : `${num(v/1000, 3)} TeV`;
/* The table with the numbers of the five steps. A step without beam, a pulse without bunches and a count of zero are three different things */
function showTable(mode) {
  const chain = mode === 'chain', energy = v => v === null ? t('table.none') : energyText(v), both = ([a, b]) => a === b ? t('table.perBeam', { n: num(a) }) : `${num(a)} | ${num(b)}`, bunches = v => v === null ? t('table.pulse') : chain ? num(v) : both(v), range = (a, b) => a === b ? a : `${a} → ${b}`;
  say($('tableNote'), chain ? 'table.noteChain' : 'table.noteFill'); say($('tableE'), chain ? 'read.energyT' : 'read.energyE'); $('table').tBodies[0].replaceChildren(...tableOf(mode).flatMap(r => { const k = stageKey(mode, r.stageIndex);
    return [el('tr', {}, el('th', { scope: 'row', rowSpan: 2 }, say(el('span'), `${k}.name`), say(el('small'), `${k}.time`)), el('td', { textContent: range(...r.energy.map(energy)) })), el('tr', {}, el('td', { textContent: range(...r.bunches.map(bunches)) }))]; }));
}
/* A line over the picture: the place the view shows, which is not always where the beam is, and the way back to the beam */
const strip = { width: 0, height: 0, text: '', place: el('span'), brief: [el('span', { id: 'briefAt', className: 'brief' }), el('span', { id: 'briefE', className: 'brief' })], tracks: say(el('span', { className: 'sketch' }), 'sketch.tracks'), resume: button('strip.resume', () => { follow = true; closeLesson(); goAlong(cycle.stage, cycle.shot); wake(); }) };
$('strip').append(say(el('span', { className: 'example' }), 'strip.example'), strip.place, ...strip.brief, strip.tracks, strip.resume);
function showStrip(sketched) {
  const back = cycle.mode === 'chain' && !follow && !touring() && !lesson.tab, now = [selected, sketched, back].join(); if (now === strip.text) return; strip.text = now;
  say(strip.place, 'strip.place', nameOf(selected)); strip.tracks.hidden = !sketched; if (!back && document.activeElement === strip.resume) canvas.focus({ preventScroll: true }); strip.resume.hidden = !back; strip.width = $('strip').offsetWidth; strip.height = $('strip').offsetHeight;
}
/* Values on request, as one sentence for a screen reader and for everybody else */
$('now').onclick = () => { const c = cycle, chain = c.mode === 'chain', plain = id => $(id).textContent; $('sentence').textContent = t('read.sentence', { stage: `@${stageKey(c.mode, c.stage)}.name`, where: plain('where'), state: plain('state'), first: plain('rEn'), a: plain('rE'), second: plain('rFn'), b: plain('rF'), speed: plain('rV'), turns: plain('rT'), field: plain('rB'), bunches: chain || c.now.bunchesByBeam[0] !== c.now.bunchesByBeam[1] ? plain('rN') : t('table.perBeam', { n: num(c.now.bunchesByBeam[0]) }) }); };
for (const [id, record] of [['rV', 'beam.speed'], ['rT', 'beam.turns'], ['rB', 'beam.field'], ['slow', 'beam.slow'], ['dot', 'beam.dot']]) { const [b, note] = proof(record), dd = $(id); dd.previousElementSibling.append(' ', b); dd.after(note); }
let shownStage = '', marked = '', placed = false; // placed: the view is there already
function readouts(mpp) {
  const c = cycle, o = c.now, chained = c.mode === 'chain', step = `${c.mode} ${c.stage} ${c.shot}`; if (shownMode !== c.mode) showMode(c.mode);
  if (shownStage !== step) { [...$('stages').children].forEach((b, i) => b.setAttribute('aria-pressed', i === c.stage)); shownStage = step; showOnly($('stagetext'), c.stage+(chained ? STAGES.length : 0)); say($('modename'), `mode.${STAGES[chained ? 0 : c.stage][0]}`); say($('status'), 'read.step', { i: c.stage+1, stage: `@${stageKey(c.mode, c.stage)}.name` }); $('sentence').textContent = ''; if (chained && follow && !placed) goAlong(c.stage, c.shot); placed = false; }
  put('play', t(state.playing ? 'panel.pause' : 'panel.play')); $('plots').style.setProperty('--at', ((c.stage+c.t)/STAGES.length).toFixed(4));
  const there = chained ? [0, 1].map(b => b === c.shot && o.enteredLhc > 0) : o.bunchesByBeam.map(n => n > 0);
  for (const { test, cells } of flags) cells.forEach((n, b) => { const on = `${test(chained ? 0 : c.stage, there[b])}`, text = t(`flag.${on}`); if (n.textContent !== text) n.textContent = text; n.className = on; });
  /* The injectors are described by the kinetic energy T, the LHC by the total energy E. The other one is given below */
  const noBeam = t('read.noBeam'), noRing = t('read.noRing'), T = o.kineticGeV === null ? noBeam : energyText(o.kineticGeV), E = o.totalGeV === null ? chained ? t('read.noIons') : noBeam : energyText(o.totalGeV), [first, second] = chained ? [T, E] : [E, T], names = chained ? ['T', t('read.kinetic'), t('read.total')] : ['E', t('read.total'), t('read.kinetic')];
  put('eN', names[0]); put('rE1', first); put('rE2', t('read.other', { name: names[2], value: second })); put('rEn', names[1]); put('rE', first); put('rFn', names[2]); put('rF', second);
  put('rV', o.beta === null ? noBeam : (o.betaApproximate ? '≈ ' : '')+num(o.beta*100, 7)); put('rT', o.turnsHz === null ? chained ? noRing : noBeam : num(o.turnsHz)); put('rB', o.fieldT === null ? noRing : `${num(o.fieldT, 2)} T`);
  put('tN', t(chained ? 'read.bunches' : 'read.bunchesBoth')); put('rN', !chained ? o.bunchesByBeam.map(n => num(n)).join(' | ') : o.bunches === null ? t('read.long') : c.stage === 4 ? t('read.arrived', { n: o.enteredLhc, all: o.bunches }) : num(o.bunches));
  const current = chained ? o.segmentId : DETAIL[selected] ? selected : ''; if (current !== marked) markLine(marked = current); // the line in use stands out on the map
  put('where', t(`where.${o.segmentId}`)); put('state', t(`state.${chained ? o.species === 'H-' ? 'ions' : o.segmentId === 'lhc' ? o.arrival === 'complete' ? 'whole' : 'first' : 'forBeam' : o.quantityContext === 'setpoint' ? 'empty' : there[0] && there[1] ? 'both' : there[0] ? 'only1' : 'only2'}`, { n: c.shot+1 }));
  put('briefAt', `${t('panel.beam')} ${$('where').textContent}, ${$('state').textContent}`); put('briefE', t('strip.brief', { name: names[1], value: first, n: $('rN').textContent }));
  if (touring()) showValues([['rEn', 'rE'], ['rFn', 'rF'], ['tN', 'rN'], ['', 'rT', 'read.turns'], ['', 'rB', 'read.field'], ['', 'rV', 'read.speed']].map(([n, v, k]) => [n ? $(n).textContent : t(k), $(v).textContent]));
  const slow = c.slow, r = 10**Math.floor(Math.log10(slow)-1); put('slow', t('read.times', { n: num(Math.round(slow/r)*r) })); put('dot', c.fine ? t('read.slotsOr', { a: num(c.fine), b: num(c.slots) }) : c.slots > 1 ? t('read.slots', { n: num(c.slots) }) : t(c.slots ? 'read.one' : 'read.sketch'));
  let n = 10**Math.floor(Math.log10(mpp*120)); n *= mpp*120/n >= 5 ? 5 : mpp*120/n >= 2 ? 2 : 1; if (lesson.tab === 'device' && mpp < .015) n = 1; $('scale').firstElementChild.style.width = `${(n/mpp).toFixed(0)}px`; put('scaleText', n >= 1000 ? `${num(n/1000)} km` : n >= 1 ? `${num(n)} m` : `${num(n*100)} cm`);
  $('north').firstElementChild.setAttribute('transform', `rotate(${(controls.getAzimuthalAngle()*180/Math.PI).toFixed(1)})`);
}
$('scale').lastElementChild.id = 'scaleText';

/* ---------- display options ---------- */
$('oLab').onchange = () => wake();
say($('circle'), 'panel.circleNote', { r: num(RADIUS.circle), min: num(RADIUS.min), max: num(RADIUS.max) });
const showCircle = () => { circleLine.visible = $('oCircle').checked || guided; $('circle').hidden = !$('oCircle').checked; wake(); }; let guided = false; // guided: a step of the tour compares the ring with the circle
$('oCircle').onchange = e => { showCircle(); if (e.target.checked && metresPerPixel() > 3) select('above'); };
const setBare = on => { if (on) { closeLesson(); endGuide(); } state.bare = on; document.body.classList.toggle('bare', on); $(on ? 'show' : 'hide').focus({ preventScroll: true }); wake(); };
$('hide').onclick = () => setBare(true); $('show').onclick = () => setBare(false);
/* The ground and the buildings on it: shown in the views of the shafts and halls, hidden elsewhere, until the visitor decides */
let surface = null; const surfaceOn = () => surface ?? !!SITE[selected], ground_ = $('ground'), markGround = () => ground_.setAttribute('aria-pressed', surfaceOn());
ground_.onclick = () => { surface = !surfaceOn(); markGround(); wake(); };
setupSection({ go: key => select(key), key: () => selected, high: () => controls.target.y > HIGH && metresPerPixel() < 9,
  /* A view of everything is fitted again to the smaller or larger room, unless the visitor has moved it */
  fits: () => !opening && !follow && (HOME[named] || SHOWS[named]) && camera.position.distanceTo(pose(named)[0]) < .01*camera.position.distanceTo(controls.target), refit: () => { const [p, t] = pose(named); flyTo(p, t); } });
$('reset').onclick = () => { surface = null; openSection(false); $('oLab').checked = true; $('oCircle').checked = false; endGuide(); showCircle(); run('fill'); setPlay(!calm.matches); select('ring'); closePanels(); };
/* Esc closes what was opened last: a panel on a narrow screen, then the card */
addEventListener('keydown', e => {
  if (typing(e)) return; if (e.code === 'KeyH' && !e.repeat) setBare(!state.bare); else if (e.code === 'Space' && !pressing(e)) { e.preventDefault(); if (!e.repeat) setPlay(!state.playing); }
  else if (e.code === 'Escape') { const open = sheet.open; if (open) { closePanels(); open.focus(); } else if (touring()) endGuide(); else if (lesson.tab) leaveLesson(); else if (sectionOpen()) { openSection(false); $('depth').focus({ preventScroll: true }); } }
});
const tabs = [...document.querySelectorAll('#toggles [data-p]')];
/* The start block opens without moving the view, and the other text comes back when it closes */
const sheet = sheets(tabs, b => { const start = b?.id === 'startTab'; showInfo(start ? 'ring' : selected); if (start) $('info').querySelector('.shown button').focus({ preventScroll: true }); hidden(); });
function closePanels() { sheet.close(); }
/* The part of the view behind an open panel. Tools and the simulation are covered as well, so it is not the whole panel */
const hidden = () => { const b = sheet.open, r = b && $(b.dataset.p).getBoundingClientRect(), v = $('view').getBoundingClientRect(); cover(0, r && !$(b.dataset.p).classList.contains('full') ? max(0, v.bottom-r.top) : 0, 'sheet', r ? strip.height : 0); };
new ResizeObserver(hidden).observe($('view'));
/* Simple view: only what a class needs on the wall */
const simple = $('simple'); simple.onclick = () => simple.setAttribute('aria-pressed', document.body.classList.toggle('simple'));

/* ---------- frame loop ---------- */
/* Path position in the LHC closest to a place */
const pathAt = (x, z) => ring.reduce((b, p) => hypot(p.x-x, p.z-z) < hypot(b.x-x, b.z-z) ? p : b).s;
const ramp = (x, lo, hi) => { const t = min(1, max(0, (x-lo)/(hi-lo))); return t*t*(3-2*t); };
let before = 0;
export function loop(now) {
  requestAnimationFrame(loop); const ms = now-before, dt = min(.1, max(0, ms/1000)); before = now;
  stepFlight(dt); controls.update(); if (aim && !flying()) settleHeight(); if (state.dirty <= 0 && !state.playing) return settle(now); state.dirty--;
  const t = controls.target; let mpp = metresPerPixel(); const high = t.y > HIGH, near = mpp < .25 && !high ? DETECTORS.find(id => { const p = groups[id].position; return hypot(p.x-t.x, p.z-t.z) < 40; }) : undefined;
  const far = ramp(mpp, .7, 1.4);
  const reach = camera.position.distanceTo(t); tunnel.visible = mpp < .9; setLens(near ? FOV : lesson.tab === 'device' ? 40 : FOV+22*(1-ramp(reach, 11, 32)));
  stepStraights(t, reach); const hosted = [stepTunnel(t, high ? max(reach, 171) : reach), stepChain(t, reach, mpp)].some(Boolean), way = stepTransfers(t, reach, mpp, hosted), low = !!near || !high && reach < 45; stepHalls(t, mpp, low); const lined = stepLines(t, reach, mpp, low), inside = hosted || way.inside || lined, close = mpp < .9 && !near && reach < 170; setReach(close, inside, close && high, way.id); const { clock, colliding } = stepBeams(dt, { close: reach < 40, inside, get at() { return pathAt(t.x, t.z); } });
  /* Each line gives way to the model only where the viewer is close to it. Farther along it stays, so the ring and the machines never vanish from a picture */
  const shown = !near && !inside, slim = ramp(mpp, .3, .9), give = min(.35, max(.1, 1.2*mpp)); ringLine.visible = shown; ringLine.u.fade.value.set(give, give*1.86); ringLine.u.slim.value = .3+.7*slim;
  injectors.visible = shown; for (const l of injectors.children) { l.u.fade.value.set(high ? give : .1, high ? give*1.86 : .3); l.u.slim.value = .4+.6*slim; }
  for (const id of DETECTORS) groups[id].visible = mpp < 1.4;
  const open = surfaceOn(); stepWorks(t, mpp, low || sceneOf(selected)?.experiment === 'lhcf', open); showGround(open && !low && !inside); stepSection(t, selected, near && Object.keys(SITE_OF).find(k => SITE_OF[k] === near)); // a viewer in the tunnel would look at the back of the cavern walls, and the buildings above would cover LHCf
  stepIons(t, mpp, way.inside); halls.visible = !near && mpp > NEAR && mpp < 9;
  for (const m of marks) {
    const on = hover === m.id, fade = m.grey ? markOn(m, mpp) ? ramp(mpp, m.lo, m.lo*1.12) : 0 : far; m.g.visible = fade > 0; m.face.material.opacity = fade*(m.grey ? on ? .5 : .14 : on ? .55 : .3); m.edge.material.opacity = fade; if (!m.grey) continue;
    m.g.scale.set(max(m.half[0], 7*mpp), 1, max(m.half[1], 7*mpp)); for (const o of [m.face, m.edge]) o.material.color.set(on ? 0xe0924a : 0xb4c0c9);
  }
  for (const h of hits) h.visible &&= mpp > .3;
  stepLesson(); stepTracks(near, clock, colliding); if (near && near !== selected && !flying()) select(near, false);
  camera.updateMatrixWorld(); showStrip(!!near && colliding); placeLabels(mpp, near, inside); readouts(mpp); draw(close, now, ms);
}
const size = () => { resize(); setLineSize(view.w, view.h, renderer.getPixelRatio()); };
new ResizeObserver(size).observe($('view'));
/* On narrower screens the comments and the beam status move into the panel with the readings */
const narrow = matchMedia('(max-width:1240px)'), arrange = () => (narrow.matches ? $('right') : $('band')).append($('notes')); narrow.onchange = arrange; arrange();
const wanted = () => { const h = location.hash.slice(1), k = Object.hasOwn(MOVED, h) ? MOVED[h] : h; return VIEWS.includes(k) || PLACES.some(v => v[0] === k) ? k : 'ring'; };
/* ---------- shared scenes ---------- */
const RULES = { kind: 'ring', first: 'ring', moved: MOVED, views: [...new Set([...VIEWS, ...PLACES.map(p => p[0]), ...Object.keys(DETAIL).flatMap(id => STOPS.map(stop => `${id}.${stop}`))])] };
const sceneNow = () => encodeScene({ lang: getLocale(), view: named, mode: cycle.mode, stage: cycle.stage, t: cycle.t, shot: cycle.shot, follow, labels: $('oLab').checked, circle: $('oCircle').checked, ...surface !== null && { surface }, ...sectionOpen() && { section: true } }, RULES);
/* Put the view there at once, without a flight */
const stand = ([p, target]) => { stopFlight(); camera.position.copy(p); controls.target.copy(target); controls.update(); };
/** Set up a scene from an address: the simulation, the view, the marks, and only then the first picture. It always starts stopped. A refused address gives the start view */
function openScene(hash) {
  const { scene: s, error, ignored = [] } = decodeScene(hash, RULES), c = s ?? { view: 'ring', mode: 'fill', stage: 0, t: 0, shot: 0, follow: false, labels: true, circle: false }; opening = true;
  endGuide(); closeLesson(); closePanels(); $('oLab').checked = c.labels; $('oCircle').checked = c.circle; surface = c.surface ?? null; showCircle(); showMode(c.mode); seekTo({ mode: c.mode, stageIndex: c.stage, t: c.t, shot: c.shot });
  if (c.follow) { goAlong(c.stage, c.shot); follow = placed = true; stand(ringPose(HOME.ring, watched(c.stage, c.shot))); }
  else { const [key, stop] = c.view.split('.'); select(key, false); follow = false; if (stop) { named = c.view; showStop(key, stop); } else showStop(key, 'start'); stand(pose(c.view)); }
  openSection(!!c.section); if (c.section && !c.follow) stand(pose(c.view)); shownStage = ''; opening = false; if (error) { console.warn(`Scene refused: ${error}`); notice('share.refused'); } else notice(ignored.length ? 'share.ignored' : null); if (s?.lang && s.lang !== getLocale()) setLocale(s.lang, { keep: false }); wake();
}
$('oLab').closest('section').append(...shareBox(sceneNow));
addEventListener('hashchange', () => { if (isScene(location.hash)) return openScene(location.hash); notice(null); select(wanted()); });
setupLesson({
  from, notes, fly: flyTo, ring: path => ringPose(HOME.ring, path.map(p => V(p.x, p.y, p.z))), hold: () => { follow = false; },
  mark: key => select(key, false),                     // the text on the right follows, the camera stays
  follow: () => { follow = true; if (cycle.mode === 'chain') goAlong(cycle.stage, cycle.shot); wake(); },
});
/* The guided tour. It moves the view and stops the simulation at the moment of each step */
setupGuide({
  left: () => { guided = false; showCircle(); },
  show: (step, m) => {
    closeLesson(); guided = !!step.circle; showCircle(); seek(m.seek()); if (!m.map) return select(m.key);
    const [p, target] = ringPose(HOME.ring, m.map.flatMap(id => PATHS[id]).map(q => V(q.x, q.y, q.z))); select(m.key, false); flyTo(p, target);
  },
});
run('fill'); size(); setPlay(state.playing); circleLine.visible = false;
if (isScene(location.hash)) openScene(location.hash); else { stand(pose(wanted())); select(wanted(), false); }
window.LHC = { resolution, sceneNow, openScene, startGuide, endGuide, isFollowing: () => follow, visit, THREE, scene, camera, controls, renderer, state, cycle, goTo, run, seek, getSnapshot, added, select, openDevice, openBunches, closeLesson, lesson, loop, metresPerPixel };
requestAnimationFrame(t => { before = t; loop(t); $('load').remove(); setTimeout(prepareTunnel, 300, ...chain); });
