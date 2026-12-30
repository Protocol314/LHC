// How high the ground lies above the tunnels, and how deep every machine is. No page and no 3D code
// Known: the ground at the shafts of the LHC (sites.js). Taken as ground: the floors of the halls that stand on the surface. Everything between is interpolated
import { ring, at, POINT } from './ring.js';
import { SITES } from './sites.js';
import { SPS, PS, BOOSTER, LINAC4, height } from './survey.js';
import { PATHS } from './physics/paths.js';
import { WAYS, ROOMS } from './areas/rooms.js';

const { min, max, round, hypot, ceil } = Math;
/** Height above sea level. CERN's survey heights are that height plus 2,000 m */
export const altitude = (x, y, z) => y-height(x, z, 2000);
const place = ({ at: [a, b, c], ground, shafts: [[out, on]] }) => { if (c !== undefined) return [a, b, altitude(a, ground, b)]; const p = at(POINT(a)+b), x = p.x+p.ox*out+p.hx*on, z = p.z+p.oz*out+p.hz*on; return [x, z, altitude(x, ground, z)]; };
const middle = ({ points }) => [0, 2].map(k => points.reduce((s, p) => s+p[k], 0)/points.length);
/** Places where the height of the ground is known: [x, z, metres above sea level] */
export const KNOWN = [...SITES.map(place), ...['isolde', 'ad', 'east', 'ehn1', 'ehn2'].map(id => [...middle(ROOMS[id]), ROOMS[id].low-2000])];
/** Ground above a place in metres above sea level: the mean of all known heights, near ones count more */
export function groundLevel(x, z) { let s = 0, w = 0; for (const [a, b, h] of KNOWN) { const k = ((a-x)**2+(b-z)**2+2500)**-1.5; s += k*h; w += k; } return s/w; }
/** The same as a height in the scene */
export const groundAt = (x, z) => height(x, z, 2000+groundLevel(x, z));

const sample = (f, L, n) => Array.from({ length: n+1 }, (_, i) => { const p = f(L*min(i/n, 1-1e-9)), y = p.y ?? 0; return [altitude(p.x, y, p.z), groundLevel(p.x, p.z)]; });
const path = id => { const list = PATHS[id], L = list.at(-1).s; return [s => { const i = max(1, list.findIndex(p => p.s >= s)), a = list[i-1], b = list[i], t = (s-a.s)/(b.s-a.s); return { x: a.x+(b.x-a.x)*t, y: a.y+(b.y-a.y)*t, z: a.z+(b.z-a.z)*t }; }, L]; };
const way = (...ids) => { const w = ids.map(id => WAYS[id]), L = w.reduce((s, c) => s+c.L, 0); return [s => { let i = 0; while (i < w.length-1 && s > w[i].L) s -= w[i++].L; return w[i].at(min(s, w[i].L)); }, L]; }, walk = m => [m.at, m.L];
/** The LHC from Point 1 clockwise back to Point 1: [beam, ground] in metres above sea level */
export const RING = sample(at, ring.at(-1).s, 256);
/** Points of the ring: number, share of the way round, beam, ground, bottom of the main shaft */
export const POINTS = [1, 2, 3, 4, 5, 6, 7, 8].map(n => { const s = SITES.find(s => s.at[0] === n && s.at[1] === 0), p = at(POINT(n)), beam = altitude(p.x, 0, p.z); return { n, key: `site${n}`, share: (n-1)/8, beam, depth: round(s.ground), ground: beam+s.ground }; });
/** Machines before the LHC in the order of the beam: view behind the name, [beam, ground] along the way */
export const MACHINES = [
  ['linac4', walk(LINAC4)], ['booster', walk(BOOSTER)], ['isolde', way('gps')], ['ps', walk(PS)], ['eastArea', way('east', 't9')], ['ad', way('ad')], ['ntof', way('ntof')], ['tt10', path('tt10')], ['sps', walk(SPS)],
  ['targets', way('tt20')], ['ehn1', way('h2')], ['ehn2', way('m2')], ['hiradmat', way('hiradmat')], ['ti2', path('ti2')], ['ti8', path('ti8')], ['plasma', way('awake')],
].map(([key, [f, L]]) => { const line = sample(f, L, 24), deep = line.map(([b, g]) => max(0, round(g-b))); return { key, line, from: min(...deep), to: max(...deep) }; });
/** Share of the way round the LHC that is nearest to a place, and how far it is */
export function shareAt(x, z) { let best = null, d = 1e9; for (let i = 0; i < ring.length; i += 4) { const e = hypot(ring[i].x-x, ring[i].z-z); if (e < d) { d = e; best = ring[i].s; } } return [best/ring.at(-1).s, d]; }
/** Lowest and highest value of some lines, widened to whole steps */
export function span(lines, step) { const v = lines.flat(2); return [Math.floor((min(...v)-3)/step)*step, ceil((max(...v)+3)/step)*step]; }
