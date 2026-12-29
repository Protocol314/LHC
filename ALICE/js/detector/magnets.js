// L3 magnet, muon arm dipole and the compensator magnet
import * as THREE from 'three';
import { PI, D2R, sin, cos } from '../../../shared/js/util.js';
import { S, Solid, rect } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { L3, L3Y, oct, FLOOR, PIT } from '../dims.js';

const back = new THREE.Matrix4().makeRotationY(PI), ends = [L3[0], new THREE.Matrix4().makeRotationY(PI).premultiply(L3[0])];

build('L3 magnet', () => {
  const s = system('l3','mag','L3 magnet',0xa83a30,'14.3 × 15.8 × 15.8 m',[17,9,15, 0,.5,1.5],
    'The red octagonal magnet was built in the 1980s for the L3 experiment at LEP, the machine that used the tunnel before the LHC. Its gentle field lets even slow particles reach the detectors.',
    [['Field','0.5 T'],['Weight','about 7,800 t'],['Coil','168 turns of aluminium, water-cooled'],['Current','30 kA'],['Length','14.3 m with doors']]);
  const fe = makeMat(s, 0xa2352c, .15, .5,'yoke'), dr = makeMat(s, 0xa83a30, .15, .48,'door'), co = makeMat(s, 0xb4b9bc, .75, .38,'coil'), ts = makeMat(s, 0xa7adb0, .7, .42,'none',{env:.8}), st = makeMat(s, 0x59626a, .6, .45);
  put(s, S().extrude(oct(7.905),-6.197,6.197,'z',[oct(7.035)]), fe, L3);
  put(s, S().extrude(oct(7.032),6.05,6.197,'z',[oct(6.0)]).extrude(oct(7.855),6.200,7.06,'z',[oct(6.0)]), fe, ends);
  put(s, S().extrude(oct(6.82),-5.88,5.88,'z',[oct(5.93)]), co, L3);
  put(s, S().extrude(oct(5.71),-5.88,5.88,'z',[oct(5.66)]), ts, L3);
  /* Doors in two halves, with an octagonal hole centred on the beam and a ring that carries the plug */
  const half = (R, r, gap) => { const o = oct(R), h = oct(r).map(([x, y]) => [x, y-L3Y]); return [[gap,-R],o[6],o[7],o[0],o[1],[gap,R],[gap,r-L3Y],h[1],h[0],h[7],h[6],[gap,-r-L3Y]]; };
  const d = half(5.996,1.835,.02), D = S().extrude(d,6.157,7.146).extrude(d.map(([x, y]) => [-x, y]),6.157,7.146);
  for (const q of [1,-1]) for (const y of [-3.1,0,3.7]) D.box(...(q > 0 ? [2.6,5.2] : [-5.2,-2.6]),y-.06,y+.06,7.149,7.30);
  put(s, D, dr, ends);
  put(s, S().extrude(oct(2.335).map(([x, y]) => [x, y-L3Y]),6.055,6.153,'z',[oct(1.835).map(([x, y]) => [x, y-L3Y])]), st, ends);
  /* Coil supports */
  const c = S(); for (const z of [-4.8,-1.6,1.6,4.8]) for (const x of [-1.8,1.8]) c.box(x-.25,x+.25,-7.032,-6.823,z-.25,z+.25).box(x-.12,x+.12,-5.927,-5.713,z-.12,z+.12); put(s, c, st, L3);
  put(s, S().box(-2.9,-2.1,PIT,L3Y-7.908,-6,6).box(2.1,2.9,PIT,L3Y-7.908,-6,6), st);
});

/* Saddle coil on a cylinder: an oval loop, given as pairs of points (azimuth, z) on its inner and outer edge */
function saddle(r0, r1) {
  const R = (r0+r1)/2, A = 61*D2R, Z = 1.3695, k0 = .315, k1 = 1.085, loop = [], s = new Solid();
  for (const [qa, qz] of [[1,1],[-1,1],[-1,-1],[1,-1]]) { const P = []; for (let i = 0; i <= 10; i++) { const t = PI/2*i/10; P.push([k0, k1].map(k => [qa*(A+k*sin(t)/R), qz*(Z+k*cos(t))])); } if (qa*qz > 0) P.reverse(); loop.push(P);
    if (qa*qz > 0) { const Q = []; for (let i = 1; i < 24; i++) { const a = qz*(A-2*A*i/24); Q.push([[a, qz*(Z+k0)], [a, qz*(Z+k1)]]); } loop.push(Q); } }
  const L = loop.flat(), pt = ([a, z], r) => [r*cos(a), r*sin(a), z], n = ([a], q) => [q*cos(a), q*sin(a), 0];
  L.forEach(([p, q], i) => { const [u, v] = L[(i+1)%L.length], a = (p[0]+q[0])/2, da = (q[0]-p[0])*R, dz = q[1]-p[1], l = Math.hypot(da, dz), o = [-sin(a)*da/l, cos(a)*da/l, dz/l], m = o.map(x => -x);
    s.quad(pt(p,r1), pt(q,r1), pt(v,r1), pt(u,r1), n(p,1), n(q,1), n(v,1), n(u,1)); s.quad(pt(p,r0), pt(q,r0), pt(v,r0), pt(u,r0), n(p,-1), n(q,-1), n(v,-1), n(u,-1));
    s.quad(pt(q,r0), pt(q,r1), pt(v,r1), pt(v,r0), o); s.quad(pt(p,r0), pt(p,r1), pt(u,r1), pt(u,r0), m); });
  return s;
}

build('Dipole magnet', () => {
  const s = system('dip','mag','Dipole magnet',0x5b7f9e,'z −7.5 to −12.4 m',[12,6.5,-3, 0,0,-9.9],
    'Bends the muons that come through the absorber, so that their momentum can be measured. It is one of the largest magnets that work at room temperature. Two saddle-shaped coils sit in an iron yoke that opens towards the back.',
    [['Field','0.67 T'],['Bending power','3 T·m'],['Weight','about 850 t'],['Size','5 m long, 6.9 m wide, 9 m high'],['Power','4 MW']]);
  const fe = makeMat(s, 0x4f7391, .2, .48,'dip'), co = makeMat(s, 0xb9a98a, .35, .5,'winding'), st = makeMat(s, 0x8c9296, .7, .42);
  const M = new THREE.Matrix4().makeRotationX(.794*D2R).setPosition(0,0,-9.95).multiply(back), y = S(); // local z points away from the collision point
  /* 7 steps, each a little wider than the one before. Side walls stand between a lower and an upper block */
  const gap = i => (2.976+(3.954-2.976)*i/6)/2, step = f => Array.from({ length: 7 }, (_, i) => [[f(i), -1.5915+.442*i], [f(i), -1.1495+.442*i]]).flat(), O = step(i => gap(i)+1.4545), I = step(gap), neg = P => P.map(([x, z]) => [-x, z]);
  for (const q of [O, neg(O)]) { const inner = q === O ? I : neg(I); y.extrude([...q, ...inner.slice().reverse()],-3.044,3.044,'y'); }
  for (const [a, b] of [[-4.5,-3.047],[3.047,4.5]]) y.extrude([...O, ...neg(O).reverse()],a,b,'y');
  put(s, y, fe, [M]);
  put(s, saddle(2.06, 2.76), co, [M, M.clone().multiply(new THREE.Matrix4().makeRotationZ(PI))]);
  const c = S(); for (const z of [-2.07,2.07]) for (const a of [36,144,216,324]) c.ring(2.763,3.25,z-.30,z+.30,8,(a-15)*D2R,(a+15)*D2R); put(s, c, st, [M]);
});

build('Compensator', () => {
  const s = system('comp','mag','Compensator magnet',0x6d8f7a,'z +10.7 m',[4.6,2.6,14.2, 0,0,10.7],
    'The dipole of the muon arm also bends the LHC beams a little. Three smaller magnets cancel that kick. This one stands inside the concrete shielding on the other side of ALICE.',
    [['Position','z +10.74 m'],['Yoke','2.5 m long, 1.16 × 0.90 m'],['Gap','8 cm']]);
  const fe = makeMat(s, 0x4d7a66, .2, .48,'iron'), co = makeMat(s, 0xa9623c, .6, .42), st = makeMat(s, 0x667079, .65, .45), g = .0435, p = .161, x = .23, y = .41;
  const at = [new THREE.Matrix4().makeTranslation(0,0,10.74)];
  put(s, S().extrude(rect(1.164,.902),-1.25,1.25,'z',[[[g,-p],[g,p],[x,p],[x,y],[-x,y],[-x,p],[-g,p],[-g,-p],[-x,-p],[-x,-y],[x,-y],[x,-p]]]), fe, at);
  const c = S(); for (const q of [[.098,.225],[-.225,-.098]]) c.extrude([[-.4056,-1.5525],[.4056,-1.5525],[.4056,1.5525],[-.4056,1.5525]],...q,'x',[[[-.191,-1.34],[.191,-1.34],[.191,1.34],[-.191,1.34]]]); put(s, c, co, at);
  put(s, S().box(-.45,.45,-.62,-.455,-1.0,-.7).box(-.45,.45,-.62,-.455,.7,1.0).box(-.55,.55,-.80,-.622,-1.4,1.4).box(-.45,-.25,FLOOR,-.802,-1.3,-1.0).box(.25,.45,FLOOR,-.802,-1.3,-1.0).box(-.45,-.25,FLOOR,-.802,1.0,1.3).box(.25,.45,FLOOR,-.802,1.0,1.3), st, at);
});
