// Animated camera moves
import * as THREE from 'three';
import { camera, controls } from './scene.js';
import { state, wake } from './state.js';

export const fit = () => { const W = innerWidth, a = (W > 1000 && !state.bare ? W-600 : W)/innerHeight; return Math.max(1, 1.38/a); }; // distance that fits the model between the panels
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const FOV = camera.fov;
export function flyPose(p1, t1) { state.fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1, t1, t: calm.matches ? 1 : 0 }; wake(); }
const pose = ([px,py,pz,tx,ty,tz]) => { const t = new THREE.Vector3(tx,ty,tz); return [new THREE.Vector3(px,py,pz).sub(t).multiplyScalar(fit()).add(t), t]; };
export const flyTo = view => flyPose(...pose(view));
/** Be there at once */
export function standAt(view) { const [p, t] = pose(view); state.fly = null; controls.target.copy(t); camera.position.copy(p); controls.update(); wake(); }
let covered = 0;
/** px at the bottom of the picture that a panel covers. What the camera looks at moves into the middle of the rest */
export function cover(px = covered) { covered = px; const W = innerWidth, H = innerHeight; if (px) camera.setViewOffset(W, H, 0, px/2, W, H); else if (camera.view?.enabled) camera.clearViewOffset(); wake(); }
