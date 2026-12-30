// Renderer, camera, lights and camera flights across very different scales
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { $, abs, min, max, D2R } from '../shared/js/util.js';
import { createQuality, createRest } from '../shared/js/quality.js';
import { rtS, rtA, fsCam, fsScene, fsTri, aoMat, outMat } from '../shared/js/postfx.js';

export const canvas = $('c');
export let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { window.bootFail('webgl'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
export const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0d1014);
const SKY = scene.background.clone(), SKY_CLOSE = new THREE.Color(0x1e2126); // the second one ends up the same after the tone mapping of close-ups
export const FOV = 32;                                 // vertical field of view (degrees), wider inside the tunnel
export const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90000);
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
/** Size of the 3D view in the middle of the panels, and how much of it a card covers at the right and at the bottom (px). top: height of the line at the top, which counts while a panel is open */
export const view = { w: 1, h: 1, right: 0, bottom: 0, top: 0 };
/* What the camera looks at stands in the middle of the free part */
const centre = () => view.right || view.bottom ? camera.setViewOffset(view.w, view.h, view.right/2, max(0, view.bottom-view.top)/2, view.w, view.h) : camera.clearViewOffset();
const covers = {};
/** who: 'card' or 'sheet'. The larger one counts */
export function cover(right, bottom, who = 'card', top = view.top) { if (top !== view.top) { view.top = top; centre(); wake(); } covers[who] = [right, bottom]; [right, bottom] = [0, 1].map(i => max(...Object.values(covers).map(c => c[i]))); if (right === view.right && bottom === view.bottom) return; view.right = right; view.bottom = bottom; $('view').style.setProperty('--right', `${right}px`); $('view').style.setProperty('--bottom', `${bottom}px`); centre(); wake(); }
/** On wide screens a card stands at the right edge of the view, on small ones at the bottom. The rest of the view stays free for the model */
export function dock(card) { const sheet = view.w < 640; card.classList.toggle('sheet', sheet); cover(sheet ? 0 : card.offsetWidth+8, sheet ? card.offsetHeight : 0); }
/* Distance factor that fits a detector into the view */
export const fit = () => max(1, 1.12*view.h/view.w);

export function setLens(fov) { if (abs(fov-camera.fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); unit.value = 2*Math.tan(fov*D2R/2)/view.h; wake(); } }
/* Resolution of the close-up picture. It follows the speed of the computer, and a picture that stands still is always drawn at full resolution */
const LEVELS = [1, .8, .62, .48], quality = createQuality({ levels: LEVELS.length }), rest = createRest(); let scale = 1, lastClose = false;
function sizeClose(to = scale) {
  scale = to; const pr = renderer.getPixelRatio(), k = min(1, 1.5/pr)*scale, w = Math.round(view.w*pr*k), h = Math.round(view.h*pr*k);
  rtS.setSize(w, h); rtA.setSize(w, h); aoMat.uniforms.res.value.set(w, h); outMat.uniforms.res.value.set(w, h);
}
export function resize() {
  view.w = max(1, $('view').clientWidth); view.h = max(1, $('view').clientHeight);
  renderer.setPixelRatio(min(devicePixelRatio || 1, 2)); renderer.setSize(view.w, view.h, false); quality.reset(); sizeClose(1);
  camera.aspect = view.w/view.h; centre(); camera.updateProjectionMatrix(); unit.value = 2*Math.tan(camera.fov*D2R/2)/view.h; wake();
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
/** Draw a frame. Close-ups get contact shadows (screen-space ambient occlusion). now: time (ms). ms: time since the picture before, which counts for the resolution */
export function draw(close, now, ms) {
  rest.moved(now); if (close) { const k = LEVELS[quality.frame(ms)]; if (k !== scale) sizeClose(k); } else quality.pause(); lastClose = close; paint(close);
}
/** Called while nothing moves. 150 ms after the last picture it is drawn once more at full resolution, if it was drawn with less */
export function settle(now) { if (!rest.still(now)) return; quality.pause(); if (lastClose && scale < 1 && !renderer.getContext().isContextLost()) { sizeClose(1); paint(true); } }
/** For tests: the step of the resolution and the scale of the last picture */
export const resolution = () => ({ level: quality.level, scale });
function paint(close) {
  const d = camera.position.distanceTo(controls.target); fill.position.copy(camera.position).sub(controls.target).normalize();
  camera.near = max(.05, min(150, d*.01)); camera.far = close ? 30000 : 90000; camera.updateProjectionMatrix();
  scene.background = close ? SKY_CLOSE : SKY;
  if (!close) { renderer.render(scene, camera); return; }
  renderer.setRenderTarget(rtS); renderer.render(scene, camera);
  aoMat.uniforms.PI_.value.copy(camera.projectionMatrixInverse); aoMat.uniforms.PM.value.copy(camera.projectionMatrix);
  fsTri.material = aoMat; renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam);
  fsTri.material = outMat; renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
}
