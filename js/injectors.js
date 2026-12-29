// The machines that prepare the protons, at their true places: Linac4, Booster, PS, SPS and the lines between them.
// Positions come from CERN's public optics and survey files, joined in one coordinate system. Every height is measured from the plane of the LHC
import * as THREE from 'three';
import { scene } from './view.js';
import { ring } from './ring.js';
import { strip, line } from './lines.js';

const { PI, sin, cos, hypot } = Math;
/* Survey height H in the scene: the LHC slopes by 1.4%, so machines that are level in reality lean the other way here */
const height = (x, z, H) => H-2359.007+.010913*(x+824.8)+.008833*(z-4122.9);

/* ---------- shapes: lists of { x, y, z, hx, hz, s } in the direction of the beam ---------- */
/** Smooth curve through [x, y, z] nodes, in steps of about 12 m or less */
function curve(nodes) {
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
const circle = (x, z, r, H, steps, way) => Array.from({ length: steps+1 }, (_, i) => { const a = 2*PI*i/steps, px = x+r*cos(a), pz = z+way*r*sin(a); return { x: px, y: height(px, pz, H), z: pz, hx: -sin(a), hz: way*cos(a), s: r*a }; });
/** SPS: 744 equal dipoles in 216 half-cells. The digits are the dipoles in each half-cell of one sixth of the ring */
function sps() {
  const HALF = 6911.5038/216, SIXTH = '444444444444442400004244444444444444', out = []; let x = -1475.07, z = 3957.24, a = 2.466584, s = 0;
  const add = () => out.push({ x, y: height(x, z, 2402), z, hx: cos(a), hz: -sin(a), s }); add();
  for (let i = 0; i < 216; i++) for (let k = 0; k < 4; k++) { const n = +SIXTH[i%36], on = n === 4 || n === 2 && (i%36 === 14 ? k > 1 : k < 2), t = on ? 2*PI/744 : 0; a -= t/2; x += HALF/4*cos(a); z -= HALF/4*sin(a); a -= t/2; s += HALF/4; add(); }
  return out;
}
const TI2 = [[-992.8,41.7,4159.7],[-1096.9,40.4,4143.6],[-1165.4,40.2,4132.3],[-1189.6,40.9,4128],[-1268.4,43.3,4113.1],[-1362.2,46.2,4096.5],[-1442.7,48.1,4082.2],[-1509,46.8,4070.5],[-1625.9,43.1,4049.8],[-1777.5,38.4,4023],[-1864.1,35.6,4007.6],[-1926.3,33.7,3994.8],[-2015.3,30.8,3976.3],[-2103.1,28.1,3957.1],[-2183.1,25.5,3936.1],[-2283.9,22.1,3900.5],[-2439.5,16.4,3819.7],[-2597.9,9.8,3695.5],[-2656.1,7.1,3634.9],[-2694.8,5.1,3588.3],[-2756.7,1.7,3503.5],[-2812.4,-1.5,3420.1],[-2839.6,-3.1,3376.7],[-2885.5,-5.7,3303.2],[-2919.9,-6.4,3248.2],[-2947.3,-6.8,3204.3],[-3000.1,-5.8,3119.7],[-3112.7,-3.5,2938.4],[-3271.5,-.6,2682],[-3340.1,-.2,2571.6],[-3385.8,-.1,2500.9],[-3418.4,0,2452]];
const TI8 = [[245.3,42.2,2740.6],[278.5,43.3,2822.4],[316.3,44.5,2911.5],[387.2,46.8,3078.2],[427.7,48.1,3173.3],[446.5,47.9,3217.6],[474.6,47.4,3283.8],[491.2,46.4,3322.3],[565.8,42.5,3461.7],[643.3,39.3,3567.2],[806.8,34,3721.9],[882.2,31.8,3773.3],[1095.3,26.1,3872.1],[1189,23.7,3897.7],[1436.3,17.2,3920.6],[1536.6,14.4,3912.3],[1826.9,5.3,3827.7],[1939.2,1.5,3766.4],[2027.1,0,3706.3],[2090.7,-.2,3660.9],[2223.3,0,3571.2]];
const TT10 = [[-1424.1,72,4563.9],[-1432.8,71.8,4547.4],[-1452.5,70.5,4508.9],[-1471,70,4472.8],[-1517.4,68.7,4382.7],[-1545.3,68,4328.6],[-1554.6,67.7,4310.6],[-1569.6,67.3,4279.1],[-1576.2,67,4256.4],[-1581.7,66.8,4236.9],[-1587.3,65.4,4217.4],[-1598.5,62.5,4178.5],[-1648.6,49.6,4003.2],[-1698.8,36.7,3827.9],[-1715.5,32.4,3769.4],[-1726.6,29.6,3730.5],[-1737.8,29.1,3691.5],[-1754.5,28.5,3633.1],[-1776.8,27.6,3555.2],[-1793.8,26.9,3496.9],[-1803.4,26.5,3468]];
const BTP = [[-1438.4,70.9,4456.6],[-1418.6,71,4445],[-1411.7,71.1,4441],[-1407.3,71.1,4438.6],[-1403.8,71.1,4437.3],[-1396.6,71.2,4434.5],[-1375.9,71.3,4426.4]];
const LT = [[-1498.7,68.9,4590.4],[-1500.1,69.1,4584.8],[-1499.2,69.2,4579],[-1496,69.4,4574.1],[-1454.3,71.5,4543.8],[-1439.1,71.4,4518.1],[-1428.3,70.9,4442.2]];
/** Every machine and transfer line, by name */
export const PATHS = {
  linac4: curve([[-1475.1,69.9,4673.1],[-1498.7,68.9,4590.4]]), lt: curve(LT), booster: circle(-1452.5, 4435.8, 24.97, 2433.66, 64, 1), btp: curve(BTP),
  ps: circle(-1335.5, 4517.8, 100, 2433.66, 100, 1), tt10: curve(TT10), sps: sps(), ti2: curve(TI2), ti8: curve(TI8),
};

/* ---------- lines ---------- */
export const injectors = new THREE.Group(); scene.add(injectors);
const WIDTH = { sps: 10, ps: 8, booster: 7, linac4: 7 };   // px. The lines between the machines are thin
for (const [id, path] of Object.entries(PATHS)) injectors.add(line(strip(path), { color: WIDTH[id] ? 0x74808b : 0x59616a, width: WIDTH[id] ?? 3, order: WIDTH[id] ? 1 : 0 }));

/** The end of an injection line, with path positions that continue those of the ring, so that the bunches run on without a jump */
export function injection(id, dir) {
  const path = PATHS[id], end = path.at(-1); let best = ring[0]; for (const p of ring) if (hypot(p.x-end.x, p.z-end.z) < hypot(best.x-end.x, best.z-end.z)) best = p;
  const join = best.s+(end.x-best.x)*cos(best.a)-(end.z-best.z)*sin(best.a);
  return strip(path.map(p => ({ ...p, s: join+dir*(p.s-end.s) })));
}
