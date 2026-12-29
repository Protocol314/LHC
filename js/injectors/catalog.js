// A list of the magnets and cavities of the PS and the SPS with fixed names. The names belong to this model, not to CERN. No page and no 3D code
import { PS, SPS } from '../survey.js';

/** Sections of 200 MHz cavities that stand less than 4.6 m apart belong to one cavity */
export const cavityGroups = (at, gap = 4.6) => at.reduce((o, s, i) => { if (i && s-at[i-1] < gap) o.at(-1).push(s); else o.push([s]); return o; }, []);
/** Signed way from b to a along a closed ring, -L/2 to L/2 */
export const around = (a, b, L) => ((a-b)%L+1.5*L)%L-L/2;
/** Positions of a list that lie within reach of s, also across the start of the ring */
export const nearby = (list, s, L, reach) => list.filter(q => Math.abs(around(q, s, L)) < reach);
/** The most positions that can be within reach at once */
export function crowd(list, L, reach) { const a = [...list].sort((p, q) => p-q), b = [...a, ...a.map(s => s+L)]; let most = 0; for (let i = 0, j = 0; i < b.length; i++) { while (b[i]-b[j] > 2*reach) j++; most = Math.max(most, i-j+1); } return Math.min(most, a.length); }

const id = (n, w = 3) => String(n).padStart(w, '0');
/* kind: bend-focus, bend, focus, accelerate. sM: centre along the ring (m). sourceRef: section of docs/geometry/ps-sps.md. sourceKind: where the position comes from */
const item = (machineId, name, kind, familyId, sM, lengthM, variant, sourceRef, textKey) => Object.freeze({ id: name, machineId, kind, sM, lengthM, variant, familyId, sourceRef, sourceKind: 'published', textKey });
export const CATALOG = Object.freeze([
  ...PS.units.map(([s, l, type], i) => item('ps', `ps.main.${id(i+1)}`, 'bend-focus', 'ps.main', s, l, type, 'ps-main', 'device.ps.main')),
  ...PS.cavities.map(s => { const n = PS.gaps.findIndex(g => g[0] === s)+1; return item('ps', `ps.rf.${id(n)}`, 'accelerate', 'ps.rf', s, null, 'ferrite', 'ps-rf', 'device.ps.rf'); }),
  ...PS.tanks.map(([s, l]) => { const n = PS.gaps.findIndex(g => g[0] === s)+1; return item('ps', `ps.tank.${id(n)}`, 'accelerate', 'ps.tank', s, l, 'copper', 'ps-rf', 'device.ps.tank'); }),
  ...SPS.bends.map(([s, l, type], i) => item('sps', `sps.bend.${id(i+1)}`, 'bend', `sps.bend.${type}`, s, l, type, 'sps-bend', 'device.sps.bend')),
  // even half-cells focus sideways (QF), odd ones up and down (QD)
  ...SPS.quads.map((s, i) => item('sps', `sps.quad.${id(i+1)}`, 'focus', 'sps.quad', s, 3.085, i%2 ? 'D' : 'F', 'sps-quad', 'device.sps.quad')),
  ...cavityGroups(SPS.cavities).flatMap((g, i) => g.map((s, j) => item('sps', `sps.rf.${id(i+1, 2)}.section.${id(j+1, 2)}`, 'accelerate', `sps.rf.${id(i+1, 2)}`, s, 4.114, '200 MHz', 'sps-rf', 'device.sps.rf'))),
]);
const byId = new Map(CATALOG.map(d => [d.id, d]));
export const device = name => byId.get(name) ?? null;
/** Iron of a PS main magnet on the inner side (T, U) or the outer side (R, S) */
export const psSide = type => 'TU'.includes(type) ? 1 : -1;
const nearest = (family, s) => CATALOG.filter(d => d.familyId.startsWith(family)).reduce((a, b) => Math.abs(b.sM-s) < Math.abs(a.sM-s) ? b : a).id;
/** The devices of the lesson */
export const SHOWN = { psMain: 'ps.main.074', psRf: 'ps.rf.076', psTank: 'ps.tank.077', spsBend: nearest('sps.bend', 104*SPS.L/216+6.57), spsQuad: 'sps.quad.105', spsRf: nearest('sps.rf', 2864.9) };
