// Tunnel, magnets, collision-point markers and the lines that stand in for them from far away
import * as THREE from 'three';
import { PI, sin, cos, D2R } from '../shared/js/util.js';
import { S, circle } from '../shared/js/solid.js';
import { scene } from './view.js';
import { C, POINT, LHCB, RADIUS, ring, at, lane, magnets } from './ring.js';
import { strip, line } from './lines.js';

export const mat = (color, metalness = .3, roughness = .6) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
export const tunnel = new THREE.Group(); scene.add(tunnel);

/* Half-width of the hall along the beam. The tunnel stops there */
export const HALLS = [[POINT(1), 27], [POINT(2), 26], [POINT(5), 27], [LHCB+8, 24]];
const inHall = s => HALLS.some(([p, h]) => { const d = Math.abs(s-p); return Math.min(d, C-d) < h; });

/** Sweep a profile [[outward, up], ...] along the ring. An open profile is visible from one side only */
function sweep(profile, material, open = false) {
  const n = profile.length, sides = open ? n-1 : n; let area = 0; profile.forEach((p, i) => { const q = profile[(i+1)%n]; area += p[0]*q[1]-q[0]*p[1]; }); if (area < 0 && !open) profile = profile.slice().reverse();
  for (let k = 0; k < 8; k++) {
    const runs = [[]]; let last = -1e9;
    const push = s => { if (inHall(s)) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(at(s)); last = s; };
    for (const p of ring) if (p.s >= k*C/8 && p.s <= (k+1)*C/8 && p.s-last > 5.9) push(p.s); push((k+1)*C/8-1e-6);
    const P = [], N = [], I = [];
    for (const run of runs) for (let i = 0; i < sides && run.length > 1; i++) {
      const a = profile[i], b = profile[(i+1)%n], l = Math.hypot(b[0]-a[0], b[1]-a[1]), nu = (b[1]-a[1])/l, nv = -(b[0]-a[0])/l;
      run.forEach((q, j) => { for (const e of [a, b]) { P.push(q.x+q.ox*e[0], e[1], q.z+q.oz*e[0]); N.push(q.ox*nu, nv, q.oz*nu); } if (j) { const v = P.length/3; I.push(v-4, v-3, v-2, v-3, v-1, v-2); } });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    tunnel.add(new THREE.Mesh(g, material));
  }
}
export const FLOOR = -.95;                        // the beams run 0.95 m above the tunnel floor
{ // tunnel, 3.7 m inside. The wall can only be seen from inside, so it never hides the magnets
  const R = 1.85, u = -.55, v = .2, half = R*cos(38.4*D2R), wall = Array.from({ length: 19 }, (_, i) => { const t = (100-138.4*i/18)*D2R; return [u+R*cos(t), v+R*sin(t)]; });
  sweep(wall, mat(0x8f918c, 0, .95), true); sweep([[u-half, FLOOR-.25], [u+half, FLOOR-.25], [u+half, FLOOR], [u-half, FLOOR]], mat(0x8f918c, 0, .95));
  sweep(circle(.3, 12, .86, -.08), mat(0xb9bec2, .5, .4));                                    // helium supply line
}
/* One instanced mesh per octant, so that parts out of sight are skipped */
function instances(solid, material, list) {
  const g = solid.geo(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < 8; k++) {
    const part = list.filter(s => Math.floor(((s%C+C)%C)/(C/8)) === k); if (!part.length) continue;
    const im = new THREE.InstancedMesh(g, material, part.length);
    part.forEach((s, i) => { const p = at(s); im.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, 0, p.z), new THREE.Quaternion().setFromAxisAngle(up, p.turn), one)); }); im.computeBoundingSphere(); tunnel.add(im);
  }
}
{
  const blue = mat(0x2c5f9b, .25, .45), pale = mat(0xc9ccca, .3, .5), steel = mat(0x9aa1a6, .7, .35), red = mat(0xa8483a, .2, .5);
  const dipoles = magnets.dipole.map(d => d[0]), quads = magnets.quad.map(d => d[0]);
  const feet = z => S().box(-.3, .3, FLOOR, -.4, z-.16, z+.16);
  instances(S().ring(.12, .457, -7.35, 7.35, 32), blue, dipoles);
  const trim = S(); for (const z of [-7.35, -4.6, 0, 4.6, 7.35]) trim.ring(.44, .5, z-.05, z+.05, 32); trim.ring(.12, .4, 7.35, 7.83, 24).ring(.12, .4, -7.83, -7.35, 24);
  for (const z of [-5, 0, 5]) trim.box(-.3, .3, FLOOR, -.4, z-.16, z+.16); instances(trim, steel, dipoles);
  instances(S().ring(.12, .457, -3, 3, 32).box(-.2, .2, .4, .75, -1.2, -.6), pale, quads); instances(feet(-1.6).box(-.3, .3, FLOOR, -.4, 1.5, 1.8).ring(.12, .4, -3.2, -3, 24).ring(.12, .4, 3, 3.2, 24), steel, quads);
  // focusing magnets on both sides of each experiment, 31 m long
  const focus = [POINT(1), POINT(2), POINT(5), LHCB].flatMap(p => [p-42.5, p+42.5]);
  instances(S().ring(.12, .5, -15.5, 15.5, 32), red, focus); instances(S().box(-.3, .3, FLOOR, -.4, -11, -10.4).box(-.3, .3, FLOOR, -.4, -.3, .3).box(-.3, .3, FLOOR, -.4, 10.4, 11), steel, focus);
}
/* Beam pipes through the straight sections */
sweep(circle(.055, 8), mat(0xc6cacd, .8, .3));

/** 1.75 m tall person */
const vest = mat(0xd9691e, 0, .7), dark = mat(0x2b3a55, 0, .8), skin = mat(0xc99a78, 0, .8);
export function person(x, y, z, turn = 0) {
  const g = new THREE.Group(), legs = S().box(-.17, -.03, 0, .84, -.09, .09).box(.03, .17, 0, .84, -.09, .09), up = new THREE.Matrix4().makeRotationX(-PI/2);
  const top = S().add(S().revolve([[0,.82],[.17,.84],[.16,1.05],[.2,1.36],[.1,1.46],[0,1.47]], 14, 0, 2*PI, true), up).box(-.29, -.21, .8, 1.4, -.05, .05).box(.21, .29, .8, 1.4, -.05, .05).add(S().revolve([[0,1.75],[.07,1.74],[.12,1.67],[.13,1.64],[0,1.64]], 16, 0, 2*PI), up), head = S().add(S().revolve([[0,1.44],[.05,1.45],[.09,1.52],[.1,1.65],[0,1.66]], 14, 0, 2*PI, true), up);
  g.add(new THREE.Mesh(legs.geo(), dark), new THREE.Mesh(top.geo(), vest), new THREE.Mesh(head.geo(), skin)); g.position.set(x, y, z); g.rotation.y = turn; return g;
}
export const SPOT = magnets.dipole[70][0]+7.83; // where the tunnel view stops: a joint between two magnets
for (const [ds, u, t] of [[1.5, -1.45, 1.2], [-6.2, -1.6, -.4]]) { const p = at(SPOT+ds); tunnel.add(person(p.x+p.ox*u, FLOOR, p.z+p.oz*u, p.turn+t)); }

/* Seen from afar */
const pts = f => ring.map(p => { const q = at(p.s-1e-9); return { s: p.s, x: p.x, z: p.z, hx: p.s ? q.hx : cos(p.a), hz: p.s ? q.hz : -sin(p.a), lane: f ? f(p.s) : 0 }; });
export const ringLine = line(strip(pts()), { color: 0x59616a, width: 22, alpha: 1, order: 0 }); scene.add(ringLine);
const round = Array.from({ length: 721 }, (_, i) => { const a = 2*PI*i/720; return { s: RADIUS.circle*a, x: RADIUS.circle*sin(a), z: -RADIUS.circle*cos(a), hx: cos(a), hz: sin(a) }; });
export const circleLine = line(strip(round), { color: 0xe8eaeb, width: 1.5, dash: 160, order: 3, over: true }); circleLine.visible = false; scene.add(circleLine);
export const beamPath = pts(lane);
