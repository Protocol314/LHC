// Resolution control and render loop
import * as THREE from 'three';
import { $, min, max } from './util.js';
import { PLANES } from './material.js';
import { renderer, scene, camera, controls, head } from './scene.js';
import { site } from './site.js';
import { SYS } from './systems.js';
import { rtS, rtA, fsCam, fsScene, fsTri, aoMat, outMat } from './postfx.js';
import { state, wake, onDraw } from './state.js';
import { updateLabels } from './labels.js';
import { FOV, calm, cover } from './camera.js';
import { createQuality, createRest } from './quality.js';
import { stepWalk } from './walk.js';

const LEVELS = [1,.8,.65,.5,.4], quality = createQuality({ levels: LEVELS.length, down: 45 }), rest = createRest(); let scale = 1;
function setScale(k) { if (k === scale) return; scale = k; sizeRT(); }
function sizeRT() { const q = renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.round(q.x*scale), h = Math.round(q.y*scale);
  rtS.setSize(w, h); rtA.setSize(w, h); aoMat.uniforms.res.value.set(w, h); outMat.uniforms.res.value.set(w, h); }
export function resize() {
  const W = innerWidth, H = innerHeight, dpr = min(devicePixelRatio || 1, 2), pr = $('oHi').checked ? max(dpr, 1.5)*1.25 : min(dpr, 1.5);
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); quality.reset(); scale = 1; sizeRT();
  camera.aspect = W/H; cover(); camera.updateProjectionMatrix(); wake();
}
addEventListener('resize', resize);
$('oHi').onchange = resize;
const dir = new THREE.Vector3(), vPl = new THREE.Plane(); let last = performance.now();
export function draw() {
  const dT = camera.position.distanceTo(controls.target); camera.near = min(.25, max(.002, dT*.012)); camera.far = 260; camera.updateProjectionMatrix();
  camera.getWorldDirection(dir); head.position.copy(camera.position); head.target.position.copy(camera.position).add(dir); head.target.updateMatrixWorld();
  site.frame?.(camera, state.walk); for (const f of onDraw) f();
  renderer.info.reset();
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  aoMat.uniforms.PI_.value.copy(camera.projectionMatrixInverse); aoMat.uniforms.PM.value.copy(camera.projectionMatrix);
  PLANES.forEach((k, i) => { const q = vPl.copy(k).applyMatrix4(camera.matrixWorldInverse); aoMat.uniforms.pl.value[i].set(q.normal.x, q.normal.y, q.normal.z, q.constant); });
  fsTri.material = aoMat; renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam);
  fsTri.material = outMat; renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
}
/* Start compiling the shaders of these meshes, which all have the same section planes. Resolves when they are ready */
function compile(meshes) {
  const { clippingPlanes, clipIntersection } = meshes[0].material, group = new THREE.Group(); group.children = meshes;
  const box = new THREE.Mesh(new THREE.PlaneGeometry(.001, .001), new THREE.MeshBasicMaterial({ clippingPlanes, clipIntersection })); box.frustumCulled = false;
  renderer.setRenderTarget(rtS); renderer.render(box, camera); // the renderer compiles for the section planes of the last object drawn
  const job = renderer.compileAsync(group, camera, scene); renderer.setRenderTarget(null); box.geometry.dispose(); box.material.dispose(); return job;
}
const meshes = cut => { const l = []; scene.traverse(o => { if (o.isMesh && !!o.material.clippingPlanes === cut) l.push(o); }); return l; };
/** Compile all shaders at the same time before the first frame, which would otherwise compile them one after the other */
export const prepare = () => Promise.all([meshes(false), meshes(true)].filter(l => l.length).map(compile));
/** Then compile the versions without a section cut in small steps, so that the first switch to an uncut view does not stall */
export async function prepareUncut() {
  const all = [...new Map(meshes(true).map(o => [o.material, o])).values()];
  for (let i = 0; i < all.length; i += 4) {
    await new Promise(r => setTimeout(r, 60)); const part = all.slice(i, i+4).filter(o => o.material.clippingPlanes); if (!part.length) continue;
    const keep = part.map(o => [o.material, o.material.clippingPlanes, o.material.side]);
    for (const [m] of keep) { m.clippingPlanes = null; m.side = m.userData.baseSide; m.needsUpdate = true; }
    const job = compile(part); for (const [m, planes, side] of keep) { m.clippingPlanes = planes; m.side = side; m.needsUpdate = true; } await job;
  }
}
export function loop(now) {
  requestAnimationFrame(loop); const ms = now-last, dt = min(.12, ms/1000); last = now;
  const fly = state.fly;
  if (fly) { fly.t = min(1, fly.t+dt/1.1); const k = fly.t < .5 ? 4*fly.t**3 : 1-(-2*fly.t+2)**3/2;
    controls.target.lerpVectors(fly.t0, fly.t1, k); // exponential distance keeps the speed even across large scale changes
    const a = fly.p0.clone().sub(fly.t0), b = fly.p1.clone().sub(fly.t1), la = a.length(), lb = b.length(), d = a.normalize().lerp(b.normalize(), k).normalize();
    camera.position.copy(controls.target).addScaledVector(d, la*Math.pow(lb/la, k)); wake(); if (fly.t >= 1) state.fly = null; }
  if (state.walk) stepWalk(dt);
  else {
    if (camera.fov !== FOV) { const d = FOV-camera.fov; camera.fov = calm.matches || Math.abs(d) < .05 ? FOV : camera.fov+d*min(1, dt*5); wake(); } // back from eye-level mode
    controls.update();
  }
  for (const s of Object.values(SYS)) if (s.pulse.value > 0) { s.pulse.value = max(0, s.pulse.value-dt*.9); wake(); }
  // the resolution follows the speed of the computer, and 150 ms after the last picture it is drawn once more at full resolution
  if (state.dirty > 0) { state.dirty--; rest.moved(now); setScale(LEVELS[quality.frame(ms)]); draw(); updateLabels(); }
  else if (rest.still(now)) { quality.pause(); if (scale !== 1 && !renderer.getContext().isContextLost()) { setScale(1); draw(); } }
}
export const resolution = () => ({ level: quality.level, scale });
