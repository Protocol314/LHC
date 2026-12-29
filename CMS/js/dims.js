// Dimensions used by several parts of the CMS model (m).
// Source: the CMS collaboration's own Run 3 geometry files, github.com/cms-sw/cmssw, Geometry/*CommonData
import { TAU, PI, tan } from '../../shared/js/util.js';
import { S, place } from '../../shared/js/solid.js';

export const FLOOR = -8.8;                            // cavern floor (cavern.xml)
export const DECKS = [-5,-2.5,0,2.5,5];               // rack galleries, 10 m high on both sides (cavern.xml, RackAV)
export const GAL = { x0: 8.1, x1: 9.6, x2: 10.5, z: 10.8 };  // galleries: railing, front and back of the racks, half length
export const HALL = { a: 13.3, b: 15.43, z: 26.56 };  // elliptical cavern section and half length
export const SHAFT = { z: -13.8575, r: 10.1925 };     // access shaft above the cavern

export const WHEELS = [-5.342,-2.686,0,2.686,5.342];  // centres of the five barrel wheels
export const WH = 1.268;                              // half width of a wheel
export const SEC = Array.from({ length: 12 }, (_, i) => TAU*i/12); // twelve barrel sectors, sector 1 at +x
export const T15 = tan(PI/12);
/* Yoke layers: [inner, outer] radius. Each is bolted together from 2 or 3 plates, see the pattern 'yoke' */
export const YOKE = [[4.615,4.905], [5.350,5.970], [6.375,6.995]];
export const TAIL = [3.863,4.051];                    // tail catcher, central wheel only
/* End-cap discs: [z from, z to, hole radius] and the flat-to-flat radius */
export const DISCS = [[7.269,7.861,1.135],[8.524,9.116,1.360],[9.779,10.011,1.530]], RE = 6.955;

/** Trapezoid across the beam: radii r0..r1, half widths h0..h1 */
export const trap = (r0, r1, h0, h1, z0, z1, s = S()) => s.extrude([[r0,-h0],[r1,-h1],[r1,h1],[r0,h0]], z0, z1);
/** Several of them in one solid */
export const traps = (...list) => list.reduce((s, a) => trap(...a, s), S());
export const SIDES = [place(0), place(0, { side: -1 })];
export const twelve = r => SEC.map(a => [r/Math.cos(PI/12)*Math.cos(a+PI/12), r/Math.cos(PI/12)*Math.sin(a+PI/12)]); // dodecagon, r = distance to a side
