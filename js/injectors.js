// The machines that prepare the protons, at their true places: Linac4, Booster, PS, SPS and the lines between them.
import * as THREE from 'three';
import { scene } from './view.js';
import { ring } from './ring.js';
import { strip, line } from './lines.js';
import { PATHS } from './physics/paths.js';

export { curve, PATHS } from './physics/paths.js';
const { sin, cos, hypot } = Math;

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
