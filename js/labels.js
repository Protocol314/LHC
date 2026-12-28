// Labels, leader lines and dimension lines
import * as THREE from 'three';
import { $, PI, D2R, OCT, sin, cos, abs, min, max, FLOOR, el } from './util.js';
import { S } from './solid.js';
import { scene, camera } from './scene.js';
import { SYS } from './systems.js';
import { cut, state, wake, isRemoved } from './state.js';
import { select } from './ui.js';

/* Labels and dimension lines. [system, radius, z, size (m), fixed azimuth] */
const LABELS = [
  ['pixel',.1225,.18,.35],['sct',.45,.45,.9],['trt',.82,.5,1.6],['sol',1.25,1.7,3.6],['emb',1.72,2.3,4.6],['tileb',3.0,1.4,7.5],['tilee',3.2,4.9,7.5],
  ['emec',1.3,3.95,3.6],['hec',1.5,5.3,4.2],['fcal',.3,5.4,1.6],['bt',10.05,5.5,20,112.5],['ect',3.0,12.2,11],['mdtb',9.5,8.0,14],['rpc',6.8,3.2,9],
  ['nsw',3.4,7.6,8],['tgc',9.6,13.44,17],['mdte',7.5,21.424,20],['shield',1.42,16.5,6],['beam',.026,1.1,.25],['support',12.6,3,8,-67],
];
const labUI = [], dimUI = [], svgNS = 'http://www.w3.org/2000/svg', svg = $('overlay');
const svgEl = (t, a = {}) => { const e = document.createElementNS(svgNS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
const dimG = new THREE.Group(); dimG.visible = false; scene.add(dimG);
const DIMS = [ // [end A, end B, text]
  [[12.9,FLOOR+.05,-23],[12.9,FLOOR+.05,23],'Length 46 m'], [[0,-12.5,23.6],[0,12.5,23.6],'Diameter 25 m'], [[-11.4,11.4,-12.65],[-11.4,11.4,12.65],'Barrel toroid 25.3 m'],
];
export function buildOverlay() {
  for (const L of LABELS) { const d = el('button', { type: 'button', className: 'lab', textContent: SYS[L[0]].name, tabIndex: -1 }); d.onclick = () => select(L[0]); $('labels').append(d);
    labUI.push({ L, d, ln: svgEl('line'), c: svgEl('circle', { r: 3 }), w: 0 }); }
  const mat = new THREE.MeshBasicMaterial({ color: 0xe0924a });
  for (const [a, b, t] of DIMS) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), u = B.clone().sub(A).normalize(), g = S().rod(a,b,.035,8);
    for (const [P, s] of [[A,1],[B,-1]]) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1), u.clone().multiplyScalar(s)); g.add(S().revolve([[0,0],[.16,.6],[0,.6]],12), new THREE.Matrix4().compose(P, q, new THREE.Vector3(1,1,1))).add(S().ring(0.001,.5,-.02,.02,24), new THREE.Matrix4().compose(P, q, new THREE.Vector3(1,1,1))); }
    dimG.add(new THREE.Mesh(g.geo(), mat)); const d = el('div', { className: 'lab dim', textContent: t }); $('labels').append(d); dimUI.push({ d, p: A.add(B).multiplyScalar(.5) }); }
}
const V = new THREE.Vector3();
const OUTER = { mdtb: [10.85,PI/8,3], rpc: [9.87,OCT,-1.2], tgc: [11.2,1.25,15.3], mdte: [7.5,1.2,22.1], shield: [1.46,1.2,20] };
const Z_EXT = { pixel: [-.4,.4], sct: [-.75,.75], trt: [-.71,.71], sol: [-2.65,2.65], emb: [-3.2,3.2], tileb: [-2.9,2.9], mdtb: [-12.4,12.4], tilee: [3.53,6.13], emec: [3.66,4.29], hec: [4.3,6.106], fcal: [4.7,6.4], ect: [7.95,12.85] };
const PHI_Z = { mdtb: OCT, tileb: .5, tilee: .5 };
function anchor([id, r, z, , phi], out) {
  const cx = camera.position.x, cy = camera.position.y, s = SYS[id]; let sz = camera.position.z >= 0 ? 1 : -1;
  if (phi !== undefined) out.set(r*cos(phi*D2R), r*sin(phi*D2R), z*sz);
  else if (cut.mode === 'wedge' && s.clip) { const a = cut.a*D2R, b = a+cut.w*D2R, fa = -sin(a)*cx+cos(a)*cy, fb = sin(b)*cx-cos(b)*cy, t = fa > fb ? a : b; if (z*sz < cut.z0) return false; out.set(r*cos(t), r*sin(t), z*sz); }
  else if (cut.mode === 'x' && s.clip) { if (abs(cut.x) > r) return false; out.set(cut.x, Math.sqrt(r*r-cut.x*cut.x), z*sz); }
  else if (id === 'beam') out.set(0, r, z*sz);
  else if (cut.mode === 'z' && Z_EXT[id] && cut.z*1 > Z_EXT[id][0] && cut.z < Z_EXT[id][1]) out.set(r*cos(PHI_Z[id] ?? 1.1), r*sin(PHI_Z[id] ?? 1.1), cut.z);
  else if (cut.mode === 'none' && OUTER[id]) { const [q, f, h] = OUTER[id]; out.set(q*cos(f), q*sin(f), h*sz); }
  else return false;
  return phi === undefined || !isRemoved(out);
}
export function updateLabels() {
  const W = innerWidth, H = innerHeight, wide = W > 1000, side = wide && !state.bare ? 316 : 12, x0 = side, x1 = W-side, show = $('oLab').checked && !(W <= 700), dock = state.bare ? H-24 : $('dock').offsetTop, L = [], R = [];
  for (const u of labUI) { const s = SYS[u.L[0]]; u.ok = false;
    if (show && s.on && s.opacity > .1 && anchor(u.L, V)) { const k = u.L[3]/camera.position.distanceTo(V); V.project(camera);
      if (k > .075 && k < 2.4 && V.z < 1) { u.x = (V.x+1)*W/2; u.y = (1-V.y)*H/2; if (u.x > x0+20 && u.x < x1-20 && u.y > 16 && u.y < dock) { u.ok = true; L.push(u); } } } }
  L.sort((a, b) => a.x-b.x); const mid = L.length > 4 ? L[Math.ceil(L.length/2)]?.x : W/2; R.push(...L.filter(u => u.x >= mid)); L.splice(0, L.length, ...L.filter(u => u.x < mid));
  const lay = (A, right) => { A.sort((a, b) => a.y-b.y); const g = 30, top = wide || state.bare ? 24 : 64, bot = dock-34; A.forEach((u, i) => { u.ty = max(top, min(bot, u.y-20)); if (i) u.ty = max(u.ty, A[i-1].ty+g); });
    for (let i = A.length-1, lim = bot; i >= 0; i--) { A[i].ty = min(A[i].ty, lim); lim = A[i].ty-g; }
    for (const u of A) { u.d.style.display = 'block'; u.w ||= u.d.offsetWidth; u.tx = right ? x1-u.w : x0; } };
  lay(L, false); lay(R, true);
  for (const u of labUI) { const v = u.ok ? '' : 'none'; if (!u.ok) u.d.style.display = 'none'; u.ln.style.display = u.c.style.display = v; if (!u.ok) continue;
    u.d.style.transform = `translate(${Math.round(u.tx)}px,${Math.round(u.ty)}px)`; const ex = u.tx === x0 ? u.tx+u.w : u.tx;
    u.ln.setAttribute('x1', ex); u.ln.setAttribute('y1', u.ty+12); u.ln.setAttribute('x2', u.x); u.ln.setAttribute('y2', u.y); u.c.setAttribute('cx', u.x); u.c.setAttribute('cy', u.y); }
  for (const u of dimUI) { let on = dimG.visible; if (on) { V.copy(u.p).project(camera); on = V.z < 1 && abs(V.x) < 1 && abs(V.y) < 1; } u.d.style.display = on ? 'block' : 'none'; if (on) u.d.style.transform = `translate(${(V.x+1)*W/2}px,${(1-V.y)*H/2}px) translate(-50%,-50%)`; }
}
$('oLab').onchange = () => wake();
$('oDim').onchange = e => { dimG.visible = e.target.checked; wake(); };
