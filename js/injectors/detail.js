// Models of single magnets and cavities that are cut open in the middle. Each takes the place of the closed one while it is shown.
// In every model z runs along the beam and the cut is at z = 0. The half towards the viewer (z < 0) is a part of its own and is left out at first
import * as THREE from 'three';
import { PI, D2R, sin, cos, max, min } from '../../shared/js/util.js';
import { S, circle } from '../../shared/js/solid.js';
import { scene, wake } from '../view.js';
import { paint, Kit, putAt, instanced } from '../surface.js';
import { P, bolts, moved } from '../tunnel.js';
import { Q, chamfer } from '../straights.js';
import { all, K, leaveOut } from '../chain.js';
import { device, psSide } from './catalog.js';

const FIELD = paint(0x5aa7e8, 0, .5, .55), PUSH = paint(0xf0b13c, 0, .5, .55), BACK = paint(0x9a9a9a, 0, .6, .3), BUNCH = paint(0x7cc4ff, 0, .4, .9);
/* Arrow of a given thickness between two points */
function arrow(a, b, r = .012) { const d = b.map((v, i) => v-a[i]), l = Math.hypot(...d), n = d.map(v => v/l), h = min(.07, l*.45), neck = b.map((v, i) => v-n[i]*h), o = S().rod(a, neck, r, 12), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n)); return o.add(S().revolve([[0, 0], [r*2.6, 0], [0, h]], 16), new THREE.Matrix4().compose(new THREE.Vector3(...neck), q, new THREE.Vector3(1, 1, 1))); }
const post = (k, x, z, floor, top, color = P.grey, w = .075) => k.add(S().box(x-w*1.7, x+w*1.7, floor, floor+.02, z-w*1.7, z+w*1.7).box(x-w, x+w, floor, top, z-w, z+w), color);
const kits = () => ({ front: new Kit(), iron: new Kit(), coil: new Kit(), pipe: new Kit(), stand: new Kit(), arrows: new Kit() });
const LAYER = paint(0x7d8287, .35, .5);                // cut face of the iron

/* PS main magnet: ten iron blocks between two coils */
function psMain(d, F) {
  const o = kits(), section = open => { const [i, u] = open ? [.035, .1] : [.1, .035]; return [[-.87, -.625], [.25, -.625], [.25, -.31], [.235, -u], [-.2, -i], [-.27, -.13], [-.27, -.31], [-.565, -.31], [-.565, .31], [-.27, .31], [-.27, .13], [-.2, i], [.235, u], [.25, .31], [.25, .625], [-.87, .625]]; }, near = psSide(d.variant) > 0;
  // the model turns round with the magnet, so "towards the viewer" is at one end for types T and U and at the other for R and S
  for (let i = 0; i < 10; i++) { const z = -2.1+i*.4205, front = near ? i < 5 : i >= 5; o[front ? 'front' : 'iron'].add(S().extrude(section(i < 5), z, z+.402), i === (near ? 5 : 4) ? LAYER : K.lamina); }
  for (const e of [-1, 1]) for (const u of [-1, 1]) for (const [p, q] of [[.15, .222], [.236, .308]]) { const y0 = min(u*p, u*q), y1 = max(u*p, u*q), k = o[e < 0 === near ? 'front' : 'coil']; for (const x of [[-.552, -.28], [.26, .532]]) k.add(S().box(...x, y0, y1, min(0, e*2.03), max(0, e*2.03)), K.rust); k.add(S().extrude([[-.552, e*2.03], [-.552, e*2.13], [-.28, e*2.402], [.26, e*2.402], [.532, e*2.13], [.532, e*2.03]], y0, y1, 'y'), K.rust); }
  o.pipe.add(S().add(S().ring(.0305, .034, -3, 3, 40), new THREE.Matrix4().makeScale(2.1, 1, 1)), P.bright);
  for (const x of [-.8, .16]) o.stand.add(S().extrude([[-.64, -2.15], [-.64, 2.15], [-.78, 2.15], [-1.0, 1.1], [-1.0, -1.1], [-.78, -2.15]], x-.03, x+.03, 'x'), K.girder); o.stand.add(S().box(-.83, .19, -.665, -.625, -2.12, 2.12), K.girder);
  for (const z of [-1.55, 1.55]) { o.stand.add(S().box(-.86, .22, -.9, -.8, z-.12, z+.12), K.girder); for (const x of [-.7, .06]) post(o.stand, x, z, F, -1.02, P.yellow, .08); }
  return { parts: o, labels: [['Iron block', -.7, .625, 0], ['Coil', -.42, .27, 0], ['Beam pipe', 0, .034, -.9]], arrows: [['arrow.bend', [-.1, 0, -.25], [-.5, 0, -.25], PUSH]] };
}
/* SPS dipole: a frame around a flat gap. Type A is low and wide, type B taller and narrower */
function spsBend(d, F) {
  const o = kits(), L = 6.02, [w, h] = d.variant === 'A' ? [.076, .0195] : [.0645, .026], X = .235, slot = u => [[u*w, h], [u*w, h+.004], [u*(w+.012), .088], [u*X, .088], [u*X, -.088], [u*(w+.012), -.088], [u*w, -h-.004], [u*w, -h]], gap = [...slot(1), ...slot(-1).reverse()];
  o.iron.add(S().extrude(chamfer(.4, .224, .025), .012, L/2, 'z', [gap]), K.red).add(S().extrude(chamfer(.4, .224, .025), 0, .012, 'z', [gap]), LAYER); o.front.add(S().extrude(chamfer(.4, .224, .025), -L/2, 0, 'z', [gap]), K.red);
  // coils: bars of copper on both sides of the gap, joined at the ends in an arch over the pipe
  for (const u of [-1, 1]) for (const v of [-1, 1]) for (const i of [0, 1, 2]) { const x0 = w+.018+i*.046, y0 = v > 0 ? .006 : -.08; for (const e of [-1, 1]) o[e < 0 ? 'front' : 'coil'].add(S().box(min(u*x0, u*(x0+.04)), max(u*x0, u*(x0+.04)), y0, y0+.074, min(0, e*(L/2+.02)), max(0, e*(L/2+.02))), i%2 ? K.resin : Q.copper); }
  for (const e of [-1, 1]) for (const u of [0, PI]) { const a = e*(L/2+.02), b = e*(L/2+.14); o[e < 0 ? 'front' : 'coil'].add(S().add(S().ring(.09, .225, min(a, b), max(a, b), 20, u, u+PI), moved(0, u ? -.022 : .022, 0)), K.resin); }
  o.pipe.add(S().extrude([[-w+.002, -h+.001], [w-.002, -h+.001], [w-.002, h-.001], [-w+.002, h-.001]], -L/2-.3, L/2+.3, 'z', [[[-w+.005, -h+.003], [w-.005, -h+.003], [w-.005, h-.003], [-w+.005, h-.003]]]), P.bright);
  for (const z of [-2.05, 2.05]) { o.stand.add(S().box(-.36, .36, -.33, -.224, z-.1, z+.1), P.iron); for (const x of z < 0 ? [-.27, .27] : [0]) { post(o.stand, x, z, F, -.5); o.stand.add(S().rod([x, -.52, z], [x, -.33, z], .04, 14), P.steel); } }
  return { parts: o, labels: [['Iron', -.32, .224, 0], ['Coil', -.17, .06, 0], ['Beam pipe', 0, .02, -.9]], arrows: [['arrow.bend', [-.09, 0, -.25], [-.48, 0, -.25], PUSH], ['arrow.field', [.08, -.17, -.06], [.08, .19, -.06], FIELD]] };
}
/* SPS quadrupole: four poles with a round opening */
function spsQuad(d, F) {
  const o = kits(), L = 2.84, R = .044, pole = []; // outline of the space between the poles: hyperbolas near the beam, coil windows on the axes
  for (let q = 0; q < 4; q++) { const a = q*90*D2R, t = ([x, y]) => [x*cos(a)-y*sin(a), x*sin(a)+y*cos(a)]; for (const p of [[.09, -.0215], [.115, -.05], [.27, -.13], [.27, .13], [.115, .05], [.09, .0215], [.052, .0372], [.044, .044]]) pole.push(t(p)); }
  const body = chamfer(.4, .4, .085); o.iron.add(S().extrude(body, .012, L/2, 'z', [pole]), K.blue).add(S().extrude(body, 0, .012, 'z', [pole]), LAYER); o.front.add(S().extrude(body, -L/2, 0, 'z', [pole]), K.blue);
  for (let q = 0; q < 4; q++) for (const u of [-1, 1]) for (const e of [-1, 1]) { const m = new THREE.Matrix4().makeRotationZ(q*90*D2R); o[e < 0 ? 'front' : 'coil'].add(S().add(S().extrude([[.145, u*.012], [.262, u*.012], [.262, u*.118], [.145, u*.057]], min(0, e*(L/2+.02)), max(0, e*(L/2+.02))), m), u > 0 ? Q.copper : K.resin); }
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (45+90*i)*D2R, z0 = e*(L/2+.02), z1 = e*(L/2+.1); o[e < 0 ? 'front' : 'coil'].add(S().add(S().ring(.075, .15, min(z0, z1), max(z0, z1), 24), moved(.178*cos(a), .178*sin(a), 0)), K.resin); }
  o.pipe.add(S().ring(R-.006, R-.002, -L/2-.3, L/2+.3, 36), P.bright);
  for (const z of [-1, 1]) { o.stand.add(S().box(-.34, .34, -.5, -.4, z-.09, z+.09), P.iron); for (const x of [-.26, .26]) { post(o.stand, x, z, F, -.62); o.stand.add(S().rod([x, -.64, z], [x, -.5, z], .04, 14), P.steel); } }
  const side = ['arrow.focus', PUSH, u => [u*.36, u*.1]], other = ['arrow.defocus', FIELD, u => [u*.1, u*.36]], [x, y] = d.variant === 'F' ? [side, other] : [other, side], z = -.12;
  return { parts: o, labels: [['Iron pole', -.12, .12, 0], ['Coil', -.24, .06, 0], ['Beam pipe', 0, .04, -1]], arrows: [-1, 1].flatMap(u => { const [a, b] = x[2](u), [c, e] = y[2](u); return [[u < 0 ? x[0] : null, [a, 0, z], [b, 0, z], x[1]], [u > 0 ? y[0] : null, [0, c, z], [0, e, z], y[1]]]; }) };
}
/* SPS cavity: one section with eleven drift tubes on horizontal stems. A quarter of the tank on the near side is left out */
function spsRf(d, F) {
  const o = { shell: new Kit(), front: new Kit(), tubes: new Kit(), stand: new Kit(), arrows: new Kit() }, L = 4.114, cell = L/11, zs = Array.from({ length: 11 }, (_, i) => -L/2+(i+.5)*cell), wall = (k, a0, a1) => { k.add(S().ring(.375, .395, -L/2+.03, L/2-.03, 30, a0*D2R, a1*D2R), K.tank); for (let i = 0; i <= 11; i++) k.add(S().ring(.395, .418, max(-L/2+.03, -L/2+i*cell-.012), min(L/2-.03, -L/2+i*cell+.012), 30, a0*D2R, a1*D2R), P.steel); };
  wall(o.shell, -125, 78); wall(o.front, 78, 235); for (const e of [-1, 1]) { const z = e*(L/2-.018); o.shell.add(S().ring(.066, .44, z-.018, z+.018, 40, e < 0 ? -125*D2R : 0, e < 0 ? 78*D2R : 2*PI), P.steel); if (e < 0) o.front.add(S().ring(.066, .44, z-.018, z+.018, 30, 78*D2R, 235*D2R), P.steel); else o.shell.add(bolts(.42, 28, e*(L/2-.03), .07, .009), P.iron); }
  for (const z of zs) { o.tubes.add(S().add(S().revolve([[.065, -.08], [.085, -.1], [.11, -.09], [.12, -.06], [.12, .06], [.11, .09], [.085, .1], [.065, .08]], 32), moved(0, 0, z)), Q.copper); for (const u of [-1, 1]) o.tubes.add(S().rod([u*.115, 0, z], [u*.374, 0, z], .032, 16).rod([u*.34, 0, z], [u*.374, 0, z], .06, 18), Q.copper); }
  for (const z of [-1.4, 1.4]) { o.stand.add(S().extrude([[-.36, -.62], [.36, -.62], [.36, -.2], [.3, -.26], [.15, -.37], [-.15, -.37], [-.3, -.26], [-.36, -.2]], z-.05, z+.05), K.girder); for (const x of [-.28, .28]) post(o.stand, x, z, F, -.62, K.girder, .05); }
  // the wave at one moment: forward in every fourth gap, backward two gaps on, almost nothing between
  const arrows = [], gapZ = i => (zs[i]+zs[i+1])/2, bunch = gapZ(5); [1, 3, 5, 7, 9].forEach((i, n) => { const z = gapZ(i), f = n%2 === 0; arrows.push([i === 5 ? 'arrow.push' : i === 3 ? 'arrow.back' : null, [0, .165, z+(f ? -.14 : .14)], [0, .165, z+(f ? .14 : -.14)], f ? PUSH : BACK]); });
  o.arrows.add(S().add(S().revolve([[0, -.075], [.016, -.05], [.022, 0], [.016, .05], [0, .075]], 20, 0, 2*PI, true), moved(0, 0, bunch)), BUNCH);
  return { parts: o, labels: [['Drift tube', -.1, .06, zs[2]], ['Stem', -.26, .02, zs[3]], ['Bunch', 0, 0, bunch]], arrows };
}
const MODELS = { 'ps.main': psMain, 'sps.bend': spsBend, 'sps.quad': spsQuad, 'sps.rf': spsRf }, made = new Map();
const kindOf = d => Object.keys(MODELS).find(k => d.familyId.startsWith(k));
/* A model is built once for each kind and type, and placed again when another device of that kind is chosen */
function model(d) {
  const key = kindOf(d)+(d.familyId.startsWith('sps.rf') ? '' : d.variant); if (made.has(key)) return made.get(key);
  const m = all[d.machineId], { parts, labels, arrows } = MODELS[kindOf(d)](d, m.shape.floor), group = new THREE.Group(), mesh = {}; for (const [, a, b, color] of arrows) parts.arrows.add(arrow(a, b, .014), color);
  for (const [name, kit] of Object.entries(parts)) { if (!kit.p.length) continue; mesh[name] = instanced(kit.geo(), 1, m.mats.surface); mesh[name].frustumCulled = false; group.add(mesh[name]); }
  const o = { group, mesh, labels, arrows }; made.set(key, o); return o;
}
let shown = null;
/** Cut this device open. Returns its frame, parts, labels and arrows, or null if there is no model of its inside */
export function open(id) {
  close(); const d = device(id); if (!d) return null; const m = all[d.machineId], frame = m.walk.at(d.sM); if (!kindOf(d)) return { device: d, frame, parts: [], labels: [], arrows: [] };
  const o = model(d), flip = d.familyId === 'ps.main' ? psSide(d.variant) : 1; leaveOut(d.machineId, d.sM); scene.add(o.group);
  for (const [name, mesh] of Object.entries(o.mesh)) { putAt(mesh, 0, frame, 0, 0, { line: false, r: -1, flip: name === 'arrows' ? 1 : flip }); mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.place.needsUpdate = true; mesh.visible = name !== 'front'; }
  shown = o; wake(); return { device: d, frame, parts: Object.keys(o.mesh).filter(n => n !== 'stand'), labels: o.labels.map(([t, x, y, z]) => [t, x*flip, y, z]), arrows: o.arrows };
}
export function setPart(name, on) { const m = shown?.mesh[name]; if (m) { m.visible = on; wake(); } }
export const partOn = name => !!shown?.mesh[name]?.visible;
/** Take the model away and put the closed device back */
export function close() { if (shown) scene.remove(shown.group); shown = null; leaveOut(null, null); wake(); }
