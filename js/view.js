// Renderer, camera, lights and camera flights across very different scales
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { $, min, max, D2R } from '../shared/js/util.js';

export const canvas = $('c');
export let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { window.bootFail('WebGL 2 is not available in this browser. Turn on hardware acceleration and try again.'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
export const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1014);
export const camera = new THREE.PerspectiveCamera(32, 1, 1, 90000);
export const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: .09, zoomToCursor: true, screenSpacePanning: false, minDistance: 3, maxDistance: 45000, zoomSpeed: 2.6, maxPolarAngle: 1.5 });
scene.add(new THREE.HemisphereLight(0xe6edf3, 0x4d4842, 1.7));
// the second light follows the camera, so that whatever faces the viewer is never black
const sun = new THREE.DirectionalLight(0xfff0dc, 2.6), fill = new THREE.DirectionalLight(0xcfe0f2, 1); sun.position.set(.5, 1, .6); scene.add(sun, fill);

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const state = { dirty: 4, bare: false, playing: !calm.matches };
export const wake = (n = 3) => { state.dirty = max(state.dirty, n); };
export const unit = { value: 1 };                      // size of one screen pixel at distance 1
export const metresPerPixel = () => camera.position.distanceTo(controls.target)*unit.value;
/** Size of the 3D view in the middle of the panels (px) */
export const view = { w: 1, h: 1 };
/* Distance factor that fits a detector into the view */
export const fit = () => max(1, 1.12*view.h/view.w);
/** Distance factor that fits the ring and its labels. w, h: size of the ring in view heights at factor 1 */
export const fitRing = (w, h) => max(w*view.h/(view.w-min(250, view.w*.36)), h*view.h/(view.h-min(110, view.h*.42)));

export function resize() {
  view.w = max(1, $('view').clientWidth); view.h = max(1, $('view').clientHeight);
  renderer.setPixelRatio(min(devicePixelRatio || 1, 2)); renderer.setSize(view.w, view.h, false);
  camera.aspect = view.w/view.h; camera.updateProjectionMatrix(); unit.value = 2*Math.tan(camera.fov*D2R/2)/view.h; wake();
}
controls.addEventListener('change', () => wake());

/* Smooth zoom and pan: van Wijk and Nuij, 2003. Far-apart places are joined by zooming out and in again */
let fly = null;
export const flying = () => !!fly;
export function flyTo(p1, t1) {
  const t0 = controls.target.clone(), d0 = camera.position.clone().sub(t0), d1 = p1.clone().sub(t1), w0 = d0.length(), w1 = d1.length(), D = t0.distanceTo(t1), R = Math.SQRT2;
  let S, w, u;
  if (D < 1e-3*w0) { S = Math.abs(Math.log(w1/w0))/R; const g = w1 < w0 ? -1 : 1; w = s => w0*Math.exp(g*R*s); u = () => 1; }
  else {
    const b = (i, v, g) => (w1*w1-w0*w0+g*4*D*D)/(2*v*2*D), b0 = b(0, w0, 1), b1 = b(1, w1, -1), r0 = Math.log(Math.sqrt(b0*b0+1)-b0), r1 = Math.log(Math.sqrt(b1*b1+1)-b1), { cosh, sinh, tanh } = Math;
    S = (r1-r0)/R; w = s => w0*cosh(r0)/cosh(R*s+r0); u = s => w0*(cosh(r0)*tanh(R*s+r0)-sinh(r0))/(2*D);
  }
  d0.normalize(); d1.normalize(); fly = { t0, t1, d0, d1, w1, w, u, S, t: calm.matches ? 1 : 0, time: min(4, max(.8, S*.42)) }; wake();
}
export const stopFlight = () => { fly = null; };
export function stepFlight(dt) {
  if (!fly) return; fly.t = min(1, fly.t+dt/fly.time); const k = fly.t < .5 ? 2*fly.t*fly.t : 1-2*(1-fly.t)**2, end = fly.t >= 1, s = k*fly.S;
  controls.target.lerpVectors(fly.t0, fly.t1, end ? 1 : min(1, fly.u(s)));
  camera.position.copy(controls.target).addScaledVector(fly.d0.clone().lerp(fly.d1, k).normalize(), end ? fly.w1 : fly.w(s)); wake(); if (end) fly = null;
}
export function draw() {
  const d = camera.position.distanceTo(controls.target); fill.position.copy(camera.position).sub(controls.target).normalize(); camera.near = max(.05, min(150, d*.01)); camera.updateProjectionMatrix(); renderer.render(scene, camera);
}
