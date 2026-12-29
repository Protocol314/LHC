// Experiments that take beams from the machines before the LHC, and the lines that lead to them.
// Lines: CERN's public survey files. Halls: outlines from CERN's site maps. Their heights are estimates
import * as THREE from 'three';
import { S } from '../shared/js/solid.js';
import { scene } from './view.js';
import { height } from './survey.js';
import { strip, line } from './lines.js';
import { injectors, curve } from './injectors.js';
import { LEIR, ionLine } from './ions.js';
import { lineSet } from './works.js';
import { LINES, HALLS } from './area-data.js';

const PLAIN = { color: 0x4b545c, width: 2 };
for (const [id, nodes] of [...Object.entries(LINES), ['ions', ionLine]]) { const l = line(strip(curve(nodes)), { ...PLAIN, order: 0 }); l.name = `area.${id}`; injectors.add(l); }
/** Make one of these lines stand out, and give the others their plain look. Every line has a material of its own */
export function markArea(id) { for (const l of injectors.children) if (l.name.startsWith('area.')) { const on = l.name === `area.${id}`; l.u.color.value.set(on ? 0xe0924a : PLAIN.color); l.u.width.value = on ? 4 : PLAIN.width; } }
injectors.add(line(strip(Array.from({ length: 41 }, (_, i) => LEIR.at(Math.min(i/40*LEIR.L, LEIR.L-1e-6)))), { color: 0x74808b, width: 5, order: 1 }));

/** Middle of each hall, for labels and views */
export const HALL = {};
const glass = new THREE.MeshStandardMaterial({ color: 0x9aa5ab, roughness: .8, transparent: true, opacity: .32, depthWrite: false }), rim = new THREE.LineBasicMaterial({ color: 0xaab4ba, transparent: true, opacity: .8, toneMapped: false });
export const halls = new THREE.Group(); scene.add(halls); halls.visible = false;
const wires = [];
for (const [id, x, z, L, W, H, dir, floor] of HALLS) {
  const y = floor === null ? 27.5 : height(x, z, floor), m = new THREE.Matrix4().makeRotationY(Math.PI-dir*Math.PI/180).setPosition(x, y, z), g = S().add(S().box(-W/2, W/2, 0, H, -L/2, L/2), m).geo(); HALL[id] = new THREE.Vector3(x, y+H, z);
  const mesh = new THREE.Mesh(g, glass); mesh.renderOrder = 3; halls.add(mesh); wires.push(new THREE.EdgesGeometry(g).attributes.position.array);
}
halls.add(lineSet(wires, rim));
/** Ends of the lines without a hall of their own on the map */
export const ENDS = Object.fromEntries(['ntof', 'hiradmat', 'awake', 'gps'].map(k => [k, new THREE.Vector3(...LINES[k].at(-1))]));
