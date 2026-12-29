// Silicon trackers, time projection chamber and the interaction trigger
import * as THREE from 'three';
import { PI, TAU, D2R, sin, cos, hypot } from '../../../shared/js/util.js';
import { S, place, around, both, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { SIDES, SEC, T10, trap } from '../dims.js';

const move = (x, y, z, a = 0) => new THREE.Matrix4().makeRotationZ(a).setPosition(x, y, z);

build('Inner tracking system', () => {
  const s = system('its','trk','Inner tracking system (ITS2)',0x4a76b8,'r 23–393 mm',[1.15,.7,1.35, 0,0,.1],
    'Seven cylinders of silicon pixel chips around the beam pipe, installed in 2021. Each chip senses and reads out in one piece of silicon only 50 µm thick, so that even slow particles pass almost undisturbed.',
    [['Pixels','12.5 billion on 24,120 chips'],['Silicon area','10 m²'],['Layer radii','23, 31, 39, 196, 245, 344, 393 mm'],['Pixel size','27 × 29 µm'],['Length','27 cm (inner) to 147.5 cm (outer)']]);
  const si = makeMat(s, 0x3b5f96, .55, .26,'chip'), cf = makeMat(s, 0x2a2c2f, .3, .5,'weave'), flex = makeMat(s, 0xb98a3c, .35, .42), al = makeMat(s, AL, .8, .35), cab = makeMat(s, 0x2e4d74, .1, .6);
  /* Inner barrel: 9 chips per stave on a carbon spine, tilted like a turbine */
  const ib = S().box(-.0002,.0002,-.0075,.0075,-.1355,.1355), sp = S().extrude([[.0005,-.0068],[.0010,-.0068],[.0036,-.0012],[.0036,.0012],[.0010,.0068],[.0005,.0068]],-.145,.145);
  const IB = [[.0240,12],[.0318,16],[.0396,20]].flatMap(([r, n]) => Array.from({ length: n }, (_, i) => place(TAU*i/n, { r, tilt: 17.2*D2R })));
  put(s, ib, si, IB); put(s, sp, cf, IB);
  /* Outer barrel: two half staves side by side under a carbon truss */
  for (const [L, list, bay] of [[.4215,[[.1940,24],[.2435,30]],.0703],[.7375,[[.3419,42],[.3915,48]],.0738]]) {
    const M = list.flatMap(([r, n]) => Array.from({ length: n }, (_, i) => place(TAU*i/n, { r: r+(i%2 ? .0040 : -.0040) }))), a = S(), c = S(), f = S(), t = S();
    for (const [y, x] of [[-.0126,-.0016],[.0126,.0016]]) { a.box(x-.0004,x,y-.0150,y+.0150,-L,L); f.box(x+.0003,x+.0006,y-.0148,y+.0148,-L,L); c.box(x+.0009,x+.0019,y-.0146,y+.0146,-L-.018,L+.018); }
    for (const [x, y] of [[.0052,-.021],[.0052,.021],[.032,0]]) t.rod([x,y,-L-.018],[x,y,L+.018],.0010,5);
    const n = Math.round(2*L/bay); for (let i = 0; i < n; i++) { const z = -L+i*bay, m = z+bay/2; for (const q of [-1,1]) t.rod([.0066,q*.0200,z],[.0308,q*.0010,m],.0006,4).rod([.0308,q*.0010,m],[.0066,q*.0200,z+bay],.0006,4); }
    put(s, a, si, M); put(s, c, cf, M); put(s, f, flex, M); put(s, t, cf, M, { cast: false });
  }
  const w = S().ring(.0478,.0500,-.1765,.1765,64).revolve([[.0500,.179],[.158,.60],[.158,1.30],[.156,1.30],[.156,.602],[.0480,.181]],64);
  both(d => { const at = z => [z*d, (z+.012)*d].sort((a, b) => a-b); w.ring(.186,.292,...at(.446),96).ring(.330,.440,...at(.762),96); return []; });
  w.ring(.4420,.4440,-.775,1.80,96);
  put(s, w, cf);
  const k = S(); for (let i = 0; i < 60; i++) { const t = TAU*(i+.5)/60; k.rod([.180*cos(t),.180*sin(t),.47],[.180*cos(t),.180*sin(t),1.75],.0045,5); }
  for (let i = 0; i < 96; i++) { const t = TAU*(i+.5)/96; k.rod([.4555*cos(t),.4555*sin(t),.785],[.4555*cos(t),.4555*sin(t),1.80],.0075,5); }
  put(s, k, cab, null, { cast: false });
  /* Half-shell cage that guides the tracker into place */
  put(s, S().ring(.5400,.5450,-.86,2.597,96,.008,PI-.008).ring(.5400,.5450,-.86,2.597,96,PI+.008,TAU-.008), cf);
  const e = S(); for (const z of [-.86,.80,1.81,2.58]) e.ring(z > 0 ? .470 : .520,.5385,z,z+.015,96); put(s, e, al);
});

build('Muon forward tracker', () => {
  const s = system('mft','trk','Muon forward tracker (MFT)',0x6f9c8c,'z −460 to −780 mm',[.55,.34,-.05, 0,0,-.6],
    'Five discs of silicon pixels between the collision point and the absorber. They measure muons before the absorber scatters them, which shows whether a muon was born in the collision or a few millimetres away.',
    [['Chips','936'],['Discs','5, each with two sensitive sides'],['Disc positions','z −46.0, −49.3, −53.1, −68.4, −76.8 cm'],['Coverage','−3.6 < η < −2.5']]);
  const si = makeMat(s, 0x3b5f96, .55, .26,'chipT'), cf = makeMat(s, 0x2a2c2f, .3, .5), flex = makeMat(s, 0xb98a3c, .35, .42), pcb = makeMat(s, 0x2f6b4f, .15, .5), al = makeMat(s, AL, .8, .35);
  /* Discs: z, plate radii, then for each side the first ladder x (cm), chips per ladder, first ladder next to the pipe and the distances of those ladders from the axis */
  const F = '233333333322', B = '223333333332', T = '2334433344332', Y0 = [2.006,2.26,2.166], Y3 = [1.96,3.195,3.36,3.3,2.43], Y4 = [2.585,3.615,3.76,3.705,2.96], rev = a => a.slice().reverse();
  const D = [[-.460,.0215,.124,[-7.945,F,4,Y0],[-10.755,B,5,rev(Y0)]],[-.493,.0215,.124,[-7.945,F,4,Y0],[-10.755,B,5,rev(Y0)]],[-.531,.0215,.138,[-9.645,T,5,[2.01,2.26,2.17]],[-10.755,T,5,[2.17,2.26,2.01]]],
    [-.684,.0235,.162,[-11.345,'3344444444444333',5,Y3],[-14.155,'3334444444444433',6,rev(Y3)]],[-.768,.0290,.176,[-13.045,'33445544444554433',6,Y4],[-14.155,'33445544444554433',6,rev(Y4)]]];
  const a = S(), f = S(), p = S(), b = S(), halves = [move(0,0,0), move(0,0,0,PI)];
  for (const [z, r0, r1, ...faces] of D) { p.ring(r0,r1,z-.0050,z+.0050,64,PI+.012,TAU-.012); b.ring(r1+.002,.186,z-.004,z+.004,64,PI+.012,TAU-.012);
    faces.forEach(([x0, n, i0, ys], q) => [...n].forEach((c, i) => { const x = (x0+1.7*i)/100, y = -(ys[i-i0] ?? .16)/100, L = c*.03015, d = q ? -1 : 1, at = (u, v) => [z+d*u, z+d*v].sort((a, b) => a-b);
      f.box(x-.0080,x+.0080,y-L-.004,y,...at(.0053,.0062)); a.box(x-.0075,x+.0075,y-L,y,...at(.0065,.0070)); })); }
  put(s, a, si, halves); put(s, f, flex, halves); put(s, p, cf, halves); put(s, b, pcb, halves);
  put(s, S().ring(.1875,.1885,-.79,-.461,64,PI+.012,TAU-.012), cf, halves); put(s, S().ring(.045,.186,-.7885,-.7845,64,PI+.012,TAU-.012), al, halves);
});

build('Time projection chamber', () => {
  const s = system('tpc','trk','Time projection chamber (TPC)',0x7fb0c8,'r 0.85–2.47 m',[6.2,4,6.4, 0,0,.3],
    'The largest detector of its kind. Particles leave trails of electrons in the gas. The central electrode, at 100 kV, pushes them to both ends, where chambers record where and when they arrive. This gives up to 152 points on every track.',
    [['Gas volume','88 m³, neon, CO₂, nitrogen'],['Length','5 m, two halves of 2.5 m'],['Central electrode','100 kV'],['Readout','72 GEM chambers, 524,160 pads'],['Longest drift time','about 100 µs']]);
  const fc = makeMat(s, 0xd0cdbc, .55, .3,'strips',{env:1.2}), sh = makeMat(s, 0xb9c4c9, .35, .42), al = makeMat(s, AL, .85, .34), ce = makeMat(s, 0x868c90, .4, .55,'none',{env:.7}), roc = makeMat(s, 0xb48a46, .55, .38,'roc'), pc = makeMat(s, 0x8f9a9f, .5, .45,'rocBack'), dk = makeMat(s, 0x55606a, .6, .42);
  put(s, S().ring(.7668,.788,-2.495,2.495,144).ring(2.580,2.601,-2.495,2.495,144), fc);
  put(s, S().ring(2.748,2.780,-2.51,2.51,144).revolve([[.612,-.74],[.615,-.74],[.615,.74],[.662,2.51],[.659,2.51],[.612,.74]],96).revolve([[.612,-.742],[.681,-2.51],[.684,-2.51],[.615,-.742]],96), sh);
  put(s, S().ring(.842,2.508,-.002,.002,144).ring(.836,.8415,-.012,.012,96).ring(2.5085,2.514,-.012,.012,144), ce);
  const M = both(d => SEC.map(a => place(a, { side: d }))), w = (r, k) => r*T10-k;
  put(s, trap(.848,1.3435,w(.848,.0035),w(1.3435,.0035),2.497,2.5115).extrude([[1.3465,-w(1.3465,.0035)],[2.484,-w(2.484,.0035)],[2.484,w(2.484,.0035)],[1.3465,w(1.3465,.0035)]],2.497,2.5115), roc, M);
  put(s, trap(.868,1.310,w(.868,.027),w(1.310,.027),2.5145,2.66).extrude([[1.370,-w(1.370,.027)],[2.399,-w(2.399,.027)],[2.399,w(2.399,.027)],[1.370,w(1.370,.027)]],2.5145,2.66), pc, M);
  const hole = (r0, r1, k) => SEC.map(a => [[r0,-w(r0,k)],[r1,-w(r1,k)],[r1,w(r1,k)],[r0,w(r0,k)]].map(([x, y]) => [x*cos(a)-y*sin(a), x*sin(a)+y*cos(a)]));
  put(s, S().extrude(circle(2.78,144),2.5145,2.602,'z',[circle(.690,72),...hole(.863,1.315,.022),...hole(1.365,2.404,.022)]), al, SIDES);
  put(s, S().extrude(circle(2.5175,144),2.806,2.886,'z',[circle(.805,72),...hole(.95,1.55,.05),...hole(1.68,2.40,.05)]), dk, SIDES);
  const r = S(), t = S(); for (let i = 0; i < 18; i++) { const a = TAU*i/18; for (const q of [.815,2.540]) r.rod([q*cos(a),q*sin(a),.02],[q*cos(a),q*sin(a),2.49],.020,14); for (const q of [.90,1.62,2.46]) t.rod([q*cos(a),q*sin(a),2.605],[q*cos(a),q*sin(a),2.803],.014,8); }
  put(s, r, makeMat(s, 0xe2dfd2, .05, .4), SIDES); put(s, t, al, SIDES);
});

build('Interaction trigger', () => {
  const s = system('fit','trk','Fast interaction trigger (FIT)',0xc98f4e,'z +3.2, +3.4, −0.8 m',[1.9,1.2,5.6, 0,0,3.3],
    'Small fast detectors close to the beam on both sides. They tell when a collision happened to within 20 trillionths of a second, how central it was, and at which point along the beam. Two outer pairs of scintillators sit 17 and 20 m away.',
    [['FT0 modules','24 at z +3.35 m, 28 at z −0.82 m'],['FT0 time resolution','about 17 ps'],['FV0','scintillator ring, 1.44 m across, 40 cells'],['FDD','z +17.0 m and −19.5 m']]);
  const qz = makeMat(s, 0xbfd3da, .1, .08), bd = makeMat(s, 0x35393d, .5, .45), sc = makeMat(s, 0xb9cbdc, .05, .18), fb = makeMat(s, 0xd9d6c8, .05, .5), al = makeMat(s, AL, .8, .36), pm = makeMat(s, 0x4a4f54, .6, .4);
  const q = S().box(-.0265,.0265,-.0265,.0265,0,.020), b = S().box(-.0290,.0290,-.0290,.0290,.0205,.062), X = [-.1225,-.0615,-.0005,.0615,.1225], A = [];
  for (const d of [1,-1]) for (const x of X) A.push([x,d*(x === -.0005 ? .1353 : .122)],[x,d*(x === -.0005 ? .0743 : .061)]); for (const x of [.0748,.1358]) A.push([x,0],[-x,0]);
  const M = A.map(([x, y]) => move(x, y, 3.33));
  /* The muon side modules lie on a sphere around the collision point */
  const C = []; for (const x of [-.1504,-.0903,-.030,.030,.0903,.1504]) for (const y of [-.1516,-.0917,-.0314,.0314,.0917,.1516]) { const r = hypot(x, y); if (r > .06 && r < .20) { const v = new THREE.Vector3(x, y, -Math.sqrt(.826*.826-r*r)), Z = v.clone().normalize(), U = new THREE.Vector3(-1,0,0).addScaledVector(Z, Z.x).normalize(); C.push(new THREE.Matrix4().makeBasis(U, Z.clone().cross(U), Z).setPosition(v)); } }
  put(s, q, qz, [...M, ...C]); put(s, b, bd, [...M, ...C]);
  put(s, S().ring(.215,.235,3.33,3.40,64).ring(.237,.250,-.875,-.815,64), al);
  /* FV0: 5 rings of 8 cells, optical fibres and 48 photomultipliers in one tray */
  const R = [.0401,.0730,.1290,.2125,.3870,.7210], cell = S(); for (let i = 0; i < 5; i++) cell.ring(R[i]+.0008,R[i+1]-.0008,3.18,3.22,12,.0008/R[i],PI/4-.0008/R[i]);
  put(s, cell, sc, around(8)); put(s, S().ring(.05,.80,3.224,3.236,96).revolve([[.24,3.239],[.80,3.239],[.80,3.325],[.74,3.325],[.70,3.262],[.24,3.262]],96), fb);
  put(s, S().ring(.826,.831,3.165,3.475,96).ring(.458,.824,3.466,3.472,96).ring(.050,.824,3.166,3.172,96).ring(.457,.462,3.29,3.463,96), al);
  put(s, S().add(S().disc(.030,3.328,3.455,16), move(.785,0,0)), pm, around(48));
  put(s, S().add(S().disc(.016,2.89,3.163,12), move(.88,0,0)).box(.80,.90,-.02,.02,3.476,3.49).box(.834,.90,-.02,.02,3.17,3.30), al, around(4, {}, .5));
  /* FDD: two layers of four plates, cut out around the pipe */
  const d = S(), P = [[.046,0]]; P.push([.216,0],[.216,.181],[0,.181]); for (let i = 0; i <= 6; i++) { const t = PI/2*(1-i/6); if (i < 6) P.push([.046*cos(t), .046*sin(t)]); }
  for (const z of [-.02,.02]) d.extrude(P.map(([x, y]) => [x+.002, y+.002]), z-.0127, z+.0127);
  put(s, d, sc, [16.967,-19.54].flatMap(z => [0,1].flatMap(k => [move(0,0,z,k*PI), new THREE.Matrix4().makeRotationY(PI).premultiply(move(0,0,0,k*PI)).setPosition(0,0,z)])));
});
