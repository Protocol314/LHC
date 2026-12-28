// Resolution control and render loop
import * as THREE from 'three';
import { $, min, max } from './util.js';
import { PLANES } from './material.js';
import { renderer, scene, camera, controls, head } from './scene.js';
import { SYS } from './systems.js';
import { rtS, rtA, fsCam, fsScene, fsTri, aoMat, outMat } from './postfx.js';
import { state, wake } from './state.js';
import { updateLabels } from './labels.js';
import { FOV, calm } from './camera.js';
import { stepWalk } from './walk.js';

let scale = 1, level = 0, ema = 0; const LEVELS = [1,.8,.65,.5,.4];
function setScale(k) { if (k === scale) return; scale = k; sizeRT(); }
function sizeRT() { const q = renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.round(q.x*scale), h = Math.round(q.y*scale);
  rtS.setSize(w, h); rtA.setSize(w, h); aoMat.uniforms.res.value.set(w, h); outMat.uniforms.res.value.set(w, h); }
export function resize() {
  const W = innerWidth, H = innerHeight, dpr = min(devicePixelRatio || 1, 2), pr = $('oHi').checked ? max(dpr, 1.5)*1.25 : min(dpr, 1.5);
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); level = 0; sizeRT();
  camera.aspect = W/H; camera.updateProjectionMatrix(); wake();
}
addEventListener('resize', resize);
$('oHi').onchange = resize;
const dir = new THREE.Vector3(), vPl = new THREE.Plane(); let active = false, rest = 0, last = performance.now();
export function draw() {
  const dT = camera.position.distanceTo(controls.target); camera.near = min(.25, max(.002, dT*.012)); camera.far = 260; camera.updateProjectionMatrix();
  camera.getWorldDirection(dir); head.position.copy(camera.position); head.target.position.copy(camera.position).add(dir); head.target.updateMatrixWorld();
  for (const [sx, A] of SYS.support.gal) { const v = state.walk || camera.position.x*sx < 12.8; A.forEach(m => m.visible = v); }
  for (const [d, m] of SYS.cavern.plug) m.visible = state.walk || camera.position.z*d < 23;
  renderer.info.reset();
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  aoMat.uniforms.PI_.value.copy(camera.projectionMatrixInverse); aoMat.uniforms.PM.value.copy(camera.projectionMatrix);
  PLANES.forEach((k, i) => { const q = vPl.copy(k).applyMatrix4(camera.matrixWorldInverse); aoMat.uniforms.pl.value[i].set(q.normal.x, q.normal.y, q.normal.z, q.constant); });
  fsTri.material = aoMat; renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam);
  fsTri.material = outMat; renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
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
  // lower the resolution to hold the frame rate while moving, then redraw once at full resolution
  if (state.dirty > 0) { state.dirty--; if (active && ms < 250) { ema = ema ? ema*.8+ms*.2 : ms; if (ema > 45 && level < LEVELS.length-1) { level++; ema = 0; } }
    active = true; rest = now; setScale(LEVELS[level]); draw(); updateLabels(); }
  else if (active && now-rest > 140) { active = false; ema = 0; if (scale !== 1) { setScale(1); draw(); } }
}
