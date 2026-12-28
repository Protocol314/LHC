// Pointer input
import * as THREE from 'three';
import { hypot } from './util.js';
import { canvas, camera, controls } from './scene.js';
import { SYS } from './systems.js';
import { state, wake, isRemoved } from './state.js';
import { select } from './ui.js';
import { flyPose } from './camera.js';
import { walkToHit, looking, lookAround } from './walk.js';

/* Click selection skips anything the section cut has removed */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
function pick(e) {
  if (looking()) ndc.set(0, 0); else ndc.set(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2); // a captured pointer aims with the centre dot
  ray.setFromCamera(ndc, camera);
  const objs = Object.values(SYS).filter(s => s.g.visible && s.opacity > .25).map(s => s.g);
  return ray.intersectObjects(objs, true).find(h => h.object.visible && !(h.object.material.clippingPlanes && isRemoved(h.point)));
}
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; state.fly = null; });
canvas.addEventListener('pointerup', e => {
  if (state.walk && e.button === 0 && !looking() && lookAround()) { down = null; return; }
  if (down && e.button === 0 && hypot(e.clientX-down[0], e.clientY-down[1]) < 4) { const h = pick(e); if (state.walk && h && walkToHit(h)) { down = null; return; } select(h && h.object.userData.sys.id !== 'cavern' ? h.object.userData.sys.id : null); } down = null;
});
canvas.addEventListener('dblclick', e => { if (state.walk) return; const h = pick(e); if (!h) return; const p = h.point, c = camera.position; const d = c.clone().sub(p).multiplyScalar(.55).add(p); flyPose(d, p.clone()); });
canvas.addEventListener('wheel', () => { state.fly = null; }, { passive: true });
controls.addEventListener('change', () => wake());
