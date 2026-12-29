// Paths and signals drawn over the model. They follow the section cut and the parts that are switched on, and a click passes through them
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { scene, camera } from '../scene.js';
import { PLANES } from '../material.js';
import { SYS } from '../systems.js';
import { cut, wake, isRemoved } from '../state.js';
import { lengths } from './model.js';

export const COLOUR = '#ffd84d', DARK = '#16181a', KIND = { track: 'dot', emDeposit: 'burst', muonStation: 'square' };
/* The three signs, as an SVG path in a box from -1 to 1. The panel uses them, too */
export const SIGN = { dot: 'M.55 0A.55.55 0 1 1-.55 0A.55.55 0 1 1 .55 0Z', burst: Array.from({ length: 16 }, (_, i) => { const r = i%2 ? .42 : .95, a = i*Math.PI/8; return `${i ? 'L' : 'M'}${(r*Math.cos(a)).toFixed(3)} ${(r*Math.sin(a)).toFixed(3)}`; }).join('')+'Z', square: 'M-.6-.6H.6V.6H-.6Z' };
/* All of them lie over the picture. The alpha of the picture marks the filled section faces and must stay as it is */
const over = { depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const signs = {}; // two materials for each sign: the signal of this step, and the others
function sign(kind, on) {
  return signs[kind+on] ??= (() => { const c = document.createElement('canvas'), g = c.getContext('2d'), n = c.width = c.height = 64; g.translate(n/2, n/2); g.scale(n/2.4, n/2.4); const p = new Path2D(SIGN[KIND[kind]]);
    g.lineJoin = 'round'; if (on) { g.lineWidth = .75; g.strokeStyle = '#ffffff'; g.stroke(p); } g.lineWidth = .4; g.strokeStyle = DARK; g.stroke(p); g.fillStyle = on ? '#ff8a1f' : COLOUR; g.fill(p);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map, sizeAttenuation: false, ...over }); })();
}
const none = () => {}, made = new Map(); let now = null;

/** dashed: drawn as a broken line, for a particle without charge */
function make(path, signals, dashed) {
  const g = new THREE.Group(), L = lengths(path), lines = [], marks = []; g.name = 'lesson';
  const geo = new LineGeometry().setPositions(path.flat()), all = L.at(-1);
  for (const [color, linewidth] of [[DARK, 6], [COLOUR, 3]]) {
    const m = new LineMaterial({ color, linewidth, dashed, dashSize: all/36, gapSize: all/60, clipIntersection: true, ...over }), line = new Line2(geo, m); if (dashed) line.computeLineDistances(); line.renderOrder = 20+lines.length; line.raycast = none; lines.push(line); g.add(line);
  }
  signals.forEach((s, step) => { for (const i of s.layers ?? [s.pointIndex]) { const m = new THREE.Sprite(sign(s.kind, false)); m.position.set(...path[i]); m.raycast = none; m.userData = { step, kind: s.kind, partId: s.partId, main: i === s.pointIndex, at: L[i] }; marks.push(m); g.add(m); } });
  return { g, geo, lines, marks, L, path, step: 0, far: all };
}
/** Show one path. A path shown before is used again. At most one is in the scene */
export function show(id, path, signals, dashed) { hide(); if (!made.has(id)) made.set(id, make(path, signals, dashed)); now = made.get(id); reveal(1); scene.add(now.g); wake(); }
export function hide() { if (!now) return; scene.remove(now.g); now = null; wake(); }
/** Forget a path and free its buffers. The signs are shared and stay */
export function drop(id) { const p = made.get(id); if (!p) return; if (p === now) hide(); p.geo.dispose(); for (const l of p.lines) l.material.dispose(); made.delete(id); }
export function setStep(i) { if (now) { now.step = i; wake(); } }
/** Draw only the first part of the path, 0 to 1. Returns the step it has reached, or -1 */
export function reveal(k) {
  if (!now) return -1; now.far = k*now.L.at(-1); now.geo.instanceCount = k >= 1 ? now.path.length-1 : Math.max(0, now.L.findIndex(l => l > now.far)); let step = -1; for (const m of now.marks) if (m.userData.main && m.userData.at <= now.far+1e-6) step = m.userData.step; wake(); return step;
}
export const isOn = s => s.on && s.opacity > .01;
/** True when the part is switched on and the section cut has not taken the signal away */
const seen = m => { const s = SYS[m.userData.partId]; return isOn(s) && !(s.clip && isRemoved(m.position)); };
export const stepSeen = () => !!now?.marks.some(m => m.userData.step === now.step && m.userData.main && seen(m));
/** Before each picture: signs keep their size on the screen, and signs of hidden parts go away */
export function update() {
  if (!now) return; const planes = cut.mode === 'none' ? null : PLANES, px = 2*Math.tan(camera.fov*Math.PI/360)/innerHeight;
  for (const { material: m } of now.lines) if (m.clippingPlanes !== planes) { m.clippingPlanes = planes; m.needsUpdate = true; }
  for (const m of now.marks) { const { step, kind, main, at } = m.userData, on = step === now.step; m.visible = at <= now.far+1e-6 && seen(m); m.material = sign(kind, on); m.renderOrder = on ? 24+main : 22; m.scale.setScalar(px*(kind === 'track' ? main && on ? 26 : 15 : on ? 38 : 26)); }
}
export const active = () => now;
