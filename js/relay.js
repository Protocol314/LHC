// One shot of protons on its way through the injectors: Linac4, Booster, PS, SPS and one of the two lines down to the LHC.
// Everything follows from the distance the first bunch has covered. The other bunches and the later batches trail it by their real spacing
import { max, min, hypot } from '../shared/js/util.js';
import { scene, wake } from './view.js';
import { C } from './ring.js';
import { beamPath } from './machine.js';
import { PATHS, injection } from './injectors.js';
import { SPS, PS, BOOSTER, LINAC4, trace } from './survey.js';
import { strip, line, SLOT } from './lines.js';

const MASS = .9382720813, LIGHT = 299792458, COLORS = [0x6fb1f0, 0xf0705c];
/* Machine or line, real duration, seconds on screen, place described in the panel, text */
export const STEPS = [
  ['Linac4', '< 1 ms', 8, 'linac4', 'A pulse of hydrogen ions runs down Linac4 and reaches half the speed of light. On the way into the Booster a thin foil strips off the electrons. The Booster fills its rings one after another.'],
  ['Booster', '1.2 s', 9, 'booster', 'Each ring of the Booster gathers its protons into one bunch and takes it from 160 MeV to 2 GeV. Three of the four rings are enough for one shot to the PS.'],
  ['PS', '3.6 s', 13, 'ps', 'The PS splits each of the three bunches into three, speeds them up and then splits them in two, twice. That makes 36 bunches, 25 ns apart.'],
  ['SPS', '~20 s', 18, 'sps', 'Four batches from the PS arrive 3.6 s apart and line up in the SPS. Then the magnets ramp up and take all 144 bunches to 450 GeV in about 8 s.'],
  ['LHC', '~10 µs', 9, 'injectors', 'Fast magnets send the whole train down to the LHC: beam 1 through TI 2, beam 2 through TI 8. Each beam needs about 17 such trains.'],
];
export const PER_SHOT = 144;
const smooth = (x, a = 0, b = 1) => { const t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t); };

/* ---------- the way of the first bunch ---------- */
const A = PS.L/7, BATCH = 43*SLOT, end = path => path.at(-1).s, mod = (a, b) => ((a%b)+b)%b;    // distance of the bunches that enter the PS, and of the batches in the SPS: 36 bunches and a gap of 200 ns
const meet = (path, q) => path.reduce((b, p) => hypot(p.x-q.x, p.z-q.z) < hypot(b.x-q.x, b.z-q.z) ? p : b).s;
/** A ring entered at one place and left at another after some laps */
const lap = (path, L, from, to, laps) => { const a = from ? meet(path, from.at(-1)) : 0; return { L, a, long: laps*L+mod(meet(path, to[0])-a, L) }; };
const paths = { booster: trace(BOOSTER, .5, true), ps: trace(PS, 1), sps: trace(SPS, 3) };
const legs = ['ti2', 'ti8'].map(id => {
  const o = {}; let d = 0; const add = (name, leg) => { o[name] = { start: d, ...leg }; d += o[name].long; };
  add('booster', lap(paths.booster, BOOSTER.L, null, PATHS.btp, 4)); add('btp', { long: end(PATHS.btp) }); add('ps', lap(paths.ps, PS.L, PATHS.btp, PATHS.tt10, 4)); add('tt10', { long: end(PATHS.tt10) });
  add('sps', lap(paths.sps, SPS.L, PATHS.tt10, PATHS[id], 4)); add(id, { long: end(PATHS[id]) }); o.lhc = { start: d, long: C }; return o;
});
/* Distance over time, without a jump in speed (monotone cubic after Fritsch and Carlson) */
const ends = STEPS.reduce((o, s) => [...o, o.at(-1)+s[2]], [0]);
const tracks = legs.map((g, k) => {
  const T = ends.slice(1), D = [0, g.btp.start, g.tt10.start, g[k ? 'ti8' : 'ti2'].start, g.lhc.start+2600], v = D.slice(1).map((q, i) => (q-D[i])/(T[i+1]-T[i])), m = [v[0]*.8, ...v.slice(1).map((q, i) => 2*q*v[i]/(q+v[i])), v.at(-1)*.8];
  return time => { let i = 0; while (i < 3 && time > T[i+1]) i++; const h = T[i+1]-T[i], x = (time-T[i])/h; if (x < 0) return x*h*m[0]; return (2*x**3-3*x*x+1)*D[i]+(x**3-2*x*x+x)*h*m[i]+(3*x*x-2*x**3)*D[i+1]+(x**3-x*x)*h*m[i+1]; };
});
const speed = (time, k) => (tracks[k](time+.02)-tracks[k](time-.02))/.04;
const late = j => j*(SPS.L+BATCH);                 // each batch joins the SPS one turn after the one before it

/** Speed on screen (m/s). Next to the magnets the beam passes at walking pace */
export const pace = (i, t, k, close, mpp) => close ? max(1.5, mpp*170) : i ? speed(ends[i]+t*STEPS[i][2], k) : 60*max(.4, mpp*3);
/** State of the chain in step i, t = 0..1 of the way through. The kinetic energy is in GeV, k = 0 or 1 for beam 1 or 2 */
export function relay(i, t, k = 0) {
  const g = legs[k], d = tracks[k](ends[i]+t*STEPS[i][2]), split = [smooth(t, .3, .44), smooth(t, .72, .8), smooth(t, .84, .92)], o = { d, split: i > 2 ? [1, 1, 1] : i === 2 ? split : [0, 0, 0], bunches: 3, L: 0, rho: 0, head: 0, tail: 0 };
  if (i === 0) {
    const long = LINAC4.L+end(PATHS.lt), z = min(LINAC4.L, o.head = long*smooth(t, 0, .56)*1.0001); o.tail = long*smooth(t, .93, 1); o.bunches = 0;
    o.kinetic = z < 3 ? .000045 : z < 6 ? .003*(z-3)/3+.000045 : z < 9.9 ? .003 : z < 28.8 ? .003+.047*(z-9.9)/18.9 : z < 54 ? .05+.053*(z-28.8)/25.2 : .103+.057*(z-54)/22.33;
    o.rings = [0, 1, 2].map(r => smooth(t, .56+r*.12, .68+r*.12)); return o;
  }
  if (i === 1) return { ...o, kinetic: .16+1.84*smooth(t, .2, .86), L: BOOSTER.L, rho: 8.239 };
  if (i === 2) return { ...o, kinetic: 2+.5*smooth(t, .16, .28)+22.58*smooth(t, .46, .7), L: PS.L, rho: 70.08, bunches: Math.round(3*(1+2*(split[0] > .5))*(1+(split[1] > .5))*(1+(split[2] > .5))) };
  const ready = g.sps.start+late(3)+BATCH, leave = g.sps.start+g.sps.long, at = q => .5*(1-Math.cos(Math.PI*min(1, max(0, q)))); o.bunches = 0; for (let j = 0; j < 4; j++) if (d-late(j) > g.sps.start+20) o.bunches += 36;
  return { ...o, bunches: max(36, o.bunches), kinetic: 25.08+(449.06-25.08)*at((d-ready)/(leave-ready-600)), L: SPS.L, rho: 741.3, arrived: d > g.lhc.start };
}
/** What the panels show: energy as the operators quote it, share of the speed of light, turns per second, dipole field (T) */
export function readings(o) {
  const T = o.kinetic, p = Math.sqrt(T*T+2*T*MASS), speed = p/(T+MASS);
  return { energy: T+MASS*smooth(T, 3, 12), speed, turns: o.L ? speed*LIGHT/o.L : 0, field: o.rho ? p/(.299792458*o.rho) : 0 };
}

/* ---------- drawing ---------- */
const fragmentShader = `
  uniform vec3 color; uniform float width, alpha, dpr, reach, dir, head, start, turn, limit, lower, count, batches, laps, trail, long_, near, phase, pitch; uniform vec3 split; varying float vS, vA, vD;
  const float SLOT = ${SLOT}, A = SLOT*12.;
  /* distance to the closest bunch of a batch, r metres behind the first one. The three bunches from the Booster split into 9, 18 and 36 */
  float bunch(float r){
    r -= A*clamp(floor(r/A+.5), 0., count-1.);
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
for (const only of [0, 1, 2]) beam('booster', strip(paths.booster.map(p => ({ ...p, y: p.y+[0, -.36, .36][only] }))), { only });
beam('btp', strip(PATHS.btp)); beam('ps', strip(paths.ps)); beam('tt10', strip(PATHS.tt10)); beam('sps', strip(paths.sps));
const joins = ['ti2', 'ti8'].map((id, k) => { const dir = k ? -1 : 1, g = injection(id, dir), s = g.attributes.along.array; beam(id, strip(PATHS[id]), { k }); beam('lhc', strip(beamPath.map(p => ({ ...p, lane: dir*(p.lane ?? 0), half: dir*(p.half ?? 0) }))), { k, dir, gap: 7 }); return s[s.length-1]*dir; });

const SIGHT = { booster: 15, ps: 26 };             // metres: inside a small ring the beam must not show through the inner wall
let phase = 0;
export const hideRelay = () => { for (const b of beams) b.m.visible = false; };
/** Draw step i at time t. close: seen from next to the magnets, where a steady stream passes by at walking pace; reach: how far it is drawn there */
export function drawRelay(o, i, t, k, { close, inside, run, mpp }) {
  const g = legs[k]; phase = (phase+pace(0, t, k, close, mpp)*run) % 1e4;
  for (const { id, m, u, only, k: own } of beams) {
    m.visible = false; if (own >= 0 && own !== k) continue; let on = false; const leg = g[id];
    u.color.value.set(COLORS[k]); u.alpha.value = 1; u.near.value = 0; u.split.value = o.split; u.phase.value = phase; u.reach.value = close ? inside ? SIGHT[id] ?? 60 : 400 : 0;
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
