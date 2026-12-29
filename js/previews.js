// Simplified detectors at their true size and place on the ring. A quarter is cut away towards the outside of the ring.
// Local axes: x = away from the ring centre, y = up, z = clockwise (the direction of beam 1)
import * as THREE from 'three';
import { PI, TAU, D2R, sin, cos, tan } from '../shared/js/util.js';
import { S, place } from '../shared/js/solid.js';
import { scene } from './view.js';
import { POINT, LHCB, at } from './ring.js';
import { mat, person } from './machine.js';
import { addFlash } from './beams.js';

const M = {}, paint = (c, m, r) => M[c] ??= mat(c, m, r);
const both = f => [f(1), f(-1)];
function make(id, s, half, floor, cut, build) {
  const p = at(s), g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.turn; g.userData.id = id; scene.add(g);
  const a0 = cut ? cut[1]*D2R : 0, a1 = cut ? cut[0]*D2R+TAU : TAU, open = deg => cut && ((deg-cut[0])%360+360)%360 < cut[1]-cut[0];
  const add = (solid, color, m, r) => { const o = new THREE.Mesh(solid.geo(), paint(color, m, r)); g.add(o); return o; };
  const T = {
    add, open,
    tube: (r0, r1, z0, z1, seg = 60) => S().ring(r0, r1, Math.min(z0, z1), Math.max(z0, z1), seg, a0, a1),
    /* n-sided shell with flat sides, one side centred on azimuth `first` */
    shell: (n, first, r0, r1, z0, z1) => { const o = S(), t = tan(PI/n); for (let i = 0; i < n; i++) { const deg = first+360*i/n; if (!open(deg)) o.add(S().extrude([[r0,-r0*t],[r1,-r1*t],[r1,r1*t],[r0,r0*t]], Math.min(z0, z1), Math.max(z0, z1)), place(deg*D2R)); } return o; },
  };
  build(T); add(S().box(-17, 17, floor-.5, floor, half[0]-4, half[1]+4), 0x6e706c, 0, .95);
  g.add(person(half[2], floor, half[1]*.45, .6), person(half[2]+1.1, floor, half[1]*.45+.5, -1.4));
  addFlash(new THREE.Vector3(p.x, 0, p.z));
  return g;
}
export const groups = {}, PARTS = {};

groups.atlas = make('atlas', POINT(1), [-23, 23, 13.6], -13.4, [0, 90], ({ add, tube, open }) => {
  add(tube(.05,.15,-.7,.7), 0x4a76b8); add(tube(.27,.55,-2.7,2.7), 0x5b93c9); add(tube(.56,1.08,-2.7,2.7), 0xb58d45); add(tube(1.23,1.29,-2.65,2.65), 0xc0713f, .6, .4);
  add(tube(1.5,2.0,-3.2,3.2), 0xd3a23f); both(d => add(tube(.3,2.0,3.7*d,4.3*d), 0xddb55a)); both(d => add(tube(.5,2.0,4.35*d,6.1*d), 0xb1663c));
  add(tube(2.28,4.23,-2.9,2.9), 0x5f8f74); both(d => add(tube(2.28,4.23,3.55*d,6.1*d), 0x77a68a));
  const coil = S(); for (let k = 0; k < 8; k++) if (!open(22.5+45*k)) coil.add(S().race(7.38, 0, 5.35, 25.3, 1.2, [[-1,-.5],[0,-.5],[0,.5],[-1,.5]]), place((22.5+45*k)*D2R)); add(coil, 0xcf6a35);
  both(d => add(tube(.9,5.2,8*d,12.8*d), 0xb9977c));
  const ch = S(); for (const [r, w, t] of [[5,.17,.4],[7.4,.18,.45],[9.7,.19,.45]]) for (let k = 0; k < 16; k++) { const deg = 11.25+22.5*k; if (!open(deg)) for (const d of [-1, 1]) ch.add(S().box(r, r+t, -r*w, r*w, d > 0 ? .3 : -12.4, d > 0 ? 12.4 : -.3), place(deg*D2R)); } add(ch, 0x9fb0bd);
  both(d => add(tube(1,4.9,7.3*d,7.8*d), 0xc79a63)); both(d => add(tube(2,12,13.3*d,13.9*d), 0x8fb39a)); both(d => add(tube(2,11.9,14*d,14.4*d), 0x9fb0bd)); both(d => add(tube(1.8,12.2,21.3*d,21.8*d), 0x9fb0bd));
  add(S().box(-5.4,-3.6,-13.4,-9.6,-11,11).box(3.6,5.4,-13.4,-9.6,-11,11), 0x868c90);
});
PARTS.atlas = [['Inner detector',0,1.08,1.5],['Calorimeters',3.6,0,2],['Barrel toroid',-1.9,5.3,6],['Muon chambers',-2,10.1,4],['Muon wheels',-3,9.3,-21.3]];

groups.alice = make('alice', POINT(2), [-8, 18, 10.4], -8.6, [22.5, 112.5], ({ add, tube, shell }) => {
  add(tube(.03,.4,-.75,.75), 0x4a76b8); add(tube(.85,2.5,-2.5,2.5), 0x6fa3c8); add(tube(2.9,3.6,-3.5,3.5), 0x9a86b8); add(tube(3.75,3.98,-3.7,3.7), 0xc9b26a);
  const em = S().ring(4.35,4.75,-3.5,3.5,40,112.5*D2R,187*D2R); add(em, 0x7fae8a);
  add(shell(8,0,5.93,6.82,-5.88,5.88), 0xb8bdc0, .5, .45); add(shell(8,0,7.03,7.9,-6.1,6.1), 0xa83a30);
  add(shell(8,0,1.84,7.85,6.15,7.15), 0xb9463a); add(shell(8,0,1.84,7.85,-7.15,-6.15), 0xb9463a);
  add(S().revolve([[.05,.9],[.17,.9],[.95,5],[.12,5]], 48, 112.5*D2R, 382.5*D2R), 0x7d858a);
  add(S().extrude([[-3.9,-4.5],[3.9,-4.5],[3.9,4.5],[-3.9,4.5]], 7.5, 12.3, 'z', [[[-1.9,-2.6],[1.9,-2.6],[1.9,2.6],[-1.9,2.6]]]), 0x5b7f9e);
  for (const [z, r] of [[5.36,1.06],[6.86,1.22],[9.83,1.75],[12.92,2.5],[14.22,2.7]]) add(S().ring(.2,r,z-.12,z+.12,48), 0xd0a860);
  add(S().box(-2.75,2.75,-3.1,3.1,14.66,15.86), 0x6f7376); add(S().box(-2.6,2.6,-3.1,3.1,16.0,16.24).box(-2.75,2.75,-3.3,3.3,17.0,17.24), 0xb5764a);
  add(S().box(-6,-4,-8.6,-7.4,-6.5,6.5).box(4,6,-8.6,-7.4,-6.5,6.5).box(-3.5,3.5,-8.6,-4.5,7.6,12.2).box(-2.4,2.4,-8.6,-2.8,14.7,15.7), 0x868c90);
});
PARTS.alice = [['L3 magnet',-7.2,3.2,2],['Time projection chamber',1.8,1.7,1.5],['Time of flight',-1.2,3.8,3.7],['Dipole magnet',0,4.5,9.9],['Muon chambers',0,3.3,17.1]];

groups.cms = make('cms', POINT(5), [-11, 11, 9.2], -8.8, [15, 105], ({ add, tube, shell }) => {
  add(tube(.04,1.15,-2.8,2.8), 0x5b93c9); add(tube(1.29,1.75,-3,3), 0x9fc6b8); both(d => add(tube(.35,1.7,3.15*d,3.7*d), 0x9fc6b8));
  add(tube(1.8,2.9,-4.3,4.3), 0xc79a4a); both(d => add(tube(.4,2.6,3.9*d,5.6*d), 0xb98a3c)); add(tube(2.98,3.6,-6.25,6.25), 0xc3c8cb, .7, .35);
  const iron = S(), ch = S(); for (let w = -2; w <= 2; w++) { const z0 = w*2.68-1.27, z1 = w*2.68+1.27;
    for (const [a, b] of [[4.62,4.9],[5.35,5.97],[6.38,7]]) iron.add(shell(12,0,a,b,z0,z1), new THREE.Matrix4()); for (const [a, b] of [[4.14,4.49],[5,5.3],[6.02,6.34],[7.04,7.37]]) ch.add(shell(12,0,a,b,z0+.1,z1-.1), new THREE.Matrix4()); }
  add(iron, 0xb0392e); add(ch, 0xb9bec2, .5, .45);
  both(d => { for (const [a, b] of [[7.27,7.86],[8.52,9.12],[9.78,10.01]]) add(shell(12,0,1.1,7,a*d,b*d), 0xb0392e); for (const z of [7,8.27,9.37,10.27]) add(tube(1.2,6.9,(z-.1)*d,(z+.1)*d), 0xb9bec2, .5, .45); });
  add(S().box(-5,-2.7,-8.8,-6.3,-6.6,6.6).box(2.7,5,-8.8,-6.3,-6.6,6.6), 0x868c90);
});
PARTS.cms = [['Tracker',-.2,.75,-1.5],['Calorimeters',2.3,.62,2.5],['Solenoid',-.85,3.2,5],['Iron yoke',-1.8,6.7,2.5],['Muon chambers',-1.4,5.15,-3]];

groups.lhcb = make('lhcb', LHCB, [-3, 20, 8.6], -6.3, null, ({ add }) => {
  const wall = (x, y, z0, z1, hole = .15) => S().extrude([[-x,-y],[x,-y],[x,y],[-x,y]], z0, z1, 'z', [[[-hole,-hole],[hole,-hole],[hole,hole],[-hole,hole]]]);
  add(S().ring(.06,.5,-.5,.95,48), 0x6f9ccc); add(wall(1.02,2,.99,2.17,.12), 0x8fa9bd); add(wall(1.02,.98,2.27,2.7,.06), 0x5b93c9);
  /* Magnet: sloping yoke blocks above and below, pillars at the sides. extrude along x takes [y, z] */
  const yoke = S(); for (const q of [-1, 1]) { yoke.extrude([[1.129,3.838],[1.797,6.454],[4.006,5.89],[4.006,3.103]].map(([y, z]) => [q*y, z]), -5.5, 5.5, 'x'); yoke.box(Math.min(q*3.3,q*5.5), Math.max(q*3.3,q*5.5), -1.12, 1.12, 3.5, 6.59); } add(yoke, 0x3f6ea5);
  const coil = S(); for (const q of [-1, 1]) for (const [y, z] of [[1.75,2.95],[2.65,6.7]]) coil.box(-2.9, 2.9, Math.min(q*(y-.42),q*(y+.42)), Math.max(q*(y-.42),q*(y+.42)), z, z+.75); add(coil, 0xc9c0a8);
  for (const z of [7.931,8.613,9.298]) add(wall(3.18,2.43,z-.13,z+.13), 0x9fc6b8);
  add(wall(3.7,3.18,9.48,11.84,.2), 0x8fa9bd); add(wall(3.9,3.17,12.52,13.34,.24), 0x5f9e6e); add(wall(4.2,3.41,13.39,15.05,.26), 0xb08a4e);
  [[15.27,4.9,4.1],[16.47,5.3,4.45],[17.67,5.3,4.75],[18.87,6.15,5]].forEach(([z, x, y], i) => { add(wall(x,y,z-.17,z+.17,.25), 0xc7a24a); if (i < 3) add(wall(5.69,4.95,z+.2,z+1,.2), 0x6b7077); });
  add(S().box(-5,5,-4.2,-3.9,7.14,11.87).box(-5,5,-6.3,-4.2,7.14,7.74).box(-4.2,4.2,-6.3,-4.02,3.45,5.55).box(-4.2,4.2,-6.3,-3.42,12.6,15).box(-1.5,1.5,-6.3,-2.1,.3,2.15), 0x868c90);
});
PARTS.lhcb = [['Vertex locator',0,.5,.2],['Dipole magnet',0,4,5.2],['Tracker',0,2.45,8.55],['Calorimeters',0,3.4,14],['Muon chambers',0,5,18.8]];

/* Particle tracks from a collision, bent by the magnetic field */
const LIMIT = { atlas: [10, 22], alice: [4, 5], cms: [7, 10], lhcb: [5, 18.6] }, tracks = {};
for (const id in groups) { const m = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe2a8, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 6; m.visible = false; m.frustumCulled = false; groups[id].add(m); tracks[id] = { m, n: -1 }; }
function scatter(id) {
  const P = [], [R, Z] = LIMIT[id], rnd = Math.random;
  for (let i = 0; i < (id === 'alice' ? 90 : 34); i++) {
    const phi = rnd()*TAU, th = id === 'lhcb' ? .02+rnd()*.26 : Math.acos(1-2*(.05+rnd()*.9)), bend = (rnd()-.5)*(id === 'lhcb' ? 0 : .22), kick = id === 'lhcb' ? (rnd()-.5)*.12 : 0; let last;
    for (let k = 0; k <= 24; k++) { const l = k/24*32, r = l*sin(th), z = l*cos(th), a = phi+bend*r; const q = [r*cos(a)+kick*Math.max(0, z-5.2), r*sin(a), z]; if (r > R || Math.abs(z) > Z) break; if (last) P.push(...last, ...q); last = q; }
  }
  tracks[id].m.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
}
export function stepTracks(near, clock, colliding) {
  for (const id in tracks) { const t = tracks[id]; t.m.visible = colliding && near === id; if (!t.m.visible) continue; const n = Math.floor(clock/.9); if (n !== t.n) { t.n = n; scatter(id); } t.m.material.opacity = .85*Math.min(1, 2*(1-(clock/.9)%1)); }
}
