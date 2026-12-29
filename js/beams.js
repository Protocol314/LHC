// The two beams and one fill of the machine: injection, ramp, collisions, dump, ramp down
import * as THREE from 'three';
import { max, min } from '../shared/js/util.js';
import { scene, state, metresPerPixel, wake, unit } from './view.js';
import { C, POINT, DUMP, dumpAt } from './ring.js';
import { beamPath } from './machine.js';
import { injection } from './injectors.js';
import { strip, line, density, slotTexture, stream } from './lines.js';
import { FACTORS, SLOTS, SLOT, mod, wrap } from './physics/slots.js';
import { LIGHT } from './physics/kinematics.js';
import { PROFILE, FULL, E0, E1, EVENTS, AFTER, sampleFill, slotsAt, gone } from './physics/fill.js';
import { sampleChain } from './physics/chain.js';
import { STEPS, relay, pace, drawRelay, hideRelay } from './relay.js';

/* Stage: name, real duration, seconds on screen, points that are active, text */
export const STAGES = [
  ['Injection', '16+ min', 12, [2, 8], 'The Super Proton Synchrotron sends in protons at 450 GeV. Beam 1 comes down line TI 2 to Point 2, beam 2 down line TI 8 to Point 8, each in 18 steps in this model: 17 trains of 144 bunches and a short one of 12.'],
  ['Ramp', '~20 min', 14, [4], 'Radio-frequency cavities at Point 4 push the protons once per turn, by about 0.5 MeV. The dipole field rises in step to keep them on the same path. Their speed hardly changes, because they already move at almost the speed of light.'],
  ['Collisions', 'hours', 16, [1, 2, 5, 8], 'The beams cross inside the four experiments. In this example from Run 3 each proton has 6.8 TeV, so two of them meet with 13.6 TeV. The beams swap sides there, so both travel the same distance per turn.'],
  ['Dump', '89 µs', 7, [6], 'Fast magnets at Point 6 steer both beams out of the ring within a single turn, into blocks at the end of straight tunnels.'],
  ['Ramp down', '~20 min', 6, [], 'With the ring empty, the magnets return to the field they need for the next injection.'],
];
/** Beam modes as the LHC operators call them, one per stage */
export const MODES = ['Injection physics beam', 'Ramp', 'Stable beams', 'Beam dump', 'Ramp down'];
/* What is played. mode: 'fill' for a fill of the LHC, 'chain' for one shot through the injectors. shot: 0 for beam 1, 1 for beam 2. now: the state at this moment, from js/physics.
   slow: how many times slower than in reality; slots, fine: bunch slots per dot, and the smaller number that fades in */
export const cycle = { mode: 'fill', shot: 0, stage: 0, t: 0, now: sampleFill(0, 0), slow: 1, slots: 36, fine: 0 };
export const goTo = i => { cycle.stage = i; cycle.t = cycle.mode === 'chain' && !state.playing ? .55 : 0; wake(); };
export const setMode = mode => { cycle.mode = mode; cycle.shot = 0; goTo(0); };
/** The state at this moment, as a copy that can be changed without any effect here */
export const getSnapshot = () => cycle.mode === 'chain' ? sampleChain(cycle.stage, cycle.t, cycle.shot) : sampleFill(cycle.stage, cycle.t);
/** Stop at exactly this moment. Values that make no sense are replaced by the beginning. The view stays where it is */
export function seek({ mode, stageIndex, t, shot } = {}) {
  const chain = mode === 'chain'; Object.assign(cycle, { mode: chain ? 'chain' : 'fill', shot: chain && shot === 1 ? 1 : 0, stage: Number.isInteger(stageIndex) && stageIndex >= 0 && stageIndex < 5 ? stageIndex : 0, t: Number.isFinite(t) && t >= 0 && t <= 1 ? t : 0 });
  state.playing = false; cycle.now = getSnapshot(); wake(); return getSnapshot();
}

const geo = strip(beamPath), B1 = 0x6fb1f0, B2 = 0xf0705c, pairs = [];
for (const [dir, color, way] of [[1, B1, 1], [-1, B2, -1]]) {
  const g = dir > 0 ? geo : geo.clone(); if (dir < 0) for (const k of ['lane', 'half_']) g.setAttribute(k, new THREE.Float32BufferAttribute(geo.attributes[k].array.map(v => -v), 1));
  const share = { mask: slotTexture(new Uint8Array(SLOTS)) }, base = { color, width: 7, gap: 7, dots: .8, dir: way, order: 4, share }, front = line(g, base), ghost = line(g, { ...base, alpha: .4, over: true, order: 5 }); // the second one shows through magnets and detectors
  pairs.push({ way, mask: share.mask, front, ghost, all: [front, ghost] }); scene.add(front, ghost);
}
/* Lines into and out of the ring. An even stream runs in, and the bunches of the ring run out */
const full = FULL.map(slotTexture);
function dump(dir, color) {
  const m = line(strip(Array.from({ length: 41 }, (_, i) => dumpAt(dir, i/40*DUMP))), { width: 7, dots: .8, gap: 0, dir, order: 3, color, from: POINT(6), share: { mask: full[dir > 0 ? 0 : 1] } }); scene.add(m); return m;
}
const into = [['ti2', 1, B1], ['ti8', -1, B2]].map(([id, dir, color]) => { const m = line(injection(id, dir), { color, width: 7, dots: .8, dir, order: 3, share: { mask: stream } }); scene.add(m); return m; });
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

let phase = 0, clock = 0;                              // phase: path position of slot 0 (m)
/** Close to the tunnel only the nearby part of the ring is drawn. Inside it the beams show through the magnets for a short way, not through the walls */
export const setReach = (close, inside, away, at) => { for (const p of pairs) { p.front.visible = p.ghost.visible = !away; p.front.u.reach.value = close ? inside ? 150 : 900 : 0; p.ghost.u.reach.value = close ? inside ? 45 : 900 : 0; } into.forEach((m, k) => { m.visible = !close || at === ['ti2', 'ti8'][k]; m.material.depthTest = !close; m.u.reach.value = close ? inside ? 60 : 150 : 0; }); };
/* One shot through the injectors, while the LHC stays empty */
function stepChain(dt, seen) {
  const c = cycle, mpp = metresPerPixel(), run = state.playing ? dt : 0; if (run) { c.t += run/STEPS[c.stage][2]; if (c.t >= 1) { c.t = 0; if (++c.stage === STEPS.length) { c.stage = 0; c.shot = 1-c.shot; } } }
  const o = relay(c.stage, c.t, c.shot); c.now = o; c.slow = o.beta*LIGHT/pace(c.stage, c.t, c.shot, seen.close, mpp); c.slots = c.stage && !seen.close ? 1 : 0; c.fine = 0;
  for (const p of pairs) for (const { u } of p.all) { u.lit.value = 0; u.line.value = .55; } for (const m of into) m.visible = false; for (const m of out) { m.u.lit.value = 0; m.u.alpha.value = .5; } for (const m of hits) m.visible = false;
  drawRelay(o, c.stage, c.t, c.shot, { ...seen, run, mpp }); clock += run; return { clock, colliding: false };
}
/* Next to the magnets the beams pass at walking pace, and a gap between two trains would take many minutes. When neither beam has a bunch in sight, the next one is moved up. Nothing on screen jumps, because there is nothing to see */
const SIGHT = 20;                                      // slots
function closeGap(s, slots) {
  const at = [s, -s].map(p => Math.round((p-phase)/SLOT)), taken = (b, n) => slots[b][wrap(at[b]+n)];
  for (let n = -SIGHT; n <= SIGHT; n++) if (taken(0, n) || taken(1, n)) return;
  for (let n = SIGHT+1; n < SLOTS; n++) if (taken(0, -n) || taken(1, -n)) { phase = mod(phase+(n-SIGHT)*SLOT, C); return; }
}
/** seen: { close, inside } and at, the path position the viewer looks at */
export function stepBeams(dt, seen) {
  if (cycle.mode === 'chain') return stepChain(dt, seen); hideRelay();
  const mpp = metresPerPixel(), need = 20*mpp, c = cycle, run = state.playing ? dt : 0; let i = FACTORS.findIndex(f => f*SLOT >= need); if (i < 0) i = FACTORS.length-1;
  const mix = i ? min(1, max(0, (FACTORS[i-1]*SLOT/need-.65)/.35)) : 0; density.coarse.value = i; density.fine.value = max(0, i-1); density.mix.value = mix; c.slots = FACTORS[i]; c.fine = mix > 0 ? FACTORS[i-1] : 0; clock += run;
  let v = min(C/9, max(2, mpp*170));                                   // metres per second on screen: slow enough to follow at every zoom
  if (c.stage === 3) v = (C+AFTER)/STAGES[3][2];                       // the dump lasts exactly one turn
  c.slow = LIGHT/v;
  if (run) {
    // the dump always starts from the same position. During the collisions the beams run a little faster to get there in time
    if (c.stage === 2) { const rest = (1-c.t)*STAGES[2][2], more = mod(PROFILE.dumpPhase-phase-v*rest, C)/max(rest, run); if (more < .65*v) v += more; }
    phase = (phase+v*run) % C; c.t += run/STAGES[c.stage][2]; if (c.t >= 1) { c.stage = (c.stage+1) % STAGES.length; c.t = 0; }
  }
  const off = c.stage === 3 ? gone(c.t) : 0, { key, slots } = slotsAt(c.stage, c.t); if (c.stage === 3) phase = mod(PROFILE.dumpPhase+off, C);
  if (c.now.mode !== 'fill' || c.now.stageIndex !== c.stage || c.now.t !== c.t) c.now = sampleFill(c.stage, c.t);
  if (seen.close && c.stage !== 3) closeGap(seen.at, slots);
  const glow = .62+.38*((c.now.totalGeV ?? E0)-E0)/(E1-E0), many = c.now.bunchesByBeam;
  pairs.forEach((p, k) => { p.mask.fill(slots[k], key); p.all.forEach((m, j) => { const u = m.u; u.phase.value = phase; u.lit.value = many[k] ? 1 : 0; u.width.value = 6.2+1.6*max(0, glow-.62)/.38; u.alpha.value = j ? .4 : 1; u.line.value = .55; }); });
  into.forEach((m, k) => { const u = m.u, on = c.stage === 0 && c.t < (EVENTS-1+k)/(EVENTS+1); u.phase.value = phase; u.lit.value = on ? 1 : 0; u.line.value = .55; u.alpha.value = on ? 1 : .5; });
  out.forEach(m => { const u = m.u, on = c.stage === 3; u.phase.value = phase; u.lit.value = on ? 1 : 0; u.cutBy.value = off; u.line.value = .55; u.alpha.value = on ? 1 : .5; });
  hits.forEach((m, k) => { m.visible = c.stage === 2; m.material.uniforms.k.value = .35+.65*max(0, 1-((clock*1.1+k*.27) % 1)*1.6); });
  if (state.playing) wake(1);
  return { clock, colliding: c.stage === 2 };
}
