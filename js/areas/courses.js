// The way of every line to the experiments before the LHC. Numbers only: no page and no 3D code
import { height, PS, SPS, BOOSTER } from '../survey.js';
import { TABLE } from './table.js';
export { TABLE };                                      // with the ends led onto the rings, see meet()

const { hypot, atan2, atan, min, max, sin, cos, PI } = Math;
/** Metres before and after a corner over which the pipe turns, and the same for a tunnel, which turns more gently than its pipe */
const TURN = .6, SWING = 5;
/** A way through nodes [x, height, z]. at(s) gives the same kind of frame as the machines, with o to the left of the beam. hull(s) is the same way with its corners rounded off for the tunnel.
    s is measured from node to node. Corners are rounded by taking the average over a short stretch, so that the direction changes evenly */
export function courseOf(way) {
  const legs = way.slice(1).map((b, i) => { const a = way[i]; return { a, b, l: hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]) }; }).filter(g => g.l > 1e-6), sum = [0, 0, 0]; let L = 0;
  for (const g of legs) { g.s = L; g.sum = [...sum]; for (let k = 0; k < 3; k++) sum[k] += (g.a[k]+g.b[k])/2*g.l; L += g.l; }
  const closed = hypot(...way[0].map((v, k) => v-way.at(-1)[k])) < .05;
  const leg = s => { let a = 0, b = legs.length-1; while (a < b) { const m = (a+b+1) >> 1; if (legs[m].s <= s) a = m; else b = m-1; } return legs[a]; };
  const place = s => { const g = leg(s), t = (s-g.s)/g.l; return g.a.map((v, k) => v+(g.b[k]-v)*t); }, area = s => { const g = leg(s), u = s-g.s; return g.a.map((v, k) => g.sum[k]+v*u+(g.b[k]-v)*u*u/2/g.l); };
  const turnOf = closed ? s => { const n = Math.floor(s/L), r = s-n*L; return area(r).map((v, k) => v+n*sum[k]); } : area, spot = closed ? s => place(s-Math.floor(s/L)*L) : place;
  const smooth = (s, wide) => {
    s = min(L, max(0, s)); const w = closed ? wide : min(wide, s, L-s), e = max(w, .02), from = closed ? s-e : max(0, s-e), to = closed ? s+e : min(L, s+e), p = spot(from), q = spot(to), h = hypot(q[0]-p[0], q[2]-p[2]), l = hypot(q[0]-p[0], q[1]-p[1], q[2]-p[2]);
    const a = w > .02 ? turnOf(s-w) : null, b = a && turnOf(s+w), [x, y, z] = a ? a.map((v, k) => (b[k]-v)/(2*w)) : spot(s); return { x, y, z, dx: q[0]-p[0], dy: (q[1]-p[1])/l, dz: q[2]-p[2], h };
  };
  const frame = (s, wide) => {
    const p = smooth(s, wide); let { dx, dz, h } = p; for (let d = .5; h < .02 && d < L; d += .5) for (const q of [smooth(max(0, s-d), wide), smooth(min(L, s+d), wide)]) if (h < .02 && q.h > .02) ({ dx, dz, h } = q);      // straight up: keep the direction from before
    const hx = dx/h, hz = dz/h, flat = p.h > .02; return { s, x: p.x, y: p.y, z: p.z, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz), pitch: flat ? -atan(p.dy/max(1e-6, Math.sqrt(1-p.dy**2))) : 0, rise: p.dy, r: 0, line: false };
  };
  const nearest = (x, z, y = null) => { let best = null, d = 1e9; for (const g of legs) { const u = [g.b[0]-g.a[0], g.b[1]-g.a[1], g.b[2]-g.a[2]], v = [x-g.a[0], y === null ? 0 : y-g.a[1], z-g.a[2]], n = u[0]**2+u[2]**2+(y === null ? 0 : u[1]**2); if (n < 1e-9) continue; const t = min(1, max(0, (u[0]*v[0]+u[2]*v[2]+(y === null ? 0 : u[1]*v[1]))/n)), e = hypot(v[0]-t*u[0], y === null ? 0 : v[1]-t*u[1], v[2]-t*u[2]); if (e < d) { d = e; best = g.s+t*g.l; } } return { s: best, d }; };
  return { way, L, closed, at: s => frame(s, TURN), hull: s => frame(s, SWING), nearest, nodes: legs.map(g => g.s).concat(L), box: [0, 2].flatMap(k => [min(...way.map(p => p[k])), max(...way.map(p => p[k]))]) };
}
/** Path positions that follow every turn: no step longer than far, and closer ones where the direction changes */
export function steps(at, L, far, fine = .04, short = .06) {
  const o = [0]; let s = 0, p = at(0); const off = q => hypot(q.hx-p.hx, q.hz-p.hz, q.rise-p.rise); while (s < L-1e-6) { let d = far; while (d > short && off(at(min(L, s+d))) > fine) d /= 2; d = max(d, short); if (d >= far/2 || d > short) { const m = at(min(L, s+d/2)); if (off(m) > fine) d = max(short, d/2); } s = min(L, s+d); if (L-s < short/2) s = L; o.push(s); p = at(s); } return o;
}
const ahead = (id, far, turn = 0) => { const w = TABLE[id].way, a = w.at(-2), b = w.at(-1), l = hypot(b[0]-a[0], b[2]-a[2]), hx = (b[0]-a[0])/l, hz = (b[2]-a[2])/l, c = cos(turn), s = sin(turn), x = b[0]+far*(hx*c+hz*s), z = b[2]+far*(hz*c-hx*s); return [x, height(x, z, b[1]-height(b[0], b[2], 0)), z]; };
/* The neutrons of n_TOF fly 185 m to the first experiment, 10° away from the protons that hit the target. The side is an assumption */
/** Nodes with every corner replaced by an arc of radius R, or less where the way to the next corner is short. A node may carry its own radius as a fourth value */
export function rounded(nodes, R) {
  const o = [nodes[0].slice(0, 3)]; for (let i = 1; i < nodes.length-1; i++) {
    const [a, b, c] = [nodes[i-1], nodes[i], nodes[i+1]], u = a.slice(0, 3).map((v, k) => v-b[k]), v = c.slice(0, 3).map((v, k) => v-b[k]), l = hypot(...u), m = hypot(...v), turn = PI-Math.acos(max(-1, min(1, u.reduce((s, q, k) => s+q*v[k], 0)/l/m))), t = min((b[3] ?? R)*Math.tan(turn/2), l*.48, m*.48), r = t/Math.tan(turn/2), p = b.map((q, k) => q+u[k]/l*t), n = max(2, Math.ceil(turn/(4*PI/180))), e = u.map((q, k) => v[k]/m-(q/l*(u.reduce((s, w, j) => s+w*v[j], 0)/l/m))), el = hypot(...e);
    for (let j = 0; j <= n; j++) { const f = turn*j/n; o.push([0, 1, 2].map(k => p[k]-u[k]/l*r*sin(f)+e[k]/el*r*(1-cos(f)))); }
  } o.push(nodes.at(-1).slice(0, 3)); return o;
}
/* The way from AD into ELENA. The survey files used here do not contain it, so it is an assumption between two surveyed places */
const link = rounded([[-1506.5, 71.68, 4347.8], [-1509.4, 71.66, 4347.95, 1.6], [-1512.4, 71.47, 4333.2, 1.6], [-1517.3, 71.43, 4332.72]], 1.6);
const more = { lni: link, ear1: [TABLE.ntof.way.at(-1), ahead('ntof', 185, 10*PI/180)], tnc: [TABLE.hiradmat.way.at(-1), ahead('hiradmat', 6.05)] };
TABLE.fta.way.push(TABLE.di.way[0]);                 // the target for the antiprotons stands between these two lines
/* The surveys of two machines differ by up to half a metre where a line leaves or enters a ring. Over the last metres of the line its pipe is led onto the pipe of the other one, so that no end hangs beside it */
function meet(id, end, to, over) {
  const list = more[id] ?? TABLE[id].way, way = end ? list.slice().reverse() : list.slice(), o = [], a = way[0], q = to(a), gap = [0, 1, 2].map(k => q[k]-a[k]); let s = 0, i = 0;
  const shifted = (p, d) => { const t = min(1, d/over), w = 1-t*t*(3-2*t); return p.map((v, k) => v+gap[k]*w); }; o.push(shifted(a, 0));
  for (; i < way.length-1 && s < over; i++) { const p = way[i], r = way[i+1], l = hypot(r[0]-p[0], r[1]-p[1], r[2]-p[2]), n = max(1, Math.ceil(min(l, over-s))); const far = min(l, over-s); for (let j = 1; j <= n; j++) { const d = far*j/n; o.push(shifted(p.map((v, k) => v+(r[k]-v)*d/l), s+d)); } if (far < l-1e-6) o.push(r.slice()); s += l; }
  o.push(...way.slice(i+1).map(p => p.slice())); if (end) o.reverse(); if (more[id]) more[id] = o; else TABLE[id].way = o;
}
const onto = m => ([x, , z]) => { const p = m.nearest(x, z); return [p.x, p.y, p.z]; }, onLine = way => ([x, y, z]) => { const c = courseOf(way), p = c.at(c.nearest(x, z, y).s); return [p.x, p.y, p.z]; };
/* The line to the East Area ends at the target, and there the line T9 begins. In the survey the two overlap by six metres */
{ const w = courseOf(TABLE.east.way), [x, y, z] = TABLE.t9.way[0], L = w.nearest(x, z, y).s, p = w.at(L), t = TABLE.east; t.way = t.way.filter((_, i) => w.nodes[i] < L-.5).concat([[p.x, p.y, p.z]]); for (const k in t.parts) t.parts[k] = t.parts[k].map(([l, ...c]) => [l, ...c.filter(s => s+l/2 < L-1.2)]).filter(g => g.length > 1); }
meet('tt20', 0, onto(SPS), 30); meet('east', 0, onto(PS), 20); meet('t9', 0, onLine(TABLE.east.way), 8); meet('btp', 0, onto(BOOSTER), 6); meet('btp', 1, onto(PS), 6); meet('lt', 1, onto(BOOSTER), 6); meet('di', 1, onLine(TABLE.ad.way), 8); meet('lni', 0, onLine(TABLE.ad.way), 2);
export const WAYS = Object.fromEntries([...Object.entries(TABLE).map(([id, t]) => [id, t.way]), ...Object.entries(more)].map(([id, way]) => [id, courseOf(way)]));
/** Two lines that share one tunnel, one after the other */
export const joined = (...ids) => courseOf(ids.flatMap((id, i) => i ? WAYS[id].way.slice(1) : WAYS[id].way));
/** Equipment of the ways that are not in the survey, in the same form as in table.js */
export const DRAWN = { lni: { H: [[.7, 1.2], [1.5, 3], [1.5, 16.6]], Q: [[.3, 6, 6.7, 11.6, 12.3]], C: [[.25, 8.1, 14]], M: [[.3, 5, 9.6]], K: [[.9, 19.4]] } };
