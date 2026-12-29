// The machines that prepare the protons, at their true places: Linac4, Booster, PS, SPS and the lines between them.
import * as THREE from 'three';
import { scene } from './view.js';
import { strip, line } from './lines.js';
import { PATHS } from './physics/paths.js';
import { course, junction } from './transfers/junctions.js';

export { curve, PATHS } from './physics/paths.js';
export { course };

/* ---------- lines ---------- */
export const injectors = new THREE.Group(); scene.add(injectors);
const WIDTH = { sps: 10, ps: 8, booster: 7, linac4: 7 };   // px. The lines between the machines are thin
const COURSE = Object.fromEntries(Object.keys(PATHS).map(id => [id, ['tt10', 'ti2', 'ti8'].includes(id) ? course(id) : PATHS[id]]));
for (const [id, path] of Object.entries(COURSE)) injectors.add(Object.assign(line(strip(path), { color: WIDTH[id] ? 0x74808b : 0x59616a, width: WIDTH[id] ?? 3, order: WIDTH[id] ? 1 : 0 }), { name: id }));
/** Brighten one line or machine on the map. The lines of js/areas.js are not touched */
export function markLine(id) { for (const l of injectors.children) if (l.name in COURSE) l.u.color.value.set(l.name === id ? 0xc3ccd4 : WIDTH[l.name] ? 0x74808b : 0x59616a); }

/** The end of an injection line, with path positions that continue those of the ring, so that the bunches run on without a jump */
export function injection(id, dir) {
  const path = COURSE[id], end = path.at(-1), join = junction(`${id}.end`).stationM;
  return strip(path.map(p => ({ ...p, s: join+dir*(p.s-end.s) })));
}
