// The way of the three transfer lines, metre by metre, followed magnet by magnet from the survey files. No page and no 3D code.
// Two distances are used along a line. s: as in PATHS of physics/paths.js, on which every reading and every bunch is based. arc: the length of the drawn way
import { C, at as ringAt, lane, apart } from '../ring.js';
import { height, PS, SPS } from '../survey.js';
import { PATHS } from '../physics/paths.js';
import { middle } from '../layout.js';
import { TABLE } from './table.js';

const { sin, cos, tan, atan, atan2, hypot, min, max, abs, sign, sqrt } = Math, wrapped = s => ((s%C)+C)%C;
const LEAN = [.010913, .008833];                      // level ground leans this much against the plane of the LHC, see height()

/* ---------- the way as surveyed ---------- */
/* Pieces between which direction and slope change evenly: bends outwards and bends upwards, in the order of the beam */
function pieces({ L, start: [x, z, a], H, slope, bends }) {
  const cuts = new Set([0, L]), h = [], v = [];
  for (const [, l, dh, dv, list] of bends) for (const c of list) { const p = max(0, c-l/2), q = min(L, c+l/2); cuts.add(p).add(q); if (dh) h.push([p, q, dh/1000]); if (dv) v.push([p, q, dv/1000]); }
  const s = [...cuts].sort((p, q) => p-q).filter((q, i, l) => !i || q-l[i-1] > 1e-6), rate = (list, m) => list.reduce((o, [p, q, d]) => m > p && m < q ? o+d/(q-p) : o, 0), o = [];
  for (let i = 0; i < s.length-1; i++) {
    const len = s[i+1]-s[i], m = s[i]+len/2, p = { s: s[i], x, z, a, H, slope, dh: rate(h, m), dv: rate(v, m) }; o.push(p); ({ x, z, a, H, slope } = walked(p, len));
  }
  return o;
}
/* Place after d metres of a piece. The arcs are so flat that the chord formula is exact to a micrometre */
function walked(p, d) {
  const t = p.dh*d, u = p.dv*d, f = p.slope+u/2, b = p.a+t/2, c = (abs(t) > 1e-9 ? 2*d/t*sin(t/2) : d)*cos(f);
  return { x: p.x+c*cos(b), z: p.z-c*sin(b), a: p.a+t, H: p.H+d*sin(f), slope: p.slope+u };
}
const ease = t => t*t*(3-2*t), D = 900;
/* Shift that makes the end of a line meet the ring: over the last 900 m for TI 2 and TI 8, and fading out over the whole length for TT10. Returns share and slope of the share */
const share = (id, s, L) => { if (id === 'tt10') return [1-s/L, -1/L]; const t = min(1, max(0, (s-(L-D))/D)); return [ease(t), 6*t*(1-t)/D]; };

/* ---------- where the lines meet the rings ---------- */
/** Distance and direction of a beam pipe in the LHC. beam 1 runs clockwise, beam 2 the other way */
export function beamPipe(s, beam) {
  const dir = beam === 1 ? 1 : -1, f = q => { const p = ringAt(wrapped(q)), o = dir*sign(lane(p.s))*apart(p.s)/2; return { p, x: p.x+p.ox*o, z: p.z+p.oz*o }; }, { p, x, z } = f(s), a = f(s-.05), b = f(s+.05), l = hypot(b.x-a.x, b.z-a.z)*dir;
  return { s: p.s, x, y: 0, z, tx: (b.x-a.x)/l, ty: 0, tz: (b.z-a.z)/l };
}
const machinePipe = (walk, s) => { const p = walk.at(s), c = 1/sqrt(1+tan(p.pitch)**2); return { s: p.s, x: p.x, y: p.y, z: p.z, tx: p.hx*c, ty: -tan(p.pitch)*c, tz: p.hz*c }; };
const lhcStation = q => { let s = 0, d = 1e9; for (let i = 0; i < C; i += 40) { const p = ringAt(i), e = hypot(p.x-q.x, p.z-q.z); if (e < d) { d = e; s = i; } } for (let k = 0; k < 6; k++) { const p = ringAt(wrapped(s)); s += (q.x-p.x)*p.hx+(q.z-p.z)*p.hz; } return wrapped(s); };
/* over: metres of the line along which place and direction are led over from the survey to the ring */
const MEET = {
  tt10: [{ host: 'ps', over: 12 }, { host: 'sps', over: 60 }],
  ti2: [{ host: 'sps', over: 120 }, { host: 'lhc', beam: 1, over: 90 }],
  ti8: [{ host: 'sps', over: 120 }, { host: 'lhc', beam: 2, over: 90 }],
};
const HOST = { ps: PS, sps: SPS };

function build(id) {
  const T = TABLE[id], list = pieces(T), path = PATHS[id], end = path.at(-1).s, k = T.L/end; // k: source distance per metre of s
  const raw = q => {
    let lo = 0, hi = list.length; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (list[m].s <= q) lo = m; else hi = m; }
    const w = walked(list[lo], q-list[lo].s), [f, g] = share(id, q, T.L), x = w.x+f*T.shift[0], z = w.z+f*T.shift[1], c = cos(w.slope), tx = c*cos(w.a)+g*T.shift[0], tz = -c*sin(w.a)+g*T.shift[1], drop = id === 'tt10' ? (SPS.H-RAW_END)*q/T.L : 0;
    return { x, y: height(x, z, w.H+drop), z, tx, ty: sin(w.slope)+(id === 'tt10' ? (SPS.H-RAW_END)/T.L : 0)+LEAN[0]*tx+LEAN[1]*tz, tz };
  };
  const RAW_END = id === 'tt10' ? walked(list.at(-1), T.L-list.at(-1).s).H : 0;
  const ends = MEET[id].map(({ host, beam, over }, e) => {
    const at = raw(e ? T.L : 0), q = at, station = host === 'lhc' ? lhcStation(q) : HOST[host].nearest(q.x, q.z).s, pipe = host === 'lhc' ? beamPipe(station, beam) : machinePipe(HOST[host], station);
    return { host, beam, over, station, pipe, gap: ['x', 'y', 'z'].map(c => pipe[c]-at[c]), turn: ['tx', 'ty', 'tz'].map(c => pipe[c]-at[c]) };
  });
  /** Place and direction at s, with the ends led over to the rings */
  const point = s => {
    const q = min(T.L, max(0, s*k)), p = raw(q), o = [p.x, p.y, p.z], t = [p.tx, p.ty, p.tz];
    ends.forEach(({ over, gap, turn }, e) => { const d = e ? T.L-q : q, u = d/over; if (u >= 1) return; const m = e ? -1 : 1, h0 = 1-ease(u), h1 = u*(1-u)**2*over*m, g0 = -6*u*(1-u)/over*m, g1 = (1-u)*(1-3*u); for (let i = 0; i < 3; i++) { o[i] += gap[i]*h0+turn[i]*h1; t[i] += gap[i]*g0+turn[i]*g1; } });
    const l = hypot(...t); return { s, x: o[0], y: o[1], z: o[2], tx: t[0]/l, ty: t[1]/l, tz: t[2]/l };
  };
  /** The same kind of frame as at() of the machines. o points to the left of the beam, as in the rings that run clockwise */
  const at = s => { const p = point(s), h = hypot(p.tx, p.tz), hx = p.tx/h, hz = p.tz/h; return { s: p.s, x: p.x, y: p.y, z: p.z, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: -atan(p.ty/h) }; };
  // finer steps wherever the chord would leave the curve by more than 2 mm, with a knot at the edge of every bend
  const knots = new Set([0, end]); for (const p of list) if (p.s > 0) knots.add(p.s/k); for (const [e, { over }] of ends.entries()) knots.add(e ? end-over/k : over/k); const s0 = [...knots].sort((a, b) => a-b), points = [];
  for (let i = 0; i < s0.length-1; i++) { const a = at(s0[i]), b = at(s0[i+1]), long = s0[i+1]-s0[i]; if (long < 1e-4) continue; const bow = hypot(b.hx-a.hx, b.hz-a.hz, tan(b.pitch)-tan(a.pitch))*long/8, n = max(1, Math.ceil(long/8), Math.ceil(sqrt(bow/.0015))); for (let j = 0; j < n; j++) points.push(at(s0[i]+long*j/n)); } points.push(at(end));
  let arc = 0; points.forEach((p, i) => { if (i) arc += hypot(p.x-points[i-1].x, p.y-points[i-1].y, p.z-points[i-1].z); p.arc = arc; });
  const look = (from, to) => v => { let lo = 0, hi = points.length-1; while (hi-lo > 1) { const m = (lo+hi) >> 1; if (points[m][from] <= v) lo = m; else hi = m; } const a = points[lo], b = points[hi]; return a[to]+(b[to]-a[to])*(v-a[from])/(b[from]-a[from]); };
  const nearest = (x, z, y) => { let best = points[0], d = 1e18; for (const p of points) { const e = (p.x-x)**2+(p.z-z)**2+(y === undefined ? 0 : (p.y-y)**2); if (e < d) { d = e; best = p; } } let s = best.s; for (let i = 0; i < 3; i++) { const p = at(s); s = min(end, max(0, s+(x-p.x)*p.hx+(z-p.z)*p.hz)); } return at(s); };
  const equipment = [...T.bends.flatMap(([name, l, h, v, c]) => c.map(q => ({ name, long: l, h, v, s: q/k }))), ...T.parts.flatMap(([name, l, c]) => c.map(q => ({ name, long: l, h: 0, v: 0, s: q/k })))].sort((a, b) => a.s-b.s).map((e, i) => ({ ...e, id: `${id}.${String(i+1).padStart(3, '0')}` }));
  return { id, L: end, arcLength: arc, closed: false, at, point, raw: s => raw(s*k), points, nearest, ends, equipment, arcOf: look('s', 'arc'), sOf: look('arc', 's') };
}
/** The same frame with all three axes in space: o to the left, up, and the direction of the beam. The cross-sections of a sloping tunnel stand on the slope */
export function upright(p) { const c = cos(p.pitch), s = -sin(p.pitch), h3 = [p.hx*c, s, p.hz*c]; return { ...p, h3, up: [h3[1]*p.oz, h3[2]*p.ox-h3[0]*p.oz, -h3[1]*p.ox] }; }
export const LINES = Object.fromEntries(Object.keys(TABLE).map(id => [id, build(id)]));
/** Offset of a line from the ring at one of its ends: metres outward from the middle of the ring pipes, and up */
export function beside(line, end, s) {
  const p = line.at(s), h = line.ends[end], near = h.host === 'lhc' ? ringAt(wrapped(h.station+(end ? -1 : 1)*(h.beam === 2 ? -1 : 1)*(end ? line.L-s : s))) : HOST[h.host].nearest(p.x, p.z);
  let q = near; if (h.host === 'lhc') for (let i = 0; i < 4; i++) q = ringAt(wrapped(q.s+(p.x-q.x)*q.hx+(p.z-q.z)*q.hz));
  return { out: (p.x-q.x)*q.ox+(p.z-q.z)*q.oz, up: p.y-(q.y ?? 0), s: q.s, frame: q };
}

/** Cross-sections of the line tunnels, measured from the beam pipe. TI 2 and TI 8 are 3 m wide (LHC Design Report, volume 2, chapter 2). The size of TT10 and all heights are estimates */
export const BORES = { tt10: { floor: -1.2, bore: { x: -.5, y: .15, r: 1.75 } }, ti2: { floor: -1.1, bore: { x: -.45, y: .05, r: 1.5 } }, ti8: { floor: -1.1, bore: { x: -.45, y: .05, r: 1.5 } } };
