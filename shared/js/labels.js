// Labels, leader lines and dimension lines
import * as THREE from 'three';
import { $, D2R, sin, cos, abs, min, max, el } from './util.js';
import { site } from './site.js';
import { S } from './solid.js';
import { scene, camera } from './scene.js';
import { SYS } from './systems.js';
import { cut, state, wake, isRemoved, overlayMode } from './state.js';
import { select } from './ui.js';
import { say, onLocaleChange } from './i18n.js';
import { panelTop } from './ui.js';

const labUI = [], dimUI = [], svgNS = 'http://www.w3.org/2000/svg', svg = $('overlay');
const svgEl = (t, a = {}) => { const e = document.createElementNS(svgNS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
const dimG = new THREE.Group(); dimG.visible = false; scene.add(dimG);
export function buildOverlay() {
  for (const L of site.labels) { const d = say(el('button', { type: 'button', className: 'lab', tabIndex: -1 }), `part.${L[0]}.name`); d.onclick = () => select(L[0]); $('labels').append(d);
    labUI.push({ L, d, ln: svgEl('line'), c: svgEl('circle', { r: 3 }), w: 0 }); }
  const mat = new THREE.MeshBasicMaterial({ color: 0xe0924a });
  for (const [a, b, t] of site.dims) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), u = B.clone().sub(A).normalize(), g = S().rod(a,b,.035,8);
    for (const [P, s] of [[A,1],[B,-1]]) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1), u.clone().multiplyScalar(s)); g.add(S().revolve([[0,0],[.16,.6],[0,.6]],12), new THREE.Matrix4().compose(P, q, new THREE.Vector3(1,1,1))).add(S().ring(0.001,.5,-.02,.02,24), new THREE.Matrix4().compose(P, q, new THREE.Vector3(1,1,1))); }
    dimG.add(new THREE.Mesh(g.geo(), mat)); const d = say(el('div', { className: 'lab dim' }), `dim.${t}`); $('labels').append(d); dimUI.push({ d, p: A.add(B).multiplyScalar(.5) }); }
}
const V = new THREE.Vector3();
function anchor([id, r, z, , phi, modes], out) {
  if (modes && !modes.includes(cut.mode)) return false; // parts deep inside, whose label only makes sense in some cuts
  const cx = camera.position.x, cy = camera.position.y, s = SYS[id], { outer: OUTER, extent: Z_EXT, phiZ: PHI_Z } = site; const sz = site.oneSided || camera.position.z >= 0 ? 1 : -1;
  if (phi !== undefined) out.set(r*cos(phi*D2R), r*sin(phi*D2R), z*sz);
  else if (cut.mode === 'wedge' && s.clip) { const a = cut.a*D2R, b = a+cut.w*D2R, fa = -sin(a)*cx+cos(a)*cy, fb = sin(b)*cx-cos(b)*cy, t = fa > fb ? a : b; if (z*sz < cut.z0) return false; out.set(r*cos(t), r*sin(t), z*sz); }
  else if (cut.mode === 'x' && s.clip) { if (abs(cut.x) > r) return false; out.set(cut.x, Math.sqrt(r*r-cut.x*cut.x), z*sz); }
  else if (id === 'beam') out.set(0, r, z*sz);
  else if (cut.mode === 'z' && Z_EXT[id] && cut.z*1 > Z_EXT[id][0] && cut.z < Z_EXT[id][1]) out.set(r*cos(PHI_Z[id] ?? 1.1), r*sin(PHI_Z[id] ?? 1.1), cut.z);
  else if (cut.mode === 'none' && OUTER[id]) { const [q, f, h] = OUTER[id]; out.set(q*cos(f), q*sin(f), h*sz); }
  else return false;
  return phi === undefined || !isRemoved(out);
}
/* Name of the selected part on a phone. If it has no label in this view, the reason stands behind the name */
const brief = $('brief'); let named = '';
function name(on, labelled) {
  const s = on && SYS[state.selected], why = !s || labelled ? '' : site.labels.some(l => l[0] === s.id) ? 'part.covered' : 'part.unnamed', now = s ? s.id+why : ''; if (now === named) return; named = now; brief.classList.toggle('on', !!s); if (!s) return;
  say(brief.firstElementChild, `part.${s.id}.name`); brief.lastElementChild.hidden = !why; if (why) say(brief.lastElementChild, why);
}
export function updateLabels() {
  const W = innerWidth, H = innerHeight, wide = W > 1000, side = wide && !state.bare ? 316 : 12, x0 = side, x1 = W-side, show = $('oLab').checked, phone = W <= 700, dock = state.bare ? H-24 : min($('dock').offsetTop, panelTop()), L = [], R = []; // on a phone there is room for one label, that of the selected part
  for (const u of labUI) { const s = SYS[u.L[0]]; u.ok = false;
    if (show && (!phone || state.selected === u.L[0]) && s.on && s.opacity > .1 && anchor(u.L, V)) { const k = u.L[3]/camera.position.distanceTo(V); V.project(camera);
      if (k > .075 && k < 2.4 && V.z < 1) { u.x = (V.x+1)*W/2; u.y = (1-V.y)*H/2; if (u.x > x0+20 && u.x < x1-20 && u.y > 16 && u.y < dock) { u.ok = true; L.push(u); } } } }
  L.sort((a, b) => a.x-b.x); const mid = L.length > 4 ? L[Math.ceil(L.length/2)]?.x : W/2; R.push(...L.filter(u => u.x >= mid)); L.splice(0, L.length, ...L.filter(u => u.x < mid));
  const lay = (A, right) => { A.sort((a, b) => a.y-b.y); const g = 30, top = wide || state.bare ? 24 : phone ? 104 : 68, bot = dock-34; A.forEach((u, i) => { u.ty = max(top, min(bot, u.y-20)); if (i) u.ty = max(u.ty, A[i-1].ty+g); });
    for (let i = A.length-1, lim = bot; i >= 0; i--) { A[i].ty = min(A[i].ty, lim); lim = A[i].ty-g; }
    for (const u of A) { u.d.style.display = 'block'; u.w ||= u.d.offsetWidth; u.tx = right ? x1-u.w : x0; } };
  lay(L, false); lay(R, true);
  for (const u of labUI) { const v = u.ok ? '' : 'none'; if (!u.ok) u.d.style.display = 'none'; u.ln.style.display = u.c.style.display = v; if (!u.ok) continue;
    u.d.style.transform = `translate(${Math.round(u.tx)}px,${Math.round(u.ty)}px)`; const ex = u.tx === x0 ? u.tx+u.w : u.tx;
    u.ln.setAttribute('x1', ex); u.ln.setAttribute('y1', u.ty+12); u.ln.setAttribute('x2', u.x); u.ln.setAttribute('y2', u.y); u.c.setAttribute('cx', u.x); u.c.setAttribute('cy', u.y); }
  name(phone && show && overlayMode() === 'none', L.length+R.length > 0); // the card of a lesson names the part itself
  for (const u of dimUI) { let on = dimG.visible; if (on) { V.copy(u.p).project(camera); on = V.z < 1 && abs(V.x) < 1 && abs(V.y) < 1; } u.d.style.display = on ? 'block' : 'none'; if (on) u.d.style.transform = `translate(${(V.x+1)*W/2}px,${(1-V.y)*H/2}px) translate(-50%,-50%)`; }
}
onLocaleChange(() => { for (const u of labUI) u.w = 0; wake(); }); // the widths are measured again
$('oLab').onchange = () => wake();
export const showDims = on => { $('oDim').checked = dimG.visible = on; wake(); };
$('oDim').onchange = e => showDims(e.target.checked);
