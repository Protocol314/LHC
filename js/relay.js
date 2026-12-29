// One shot of protons on its way through the injectors: Linac4, Booster, PS, SPS and one of the two lines down to the LHC.
// The numbers come from physics/chain.js. The other bunches and the later batches trail the first one by their real spacing
import { max, min } from '../shared/js/util.js';
import { scene, wake } from './view.js';
import { C } from './ring.js';
import { beamPath } from './machine.js';
import { injection, course } from './injectors.js';
import { PATHS, LAPS, legs, late, speed, SECONDS, APART as A, BATCH } from './physics/paths.js';
import { SLOT } from './physics/slots.js';
import { sampleChain, pulse } from './physics/chain.js';
import { smooth } from './physics/kinematics.js';
import { BOOSTER, LINAC4 } from './survey.js';
import { strip, line } from './lines.js';

const end = path => path.at(-1).s, COLORS = [0x6fb1f0, 0xf0705c];
/* Machine or line, real duration, seconds on screen, place described in the panel, text */
export const STEPS = [
  ['Linac4', '< 1 ms', SECONDS[0], 'linac4', 'A pulse of hydrogen ions (H⁻) runs down Linac4 and reaches half the speed of light. On the way into the Booster a thin foil strips off the electrons. The Booster fills its rings one after another.'],
  ['Booster', '1.2 s', SECONDS[1], 'booster', 'Each ring of the Booster gathers its protons into one bunch and takes it from 160 MeV to 2 GeV. Three of the four rings are enough for one shot to the PS.'],
  ['PS', '3.6 s', SECONDS[2], 'ps', 'The PS splits each of the three bunches into three, speeds them up and then splits them in two, twice. That makes 36 bunches, 25 ns apart.'],
  ['SPS', '~20 s', SECONDS[3], 'sps', 'Four batches from the PS arrive 3.6 s apart and line up in the SPS. Then radio-frequency cavities raise all 144 bunches to 450 GeV in about 8 s. The dipole field rises to keep them on the same orbit.'],
  ['LHC', '~10 µs', SECONDS[4], 'injectors', 'Fast magnets send the whole train down to the LHC: beam 1 through TI 2, beam 2 through TI 8. In this model each beam takes 17 such trains and a short one.'],
];
export { PER_SHOT } from './physics/chain.js';

/** Speed on screen (m/s). Next to the magnets the beam passes at walking pace */
export const pace = (i, t, k, close, mpp) => close ? max(1.5, mpp*170) : i ? speed(i, t, k) : 60*max(.4, mpp*3);
/** State of the chain, with what only the picture needs: d is the way of the first bunch. In the first step, head and tail of the pulse, and how full the rings of the Booster are */
export function relay(i, t, k = 0) {
  const o = sampleChain(i, t, k); if (i) return { ...o, d: o.headDistanceM, head: 0, tail: 0 };
  return { ...o, ...pulse(t), d: 0, rings: [0, 1, 2].map(r => smooth(t, .56+r*.12, .68+r*.12)) };
}

/* ---------- drawing ---------- */
const fragmentShader = `
  uniform vec3 color; uniform float width, alpha, dpr, reach, dir, head, start, turn, limit, lower, count, batches, laps, trail, long_, near, phase, pitch; uniform vec3 split; varying float vS, vA, vD;
  const float SLOT = ${SLOT}, A = SLOT*12.;
  /* distance to the closest bunch of a batch, r metres behind the first one. The three bunches from the Booster split into 9, 18 and 36 */
  float bunch(float r){
    r -= SLOT*(4.*split.x+split.y+.5*split.z); r -= A*clamp(floor(r/A+.5), 0., count-1.); // the first bunch stays at r = 0 while the others split off behind it
    float a = max(split.x*SLOT*4., .001), b = split.y*SLOT*2., c = split.z*SLOT; r -= a*clamp(floor(r/a+.5), -1., 1.); r = abs(abs(r)-b*.5); return abs(r-c*.5);
  }
  void main(){
    float perPx = max(length(vec2(dFdx(vS), dFdy(vS)))*dpr, 1e-5), d = 1e9, s = vS*dir;
    if (near > .5) { float x = s-phase; d = abs(x-pitch*floor(x/pitch+.5)); }
    else if (trail > 0.) { if (s < head && s > lower) { float x = s-phase; d = abs(x-pitch*floor(x/pitch+.5)); } }
    else {
      float M = SLOT*6.+long_, r = head-s; if (turn > 0.) { M = min(M, turn*.5); r = mod(r+start+M, turn)-M; }     // run: how far a point of the beam has come since it entered
      for (float j = 0.; j < 4.; j++) { if (j >= batches) break; float q = r-j*SLOT*43., run = head-r; if (q >= -M && run-j*laps*turn > lower && run < limit) d = min(d, bunch(q)); }
    }
    float a = 1.-smoothstep(width*.5-.5, width*.5+.5, length(vec2(max(d-long_, 0.)/perPx, vA)));
    if (reach > 0.) a *= 1.-smoothstep(reach*.4, reach, vD);
    if (a*alpha < .004) discard; gl_FragColor = vec4(color, a*alpha);
    #include <colorspace_fragment>
  }`;
const beams = [];
function beam(id, geometry, { gap = 0, dir = 1, only = -1, k = -1, width = 7 } = {}) {
  const u = v => ({ value: v }), own = { dir: u(dir), head: u(0), start: u(0), turn: u(0), limit: u(1e9), lower: u(-1e9), count: u(only < 0 ? 3 : 1), batches: u(1), laps: u(0), trail: u(0), long_: u(1), near: u(0), pitch: u(6), split: u([0, 0, 0]) };
  const m = line(geometry, { gap, width, over: true, order: 6, share: own, fragment: fragmentShader }); m.visible = false; scene.add(m); beams.push({ id, m, u: m.u, only, k });
}
beam('linac4', strip([0, 25, 50, LINAC4.L].map(s => ({ ...LINAC4.at(s), s })))); beam('lt', strip(PATHS.lt));
for (const only of [0, 1, 2]) beam('booster', strip(LAPS.booster.map(p => ({ ...p, y: p.y+[0, -.36, .36][only] }))), { only });
beam('btp', strip(PATHS.btp)); beam('ps', strip(LAPS.ps)); beam('tt10', strip(course('tt10'))); beam('sps', strip(LAPS.sps));
const joins = ['ti2', 'ti8'].map((id, k) => { const dir = k ? -1 : 1, g = injection(id, dir), s = g.attributes.along.array; beam(id, strip(course(id)), { k }); beam('lhc', strip(beamPath.map(p => ({ ...p, lane: dir*(p.lane ?? 0), half: dir*(p.half ?? 0) }))), { k, dir, gap: 7 }); return s[s.length-1]*dir; });

const WAY = ['tt10', 'ti2', 'ti8'], SIGHT = { booster: 15, ps: 26 };             // metres: inside a small ring the beam must not show through the inner wall
let phase = 0;
export const hideRelay = () => { for (const b of beams) b.m.visible = false; };
/** Draw step i at time t. close: seen from next to the magnets, where a steady stream passes by at walking pace; reach: how far it is drawn there */
export function drawRelay(o, i, t, k, { close, inside, run, mpp }) {
  const g = legs[k]; phase = (phase+pace(0, t, k, close, mpp)*run) % 1e4;
  for (const { id, m, u, only, k: own } of beams) {
    m.visible = false; if (own >= 0 && own !== k) continue; let on = false; const leg = g[id];
    u.color.value.set(COLORS[k]); u.alpha.value = 1; u.near.value = 0; u.split.value = o.split; u.phase.value = phase; u.reach.value = close ? inside ? SIGHT[id] ?? 60 : WAY.includes(id) ? 150 : 400 : 0;
    if (id === 'linac4' || id === 'lt') {
      const from = id === 'lt' ? LINAC4.L : 0; on = i === 0 && o.head > from && o.tail < (from || LINAC4.L)+(from ? end(PATHS.lt) : 0); u.trail.value = 1; u.head.value = o.head-from; u.lower.value = o.tail-from; u.pitch.value = close ? 2 : max(6, mpp*16); u.long_.value = u.pitch.value*.22;
    } else if (id === 'booster') {
      const h = o.d-only*A; on = i === 0 ? o.rings[only] > .01 : i < 3 && h < leg.long+60; u.turn.value = BOOSTER.L; u.start.value = leg.a; u.head.value = h;
      u.limit.value = leg.long; u.long_.value = i ? 20+58.54*(1-smooth(i > 1 ? 1 : t, .04, .4)) : BOOSTER.L/2; u.alpha.value = i ? 1 : o.rings[only]; u.pitch.value = 2;
    } else {
      // later batches follow the first one through the PS and TT10 while it waits in the SPS
      let d = o.d; const tail = id === 'btp' || id === 'ps' ? 2.6*A : BATCH; if (id === 'ps' || id === 'tt10') for (let j = 1; j < 4 && d > leg.start+leg.long+tail; j++) d = o.d-late(j);
      const h = d-leg.start; on = i > 0 && h > -5 && h < leg.long+(id === 'sps' ? 4*BATCH : id === 'ti2' || id === 'ti8' ? 4*BATCH : tail); u.head.value = h; u.long_.value = id === 'btp' ? 20 : id === 'ps' ? 20*(1-o.split[0])+4*o.split[0]*(1-o.split[1])+1.2*o.split[1]*(1-o.split[2])+.5*o.split[2] : .5; u.pitch.value = o.split[2] < 1 && id === 'ps' ? 2 : SLOT;
      if (id === 'ps' || id === 'sps') { u.turn.value = leg.L; u.start.value = leg.a; u.lower.value = 0; u.limit.value = leg.long; if (id === 'sps') { u.batches.value = 4; u.laps.value = 1; } }
      if (id === 'lhc') { u.turn.value = C; u.start.value = joins[k]; u.lower.value = 0; u.batches.value = 4; }
      if (id === 'ti2' || id === 'ti8') u.batches.value = 4;
    }
    if (close && on) { u.near.value = 1; if (id !== 'ps' && id !== 'sps' || u.pitch.value === 2) u.long_.value = .5; else u.long_.value = .12; }
    m.visible = on;
  }
  if (run) wake(1);
}
