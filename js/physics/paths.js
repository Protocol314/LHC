// The way of the protons: machines and transfer lines as lists of points, and how far the first bunch has come at any time.
// Positions come from CERN's public optics and survey files, joined in one coordinate system. Every height is measured from the plane of the LHC
import { C } from '../ring.js';
import { SPS, PS, BOOSTER, LINAC4, trace } from '../survey.js';
import { BATCH, mod } from './slots.js';

const { hypot } = Math;

/* ---------- shapes: lists of { x, y, z, hx, hz, s } in the direction of the beam ---------- */
/** Smooth curve through [x, y, z] nodes, in steps of about 12 m or less */
export function curve(nodes) {
  const n = nodes.length, d = nodes.slice(1).map((q, i) => hypot(q[0]-nodes[i][0], q[1]-nodes[i][1], q[2]-nodes[i][2])), out = []; let s = 0;
  const slope = (i, k) => { const a = i && (nodes[i][k]-nodes[i-1][k])/d[i-1], b = i < n-1 && (nodes[i+1][k]-nodes[i][k])/d[i]; return !i ? b : i === n-1 ? a : (a*d[i]+b*d[i-1])/(d[i]+d[i-1]); };
  for (let i = 0; i < n-1; i++) {
    const h = d[i], steps = Math.ceil(h/12), m0 = [0, 1, 2].map(k => slope(i, k)), m1 = [0, 1, 2].map(k => slope(i+1, k));
    for (let j = i ? 1 : 0; j <= steps; j++) {
      const f = j/steps, at = k => (2*f**3-3*f*f+1)*nodes[i][k]+(f**3-2*f*f+f)*h*m0[k]+(3*f*f-2*f**3)*nodes[i+1][k]+(f**3-f*f)*h*m1[k];
      const to = k => ((6*f*f-6*f)*(nodes[i][k]-nodes[i+1][k]))/h+(3*f*f-4*f+1)*m0[k]+(3*f*f-2*f)*m1[k], l = hypot(to(0), to(2));
      out.push({ x: at(0), y: at(1), z: at(2), hx: to(0)/l, hz: to(2)/l, s: s+h*f });
    }
    s += h;
  }
  return out;
}
const TI2 = [[-992.8,41.7,4159.7],[-1096.9,40.4,4143.6],[-1165.4,40.2,4132.3],[-1189.6,40.9,4128],[-1268.4,43.3,4113.1],[-1362.2,46.2,4096.5],[-1442.7,48.1,4082.2],[-1509,46.8,4070.5],[-1625.9,43.1,4049.8],[-1777.5,38.4,4023],[-1864.1,35.6,4007.6],[-1926.3,33.7,3994.8],[-2015.3,30.8,3976.3],[-2103.1,28.1,3957.1],[-2183.1,25.5,3936.1],[-2283.9,22.1,3900.5],[-2439.5,16.4,3819.7],[-2597.9,9.8,3695.5],[-2656.1,7.1,3634.9],[-2694.8,5.1,3588.3],[-2756.7,1.7,3503.5],[-2812.4,-1.5,3420.1],[-2839.6,-3.1,3376.7],[-2885.5,-5.7,3303.2],[-2919.9,-6.4,3248.2],[-2947.3,-6.8,3204.3],[-3000.1,-5.8,3119.7],[-3112.7,-3.5,2938.4],[-3271.5,-.6,2682],[-3340.1,-.2,2571.6],[-3385.8,-.1,2500.9],[-3418.4,0,2452]];
const TI8 = [[245.3,42.2,2740.6],[278.5,43.3,2822.4],[316.3,44.5,2911.5],[387.2,46.8,3078.2],[427.7,48.1,3173.3],[446.5,47.9,3217.6],[474.6,47.4,3283.8],[491.2,46.4,3322.3],[565.8,42.5,3461.7],[643.3,39.3,3567.2],[806.8,34,3721.9],[882.2,31.8,3773.3],[1095.3,26.1,3872.1],[1189,23.7,3897.7],[1436.3,17.2,3920.6],[1536.6,14.4,3912.3],[1826.9,5.3,3827.7],[1939.2,1.5,3766.4],[2027.1,0,3706.3],[2090.7,-.2,3660.9],[2223.3,0,3571.2]];
const TT10 = [[-1424.1,72,4563.9],[-1432.8,71.8,4547.4],[-1452.5,70.5,4508.9],[-1471,70,4472.8],[-1517.4,68.7,4382.7],[-1545.3,68,4328.6],[-1554.6,67.7,4310.6],[-1569.6,67.3,4279.1],[-1576.2,67,4256.4],[-1581.7,66.8,4236.9],[-1587.3,65.4,4217.4],[-1598.5,62.5,4178.5],[-1648.6,49.6,4003.2],[-1698.8,36.7,3827.9],[-1715.5,32.4,3769.4],[-1726.6,29.6,3730.5],[-1737.8,29.1,3691.5],[-1754.5,28.5,3633.1],[-1776.8,27.6,3555.2],[-1793.8,26.9,3496.9],[-1803.4,26.5,3468]];
const BTP = [[-1438.4,70.9,4456.6],[-1418.6,71,4445],[-1411.7,71.1,4441],[-1407.3,71.1,4438.6],[-1403.8,71.1,4437.3],[-1396.6,71.2,4434.5],[-1375.9,71.3,4426.4]];
const LT = [[-1498.7,68.9,4590.4],[-1500.1,69.1,4584.8],[-1499.2,69.2,4579],[-1496,69.4,4574.1],[-1454.3,71.5,4543.8],[-1439.1,71.4,4518.1],[-1428.3,70.9,4442.2]];
/** Every machine and transfer line, by name */
export const PATHS = {
  linac4: trace(LINAC4, 11), lt: curve(LT), booster: trace(BOOSTER, 2.45, true), btp: curve(BTP),
  ps: trace(PS, 6.28), tt10: curve(TT10), sps: trace(SPS, 8), ti2: curve(TI2), ti8: curve(TI8),
};

/* ---------- the way of the first bunch ---------- */
export { BATCH };
export const SECONDS = [8, 9, 13, 18, 9];            // on screen, for Linac4, Booster, PS, SPS and the way down to the LHC
export const APART = PS.L/7;                          // distance of the three bunches that enter the PS (m)
const end = path => path.at(-1).s, meet = (path, q) => path.reduce((b, p) => hypot(p.x-q.x, p.z-q.z) < hypot(b.x-q.x, b.z-q.z) ? p : b).s;
export const LT_LENGTH = end(PATHS.lt);
/** A ring entered at one place and left at another after some laps */
const lap = (path, L, from, to, laps) => { const a = from ? meet(path, from.at(-1)) : 0; return { L, a, long: laps*L+mod(meet(path, to[0])-a, L) }; };
export const LAPS = { booster: trace(BOOSTER, .5, true), ps: trace(PS, 1), sps: trace(SPS, 3) };
/** Where each part of the way starts and how long it is (m, from the entrance of the Booster), for the shots to beam 1 and beam 2 */
export const legs = ['ti2', 'ti8'].map(id => {
  const o = {}; let d = 0; const add = (name, leg) => { o[name] = { start: d, ...leg }; d += o[name].long; };
  add('booster', lap(LAPS.booster, BOOSTER.L, null, PATHS.btp, 4)); add('btp', { long: end(PATHS.btp) }); add('ps', lap(LAPS.ps, PS.L, PATHS.btp, PATHS.tt10, 4)); add('tt10', { long: end(PATHS.tt10) });
  add('sps', lap(LAPS.sps, SPS.L, PATHS.tt10, PATHS[id], 4)); add(id, { long: end(PATHS[id]) }); o.lhc = { start: d, long: C }; return o;
});
/* Distance over time, without a jump in speed (monotone cubic after Fritsch and Carlson) */
const ends = SECONDS.reduce((o, s) => [...o, o.at(-1)+s], [0]);
const tracks = legs.map((g, k) => {
  const T = ends.slice(1), D = [0, g.btp.start, g.tt10.start, g[k ? 'ti8' : 'ti2'].start, g.lhc.start+2600], v = D.slice(1).map((q, i) => (q-D[i])/(T[i+1]-T[i])), m = [v[0]*.8, ...v.slice(1).map((q, i) => 2*q*v[i]/(q+v[i])), v.at(-1)*.8];
  return time => { let i = 0; while (i < 3 && time > T[i+1]) i++; const h = T[i+1]-T[i], x = (time-T[i])/h; if (x < 0) return x*h*m[0]; return (2*x**3-3*x*x+1)*D[i]+(x**3-2*x*x+x)*h*m[i]+(3*x*x-2*x**3)*D[i+1]+(x**3-x*x)*h*m[i+1]; };
});
/** Distance of the first bunch (m) in step 1 to 4, and its speed on screen (m/s) */
export const distance = (i, t, shot) => tracks[shot](ends[i]+t*SECONDS[i]);
export const speed = (i, t, shot) => { const at = ends[i]+t*SECONDS[i]; return (tracks[shot](at+.02)-tracks[shot](at-.02))/.04; };
/** Each batch joins the SPS one turn after the one before it */
export const late = j => j*(SPS.L+BATCH);
