// Section cut, visibility and opacity state
import * as THREE from 'three';
import { D2R, sin, cos, max } from './util.js';
import { PLANES } from './material.js';
import { renderer } from './scene.js';
import { SYS } from './systems.js';
import { site } from './site.js';

export const cut = {}; // filled from site.cut at start-up
export const state = { dirty: 6, selected: null, fly: null, walk: false, bare: false }; // frames left to draw, selected system, running camera move, eye-level mode, panels hidden
export const wake = (n = 3) => { state.dirty = max(state.dirty, n); };

export function updateCut() {
  const [p, q, r] = PLANES, a = cut.a*D2R, b = a+cut.w*D2R;
  if (cut.mode === 'wedge') { p.normal.set(sin(a),-cos(a),0); p.constant = 0; q.normal.set(-sin(b),cos(b),0); q.constant = 0; r.normal.set(0,0,-1); r.constant = cut.z0 <= site.bounds.z[0] ? -1e3 : cut.z0; }
  else if (cut.mode === 'x') for (const k of PLANES) { k.normal.set(-1,0,0); k.constant = cut.x; }
  else if (cut.mode === 'z') for (const k of PLANES) { k.normal.set(0,0,-1); k.constant = cut.z; }
  renderer.shadowMap.needsUpdate = true; wake();
}
export function applySys(s) {
  const cutting = cut.mode !== 'none' && s.clip, ghost = s.opacity < .995;
  s.g.visible = s.on && s.opacity > .01;
  for (const m of s.mats) {
    const clipOn = cutting && !(state.walk && m.userData.walkway); // walkways stay whole so there is something to stand on
    const side = clipOn ? THREE.DoubleSide : m.userData.baseSide, cp = clipOn ? PLANES : null;
    if (m.side !== side || m.transparent !== ghost || m.clippingPlanes !== cp) m.needsUpdate = true;
    m.side = side; m.clippingPlanes = cp; m.transparent = ghost; m.depthWrite = !ghost; m.opacity = s.opacity;
  }
  s.g.traverse(o => { if (o.isMesh) { o.castShadow = o.userData.cast && !ghost; o.renderOrder = ghost ? 1 : 0; } });
  renderer.shadowMap.needsUpdate = true; wake();
}
export const applyAll = () => Object.values(SYS).forEach(applySys);
export const isRemoved = p => cut.mode !== 'none' && PLANES.every(k => k.distanceToPoint(p) < 0);

/** Called before each picture is drawn */
export const onDraw = [];
/** What is shown on top of the model: 'none', 'demo' (a lesson) or 'event' (recorded data). Only one at a time. The one that leaves is told why: 'close', 'switch', 'walk' or 'reset' */
let overlay = { name: 'none' };
export const overlayMode = () => overlay.name;
export function setMode(name, end, why = name === 'none' ? 'close' : 'switch') { const old = overlay; if (old.name === name) return; overlay = { name, end }; old.end?.(why); wake(); }
