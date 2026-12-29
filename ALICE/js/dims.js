// Dimensions used by several parts of the ALICE model (m).
// Source: the ALICE collaboration's own Run 3 geometry code, github.com/AliceO2Group/AliceO2, Detectors/
// Axes as in ALICE: z = beam, the muon arm lies at negative z. The beam is at x = y = 0
import * as THREE from 'three';
import { D2R, cos, sin, tan, PI } from '../../shared/js/util.js';
import { S, place } from '../../shared/js/solid.js';

export const FLOOR = -7.06, PIT = -8.21, PITZ = 8.5;   // hall floor, floor of the pit the magnet stands in, half length of the pit
export const DECKS = [-1.7, 1.2, 4.1];                 // walkways along both walls (simplified)
export const GAL = { x0: 7.98, x1: 9.08, x2: 9.98, z0: -18.4, z1: 11.0, bay: 2.94 }; // railing, front and back of the racks, ends, distance of the posts
export const HALL = { z0: -19, z1: 17, r: 10.7, y: 5 }; // hall length, vault radius and the height where the vault starts
export const SHAFT = { z: 23, r: 11.4 };               // access shaft PX24
export const TUNNEL = { x: .7, y: .4, r: 2.2, floor: -1 }; // LHC tunnel at the muon end

export const L3Y = -.30;                               // the magnet axis lies 30 cm below the beam
export const T10 = tan(10*D2R);
export const SEC = Array.from({ length: 18 }, (_, i) => (10+20*i)*D2R); // 18 sectors in azimuth
export const HOLE = [13,14,15];                        // sectors with a window in front of PHOS

/** Regular octagon, r = distance to a side */
export const oct = r => Array.from({ length: 8 }, (_, i) => { const a = (22.5+45*i)*D2R; return [r/cos(PI/8)*cos(a), r/cos(PI/8)*sin(a)]; });
/** Trapezoid across the beam: radii r0..r1, half widths h0..h1 */
export const trap = (r0, r1, h0, h1, z0, z1, s = S()) => s.extrude([[r0,-h0],[r1,-h1],[r1,h1],[r0,h0]], z0, z1);
/** Revolved part on the muon side. Points are [radius, distance from the collision point] */
export const muon = (pts, d0 = 0, s = S(), seg = 72) => s.revolve(pts.map(([r, d]) => [r, -(d0+d)]), seg);
export const L3 = [new THREE.Matrix4().makeTranslation(0, L3Y, 0)];
export const SIDES = [place(0), place(0, { side: -1 })];
export const sectors = (o, skip = []) => SEC.flatMap((a, i) => skip.includes(i) ? [] : [place(a, o)]);
