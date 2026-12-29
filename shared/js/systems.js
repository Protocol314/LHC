// Registry of detector subsystems and build steps
import * as THREE from 'three';
import { Solid } from './solid.js';
import { scene } from './scene.js';
import { t } from './i18n.js';

export const SYS = {};
/** The name, the text and the specifications of a part come from the locale files, part.<id> */
export function system(id, grp, sw, view) {
  const g = new THREE.Group(); g.name = id; scene.add(g);
  return SYS[id] = { id, grp, sw, view, get name() { return t(`part.${id}.name`); }, get text() { return t(`part.${id}.text`); }, get spec() { return t(`part.${id}.spec`); }, g, mats: [], pulse: { value: 0 }, on: true, opacity: 1, clip: true, shadow: true };
}
export function put(sys, solid, mat, mats, { cast = true, receive = true } = {}) {
  const geo = solid instanceof Solid ? solid.geo() : solid, list = mats || [new THREE.Matrix4()];
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((x, i) => m.setMatrixAt(i, x));
  m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  m.castShadow = m.userData.cast = cast; m.receiveShadow = receive; m.userData.sys = sys;
  sys.g.add(m); return m;
}
export const AL = 0xb9bdbf, CU = 0xb87348;

export const steps = [];
export const build = (id, fn) => steps.push([id, fn]);
