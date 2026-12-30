// Shafts, caverns and surface buildings, drawn from the tables in sites.js.
// Concrete shells show only the walls behind their contents, so the detectors and the tunnel stay in sight from every side
import * as THREE from 'three';
import { S, circle } from '../shared/js/solid.js';
import { scene } from './view.js';
import { POINT, at } from './ring.js';
import { paint, Kit } from './surface.js';
import { SITES } from './sites.js';

const { PI, sin, cos, hypot, atan2, min, max, abs } = Math, D2R = PI/180;
const shell = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, side: THREE.BackSide }), solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: .05 });
const edge = new THREE.LineBasicMaterial({ color: 0x8d969d, transparent: true, opacity: .55, toneMapped: false });
const soil = new THREE.MeshStandardMaterial({ color: 0x6d7466, roughness: 1, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide });
const C = { shaft: paint(0xa7a69f), hall: paint(0x9d9d96), way: paint(0x8b8c88), lift: paint(0xc3c4be), wall: [paint(0xc9cbc7), paint(0xb7bdbf)], roof: paint(0x7f8688), door: paint(0x4d5b66), glass: paint(0x39444d) };

const turned = (x, y, z, a) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);
/** Profile of a hall [across, up]: straight walls and a round vault */
function vault(w0, w1, y0, h) {
  const c = (w0+w1)/2, a = (w1-w0)/2, rise = min(a*.55, h*.35), r = (a*a+rise*rise)/(2*rise), t = Math.asin(a/r), y = y0+h-r;
  return [[w0, y0], [w1, y0], ...Array.from({ length: 17 }, (_, i) => { const b = t-2*t*i/16; return [c+r*sin(b), y+r*cos(b)]; })];
}
/** Open tube, seen from the inside */
function tube(x, z, r, y0, y1, seg = 40) {
  const s = S(); for (let i = 0; i < seg; i++) { const [a, b] = [i, i+1].map(k => [cos(2*PI*k/seg), sin(2*PI*k/seg)]), n = p => [p[0], 0, p[1]], q = (p, y) => [x+r*p[0], y, z+r*p[1]]; s.quad(q(a, y0), q(b, y0), q(b, y1), q(a, y1), n(a), n(b), n(b), n(a)); }
  return s;
}
/** Industrial hall: walls, roof with a rim, gate, windows and roof vents. Its long side runs along z before it is turned */
export function building(kit, x, y, z, L, W, H, a, i = 0) {
  const m = turned(x, y, z, a), add = (s, p) => kit.add(S().add(s, m), p), w = W/2, l = L/2, gate = min(6, H*.62, W*.5);
  add(S().box(-w, w, -.5, H-.5, -l, l), C.wall[i%2]); add(S().box(-w-.25, w+.25, H-.5, H, -l-.25, l+.25), C.roof);
  if (W > 7) add(S().box(-gate*.45, gate*.45, 0, gate, -l-.12, -l+.1).box(-gate*.45, gate*.45, 0, gate, l-.1, l+.12), C.door);
  if (L > 12) { const n = Math.round(L/6), up = H > 8 ? H-2.6 : H*.45, s = S(); for (let k = 0; k < n; k++) { const c = -l+(k+.5)*L/n; s.box(-w-.06, w+.06, up, up+1.1, c-1.9, c+1.9); } add(s, C.glass); }
  if (H > 7) { const n = max(1, Math.round(L/16)), s = S(); for (let k = 0; k < n; k++) { const c = -l+(k+.5)*L/n; s.box(-W*.18-1, -W*.18+1, H, H+1.3, c-1.2, c+1.2); } add(s, C.roof); }
}
const lines = (geometry, angle = 20) => new THREE.EdgesGeometry(geometry, angle).attributes.position.array;
export const lineSet = (list, material = edge) => { const g = new THREE.BufferGeometry(), a = new Float32Array(list.reduce((n, l) => n+l.length, 0)); let i = 0; for (const l of list) { a.set(l, i); i += l.length; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); return new THREE.LineSegments(g, material); };

function build({ at: [a, b, c], ground, shafts, caverns, ways, buildings }) {
  const g = new THREE.Group(), top = new THREE.Group(), walls = new Kit(), parts = new Kit(), above = new Kit(), wires = [], shape = (s, p) => { const k = S(); k.p = s.p.slice(); k.n = s.n.slice(); wires.push(lines(k.geo())); walls.add(s, p); };
  if (c === undefined) { const p = at(POINT(a)+b); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn; } else { g.position.set(a, 0, b); g.rotation.y = PI-c*D2R; }
  for (const [x, z, d, y0, lift] of shafts) {
    shape(tube(x, z, d/2, y0, ground), C.shaft); above.add(S().extrude(circle(d/2+.6, 40, x, z), ground-.6, ground+.15, 'y', [circle(d/2, 40, x, z)]), C.lift);
    if (lift) { const r = min(1.9, d*.22), s = S().box(x-r, x+r, y0, ground-1, z-r, z+r); for (let y = y0+3; y < ground-3; y += 3.5) s.box(x-r-.7, x+r+.7, y, y+.18, z-r-.7, z+r+.7); parts.add(s, C.lift); }
  }
  for (const [x0, x1, z0, z1, y, h, way] of caverns) shape(way === 'o' ? S().extrude(vault(x0, x1, y, h), z0, z1) : S().extrude(vault(z0, z1, y, h).map(([p, q]) => [q, p]), x0, x1, 'x'), C.hall);
  for (const [w, path] of ways) path.slice(1).forEach((q, i) => { const p = path[i], l = hypot(q[0]-p[0], q[1]-p[1]); shape(S().add(S().extrude(vault(-w/2, w/2, -1.5, w*.9), 0, l+.2), turned(p[0], 0, p[1], atan2(q[0]-p[0], q[1]-p[1]))), C.way); });
  buildings.forEach(([x, z, L, W, H, t], i) => building(above, x, ground, z, L, W, H, t*D2R, i));
  /* The surface, a little larger than the buildings on it */
  const R = [1e9, -1e9, 1e9, -1e9]; for (const [x, z, L, W, , t] of buildings) { const u = abs(sin(t*D2R)), v = abs(cos(t*D2R)), hx = (L*u+W*v)/2+14, hz = (L*v+W*u)/2+14; R[0] = min(R[0], x-hx); R[1] = max(R[1], x+hx); R[2] = min(R[2], z-hz); R[3] = max(R[3], z+hz); }
  const field = new THREE.Mesh(S().extrude([[R[0], R[2]], [R[1], R[2]], [R[1], R[3]], [R[0], R[3]]], ground-.35, ground-.05, 'y', shafts.map(([x, z, d]) => circle(d/2, 32, x, z))).geo(), soil); field.renderOrder = 4;
  const rim = lines(new THREE.BoxGeometry(R[1]-R[0], .01, R[3]-R[2]).translate((R[0]+R[1])/2, ground-.05, (R[2]+R[3])/2));
  g.add(new THREE.Mesh(walls.geo(), shell), new THREE.Mesh(parts.geo(), solid), lineSet(wires), top); top.add(new THREE.Mesh(above.geo(), solid), lineSet([rim]), field); g.top = top; g.visible = false; scene.add(g); return g;
}
export { solid as plain };
const sites = SITES.map(site => ({ site, g: null, x: 0, z: 0 }));
for (const s of sites) { const [a, b, c] = s.site.at; if (c === undefined) { const p = at(POINT(a)+b); s.x = p.x; s.z = p.z; } else { s.x = a; s.z = b; } }
/** Show the sites near the target. Each one is built the first time it comes into view. surface: with the ground and the buildings on it */
export function stepWorks(target, mpp, hide, surface) {
  for (const s of sites) { const on = !hide && mpp < 3.5 && hypot(target.x-s.x, target.z-s.z) < 1500+400*mpp; if (on) s.g ??= build(s.site); if (s.g) { s.g.visible = on; s.g.top.visible = surface; } }
}
/** World frame and data of a site, by its place in the list */
