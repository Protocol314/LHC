// Views of the facilities before the LHC, the marks that lead to them on the map, and the height the view turns around after zooming
import { at as ringAt, POINT, ring } from '../ring.js';
import { SPS, PS, BOOSTER, LINAC4 } from '../survey.js';
import { PATHS } from '../physics/paths.js';
import { LEIR, LINAC3 } from '../ions.js';
import { WAYS, ROOMS, SECTION, NEAR } from './rooms.js';

const { max, min, hypot, atan2 } = Math, end = (id, back = 0) => WAYS[id].at(WAYS[id].L-back), flat = (x, y, z) => ({ x, y, z, hx: 0, hz: 1, ox: 1, oz: 0 });
/** key: [frame, target [out, up, on], camera from there [out, up, on], names [text, out, up, on, frame]]. The frames of the names are places on the lines */
export const AREAS = {
  ad: [flat(-1506, 71, 4316), [0, 0, 0], [-34, 70, 50], [['adRing', 0, .5, 0, WAYS.ad.at(60)], ['electronCooler', 0, .6, 0, WAYS.ad.at(91.6)], ['elena', 0, .4, 0, WAYS.elena.at(9)], ['antimatterExperiment', 0, .8, 1.1, end('lne3')], ['antimatterExperiment', 0, .8, 1.1, end('lne5')], ['antiprotonsArrive', 0, .4, 0, end('di', 9)]]],
  eastArea: [flat(-1188, 74.5, 4522), [0, 0, 0], [-37, 47, 37], [['lineT9', 0, .5, 0, WAYS.t9.at(30)], ['lineT10', 0, .5, 0, WAYS.t10.at(16)], ['detectorTest', 0, .9, 5, end('t9')], ['detectorTest', 0, .9, 5, end('t10')], ['beamStop', 0, 1.1, 12, end('t9')], ['irradiationRoom', 9, 0, 14, WAYS.t9.at(8)], ['shieldingBlocks', SECTION.t9.box[1]+.4, SECTION.t9.box[3], 0, WAYS.t9.at(42)]]],
  isolde: [flat(-1347, 73.5, 4328), [0, 0, 0], [-26, 48, 45], [['targetGps', 0, .5, 0, end('gps')], ['targetHrs', 0, .5, 0, end('hrs')], ['massSeparator', .6, 1, 7, end('gps')], ['ionLines', 0, 1.6, 0, flat(-1337, 72.7, 4312)], ['experimentPlaces', 0, 2, 0, flat(-1331, 72.7, 4292)]]],
  ntof: [flat(-1614, 71, 4210), [0, 0, 0], [-25, 29, 20], [['spallationTarget', 0, .5, 0, end('ntof')], ['protonsFromPs', 0, .4, 0, end('ntof', 12)], ['neutronPipe', 0, .4, 0, WAYS.ear1.at(14)], ['hallAbove', 0, 20.6, 0, end('ntof')]]],
  targets: [flat(-1027, 58.8, 1687), [0, 0, 0], [-40, 52, 44], [['productionTarget', 0, .6, 0, WAYS.h2.at(2)], ['productionTarget', 0, .6, 0, WAYS.m2.at(2)], ['lineH2', 0, .6, 0, WAYS.h2.at(34)], ['lineM2', 0, .6, 0, WAYS.m2.at(40)]]],
  ehn1: [flat(-662, 69, 1252), [0, 0, 0], [-92, 82, 84], [['lineH2', 0, .4, 0, WAYS.h2.at(560)], ['lineH4', 0, .4, 0, WAYS.h4.at(560)], ['lineH6', 0, .4, 0, WAYS.h6.at(480)], ['spectrometerMagnets', 0, 1.4, 4, end('h2', 34)], ['calorimeterTest', 0, 1, 4, end('h4', 34)], ['detectorTest', 0, 1, 6, end('h6', 34)], ['beamStop', 0, 1.8, 30, end('h4', 34)]]],
  ehn2: [end('m2'), [0, 0, 20], [-30, 22, -20], [['target', 0, .6, -1.5], ['magnet', 0, 1.9, 4], ['particleIdentifier', 0, 2.6, 12.7], ['magnet', 0, 1.8, 20], ['detectorPlanes', 0, 1.8, 27], ['calorimeters', 0, 1.8, 35], ['muonFilter', 0, 2.2, 41]]],
  hiradmat: [end('hiradmat', 6), [0, 0, 0], [-7, 9, -17], [['testStand', 0, .4, 0, end('hiradmat', 14)], ['testStand', 0, .4, 0, end('hiradmat', 6)], ['protonsFromSps', 0, .1, 0, end('hiradmat', 21)], ['beamStop', 0, .9, 7, end('hiradmat')]]],
  plasma: [end('awake'), [0, 0, 27], [-13, 12, -17], [['plasmaCell', 0, .3, 29], ['electronLine', 1.7, .2, 9], ['protonsFromSps', 0, .1, 7], ['magnet', 0, .5, 45], ['screenForElectrons', -.8, .4, 47.6]]],
};

/* Rectangle on the map: centre, direction of its length, half length and half width */
const rect = (points, pad = 3) => {
  let a = 0, long = 0; points.forEach((p, i) => { const q = points[(i+1)%points.length], l = hypot(q[0]-p[0], q[2]-p[2]); if (l > long) { long = l; a = atan2(q[0]-p[0], q[2]-p[2]); } }); const hx = Math.sin(a), hz = Math.cos(a), u = points.map(p => p[0]*hx+p[2]*hz), v = points.map(p => p[0]*hz-p[2]*hx), m = l => (max(...l)+min(...l))/2, d = l => (max(...l)-min(...l))/2+pad;
  return { x: m(u)*hx+m(v)*hz, z: m(u)*hz-m(v)*hx, y: points.reduce((s, p) => s+p[1], 0)/points.length, turn: a, half: [d(v), d(u)] };
};
const box = (course, a, b, r) => { const p = course.at(a), q = course.at(b); return { x: (p.x+q.x)/2, y: ((p.y ?? 0)+(q.y ?? 0))/2, z: (p.z+q.z)/2, turn: atan2(q.x-p.x, q.z-p.z), half: [r, hypot(q.x-p.x, q.z-p.z)/2+r] }; };
const around = path => { const k = i => { const v = path.map(p => p[i]); return [min(...v), max(...v)]; }, [x, y, z] = ['x', 'y', 'z'].map(k); return { x: (x[0]+x[1])/2, y: (y[0]+y[1])/2, z: (z[0]+z[1])/2, turn: 0, half: [(x[1]-x[0])/2+4, (z[1]-z[0])/2+4] }; };
const point = n => { const p = ringAt(POINT(n)); return { x: p.x, y: 0, z: p.z, turn: p.turn, half: [150, 264] }; };
const FAR = 9, CLOSE = NEAR;          // metres per pixel: above FAR one mark stands for all machines around the PS, below CLOSE the things themselves are in sight
/** Marks on the map: [view behind it, place, smallest and largest scale in metres per pixel] */
export const MARKS = [
  ...[3, 4, 6, 7].map(n => [`point${n}`, point(n), CLOSE, 1e9]),
  ['meyrin', { x: -1420, y: 71, z: 4420, turn: 0, half: [260, 260] }, FAR, 1e9], ['ehn1', rect(ROOMS.ehn1.points), CLOSE, 1e9], ['plasma', rect(ROOMS.awake.points), CLOSE, 1e9], ['sps', box(SPS, 104*SPS.L/216-60, 104*SPS.L/216+60, 30), CLOSE, 1e9],
  ['ehn2', rect(ROOMS.ehn2.points), CLOSE, FAR], ['targets', rect(ROOMS.targets.points), CLOSE, FAR], ['hiradmat', box(WAYS.hiradmat, WAYS.hiradmat.L-34, WAYS.hiradmat.L, 6), CLOSE, FAR], ['cavities', box(SPS, 2830, 2930, 20), CLOSE, FAR],
  ['ps', around(PATHS.ps), CLOSE, FAR], ['booster', around(PATHS.booster), CLOSE, FAR], ['linac4', box(LINAC4, 0, LINAC4.L, 7), CLOSE, FAR], ['ions', rect(ROOMS.leir.points), CLOSE, FAR], ['ad', rect(ROOMS.ad.points), CLOSE, FAR], ['eastArea', rect(ROOMS.east.points), CLOSE, FAR], ['isolde', rect(ROOMS.isolde.points), CLOSE, FAR], ['ntof', box(WAYS.ntof, WAYS.ntof.L-40, WAYS.ntof.L, 9), CLOSE, FAR],
];

/* Places at the height of every machine and line, some 12 m apart, and the LHC at height 0 */
let spots = null;
function places() {
  const o = [], add = (p, y = p.y) => o.push(p.x, y, p.z); for (const w of [...Object.values(WAYS), SPS, PS, BOOSTER, LINAC4, LEIR, { at: LINAC3.at, L: 23.8 }]) { const L = w.L, n = Math.ceil(L/12); for (let i = 0; i < n; i++) add(w.at((i+.5)/n*L)); }
  for (const id of ['tt10', 'ti2', 'ti8']) for (const p of PATHS[id]) add(p); for (let i = 0; i < ring.length; i += 4) add(ring[i], 0); return new Float32Array(o);
}
/** Height of the machine closest to a line of sight. from and dir: arrays [x, y, z], angle: largest angle from it. null if there is nothing */
export function heightAlong(from, dir, angle) {
  spots ??= places(); let best = angle, y = null; for (let i = 0; i < spots.length; i += 3) { const a = spots[i]-from[0], b = spots[i+1]-from[1], c = spots[i+2]-from[2], d = a*dir[0]+b*dir[1]+c*dir[2]; if (d < 2) continue; const e = Math.sqrt(max(0, a*a+b*b+c*c-d*d))/d; if (e < best) { best = e; y = spots[i+1]; } } return y;
}
