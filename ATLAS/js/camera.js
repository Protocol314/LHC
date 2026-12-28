// Animated camera moves
import * as THREE from 'three';
import { camera, controls } from './scene.js';
import { state, wake } from './state.js';

export const fit = () => { const W = innerWidth, a = (W > 1000 && !state.bare ? W-600 : W)/innerHeight; return Math.max(1, 1.38/a); }; // distance that fits the model between the panels
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const FOV = camera.fov;
export function flyPose(p1, t1) { state.fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1, t1, t: calm.matches ? 1 : 0 }; wake(); }
export function flyTo([px,py,pz,tx,ty,tz]) {
  const k = fit(), t1 = new THREE.Vector3(tx,ty,tz), p1 = new THREE.Vector3(px,py,pz).sub(t1).multiplyScalar(k).add(t1);
  flyPose(p1, t1);
}
