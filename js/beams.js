// The two beams and one fill of the machine: injection, ramp, collisions, dump, ramp down
import * as THREE from 'three';
import { max, min } from '../shared/js/util.js';
import { scene, state, metresPerPixel, wake, unit } from './view.js';
import { C, POINT, DUMP, dumpAt } from './ring.js';
import { beamPath } from './machine.js';
import { injection } from './injectors.js';
import { strip, line, SLOT, density } from './lines.js';
import { STEPS, relay, readings, pace, drawRelay, hideRelay } from './relay.js';

const E0 = 450, E1 = 6800, PROTON = .9382720813, LIGHT = 299792458;    // GeV, GeV, GeV, m/s
export const BUNCHES = 2460, TRAINS = 17;                              // per beam in 2025: 17 trains of 144 bunches and a short one
/* Stage: name, real duration, seconds on screen, points that are active, text */
export const STAGES = [
  ['Injection', '16+ min', 12, [2, 8], 'The Super Proton Synchrotron sends in protons at 450 GeV. Beam 1 comes down line TI 2 to Point 2, beam 2 down line TI 8 to Point 8, in about 17 trains each.'],
  ['Ramp', '~20 min', 14, [4], 'Radio-frequency cavities at Point 4 push the protons once per turn, by about 0.5 MeV. The dipole field rises in step to keep them on the same path. Their speed hardly changes, because they already move at almost the speed of light.'],
  ['Collisions', 'hours', 16, [1, 2, 5, 8], 'The beams cross inside the four experiments. They swap sides there, so both travel the same distance per turn.'],
  ['Dump', '89 µs', 7, [6], 'Fast magnets at Point 6 steer both beams out of the ring within a single turn, into blocks at the end of straight tunnels.'],
  ['Ramp down', '~20 min', 6, [], 'With the ring empty, the magnets return to the field they need for the next injection.'],
];
/** Beam modes as the LHC operators call them, one per stage */
export const MODES = ['Injection physics beam', 'Ramp', 'Stable beams', 'Beam dump', 'Ramp down'];
/* mode: 'fill' for a fill of the LHC, 'chain' for one shot through the injectors. shot: 0 for beam 1, 1 for beam 2 */
export const cycle = { mode: 'fill', shot: 0, stage: 0, t: 0, energy: E0, bunches: 0, field: 0, speed: 0, slow: 1, slots: 36 };
export const goTo = i => { cycle.stage = i; cycle.t = cycle.mode === 'chain' && !state.playing ? .55 : 0; wake(); };
export const setMode = mode => { cycle.mode = mode; cycle.shot = 0; goTo(0); };

const geo = strip(beamPath), B1 = 0x6fb1f0, B2 = 0xf0705c, pairs = [];
for (const [dir, color, way] of [[1, B1, 1], [-1, B2, -1]]) {
  const g = dir > 0 ? geo : geo.clone(); if (dir < 0) for (const k of ['lane', 'half_']) g.setAttribute(k, new THREE.Float32BufferAttribute(geo.attributes[k].array.map(v => -v), 1));
  const base = { color, width: 7, gap: 7, dots: .8, dir: way, order: 4 }, front = line(g, base), ghost = line(g, { ...base, alpha: .4, over: true, order: 5 }); // the second one shows through magnets and detectors
  pairs.push({ way, front, ghost, all: [front, ghost] }); scene.add(front, ghost);
}
/* Lines into and out of the ring */
function dump(dir, color) {
  const m = line(strip(Array.from({ length: 41 }, (_, i) => dumpAt(dir, i/40*DUMP))), { width: 7, dots: .8, gap: 0, dir, order: 3, color, from: POINT(6) }); scene.add(m); return m;
}
const into = [['ti2', 1, B1], ['ti8', -1, B2]].map(([id, dir, color]) => { const m = line(injection(id, dir), { color, width: 7, dots: .8, dir, order: 3 }); scene.add(m); return m; });
const out = [dump(1, B1), dump(-1, B2)];

/* Flashes at the collision points */
export const hits = [];
export function addFlash(position) {
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, dpr: { value: 1 } },
    vertexShader: 'uniform float dpr; void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = 18.*dpr; }',
    fragmentShader: 'uniform float k; void main(){ float d = length(gl_PointCoord-.5)*2.; float a = (1.-smoothstep(.45,.55,d))*k; if (a < .01) discard; gl_FragColor = vec4(1.,.93,.75,a); }' }));
  m.position.copy(position); m.renderOrder = 6; m.frustumCulled = false; scene.add(m); hits.push(m);
}

const FACTORS = [1, 2, 4, 12, 36, 108, 324, 1188];
let phase = 0, clock = 0;
const smooth = x => x*x*(3-2*x);
/** State of the machine in stage i, t = 0..1 of the way through. n: batches in beam 1 and 2 (of 12), gone: metres of beam already dumped */
export function machine(i, t) {
  const stage = STAGES[i][0], batches = stage === 'Injection' ? min(2*TRAINS, Math.floor(t*(2*TRAINS+2))) : 2*TRAINS, n = stage === 'Ramp down' ? [0, 0] : [Math.ceil(batches/2), Math.floor(batches/2)];
  const energy = stage === 'Injection' ? E0 : stage === 'Ramp' ? E0+(E1-E0)*smooth(t) : stage === 'Ramp down' ? 0 : E1, gamma = energy/PROTON, gone = stage === 'Dump' ? t*(C+900) : 0;
  const field = (stage === 'Ramp down' ? E1+(E0-E1)*smooth(t) : energy)/(.299792458*2803.98), speed = energy ? Math.sqrt(1-1/(gamma*gamma)) : 0;
  return { n, energy, field, speed, gone, bunches: Math.round(BUNCHES*n[0]/TRAINS*max(0, 1-gone/C)) };
}
/** Close to the tunnel only the nearby part of the ring is drawn. Inside it the beams show through the magnets for a short way, not through the walls */
export const setReach = (close, inside, away) => { for (const p of pairs) { p.front.visible = p.ghost.visible = !away; p.front.u.reach.value = close ? inside ? 150 : 900 : 0; p.ghost.u.reach.value = close ? inside ? 45 : 900 : 0; } for (const m of into) m.visible = !close && !away; };
/* One shot through the injectors, while the LHC stays empty */
function stepChain(dt, seen) {
  const c = cycle, mpp = metresPerPixel(), run = state.playing ? dt : 0; c.t += run/STEPS[c.stage][2]; if (c.t >= 1) { c.t = 0; if (++c.stage === STEPS.length) { c.stage = 0; c.shot = 1-c.shot; } }
  const o = relay(c.stage, c.t, c.shot), v = pace(c.stage, c.t, c.shot, seen.close, mpp); Object.assign(c, readings(o)); c.slow = c.speed*LIGHT/v; c.bunches = o.bunches; c.slots = c.stage && !(seen.close && o.split[2] < 1) ? 1 : 0; c.n = [0, 0]; if (o.arrived) c.n[c.shot] = 1;
  for (const p of pairs) for (const { u } of p.all) { u.fill.value = 0; u.cutBy.value = 0; u.line.value = .55; } for (const m of into) m.visible = false; for (const m of out) { m.u.fill.value = 0; m.u.alpha.value = .5; } for (const m of hits) m.visible = false;
  drawRelay(o, c.stage, c.t, c.shot, { ...seen, run, mpp }); clock += run; return { clock, colliding: false };
}
export function stepBeams(dt, seen) {
  if (cycle.mode === 'chain') return stepChain(dt, seen); hideRelay();
  const mpp = metresPerPixel(), need = 20*mpp; let i = FACTORS.findIndex(f => f*SLOT >= need); if (i < 0) i = FACTORS.length-1;
  density.coarse.value = FACTORS[i]; density.fine.value = FACTORS[max(0, i-1)]; density.mix.value = i ? min(1, max(0, (FACTORS[i-1]*SLOT/need-.65)/.35)) : 0; cycle.slots = FACTORS[i];
  const run = state.playing ? dt : 0, c = cycle, name = STAGES[c.stage][0]; clock += run;
  let v = min(C/9, max(2, mpp*170));                                   // metres per second on screen: slow enough to follow at every zoom
  if (name === 'Dump') v = (C+900)/STAGES[3][2];                       // the dump lasts exactly one turn
  c.slow = LIGHT/v; phase = (phase+v*run) % C;
  c.t += run/STAGES[c.stage][2]; if (c.t >= 1) { c.stage = (c.stage+1) % STAGES.length; c.t = 0; }
  const stage = STAGES[c.stage][0], { n, gone, ...now } = machine(c.stage, c.t); Object.assign(c, now, { n });
  const glow = .62+.38*(c.energy-E0)/(E1-E0);
  pairs.forEach((p, k) => p.all.forEach((m, j) => { const u = m.u; u.phase.value = phase; u.fill.value = n[k]/TRAINS; u.cutAt.value = POINT(6); u.cutBy.value = gone; u.width.value = 6.2+1.6*max(0, glow-.62)/.38; u.alpha.value = j ? .4 : 1; u.line.value = .55; }));
  into.forEach((m, k) => { const u = m.u, on = stage === 'Injection' && c.t < .95; u.phase.value = phase; u.fill.value = on ? 1.1 : 0; u.line.value = .55; u.alpha.value = on ? 1 : .5; });
  out.forEach(m => { const u = m.u; u.phase.value = phase; u.fill.value = stage === 'Dump' ? 1 : 0; u.cutBy.value = gone; u.line.value = .55; u.alpha.value = stage === 'Dump' ? 1 : .5; });
  hits.forEach((m, k) => { m.visible = stage === 'Collisions'; m.material.uniforms.k.value = .35+.65*max(0, 1-((clock*1.1+k*.27) % 1)*1.6); });
  if (state.playing) wake(1);
  return { clock, colliding: stage === 'Collisions' };
}
