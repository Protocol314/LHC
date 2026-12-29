// Transition radiation detector, time of flight, HMPID and the frame that carries them
import * as THREE from 'three';
import { TAU, D2R } from '../../../shared/js/util.js';
import { S, place, both, rect } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, CU, build } from '../../../shared/js/systems.js';
import { HOLE, T10, trap, sectors } from '../dims.js';

const box = (r0, r1, h0, h1, r2, r3, h2, h3, z0, z1, s = S()) => s.extrude([[r0,-h0],[r1,-h1],[r1,h1],[r0,h0]], z0, z1, 'z', [[[r2,-h2],[r3,-h3],[r3,h3],[r2,h2]]]); // hollow trapezoid

build('Transition radiation detector', () => {
  const s = system('trd','pid','Transition radiation detector (TRD)',0x9a86b8,'r 2.9–3.7 m',[8.5,5.5,8.6, 0,.4,.6],
    'Fast electrons give off X-rays when they pass through fibre mats. Six layers of xenon-filled chambers catch them, which separates electrons from the far more common pions.',
    [['Chambers','522 in 18 sectors'],['Channels','1.15 million'],['Layers','6'],['Gas','xenon and CO₂'],['Sector','7.0 m long']]);
  const ch = makeMat(s, 0xb4b8ba, .3, .45,'trd'), al = makeMat(s, AL, .85, .34), el = makeMat(s, 0x3f6d55, .2, .5), hose = makeMat(s, 0x3a3f45, .2, .6);
  const W = [.904,.948,.993,1.037,1.081,1.126], L = [1.24,1.24,1.31,1.38,1.45,1.47], mid = S(), side = S();
  for (let i = 0; i < 6; i++) { const r = 2.914+.126*i, bar = (z0, z1, s) => s.box(r,r+.1082,-W[i]/2,W[i]/2,z0,z1); bar(-.549,.549,mid); bar(.551,.549+L[i],side); bar(.551+L[i],.549+2*L[i],side); }
  put(s, mid, ch, sectors({}, HOLE)); put(s, side, ch, both(d => sectors({ side: d })));
  put(s, box(2.8843,3.6633,.4744,.6117,2.8893,3.6583,.4703,.6057,-3.51,3.51), al, sectors());
  const e = S(), h = S(); for (let i = 0; i < 6; i++) { const r = 2.914+.126*i; e.box(r+.01,r+.10,-W[i]/2+.03,W[i]/2-.03,3.518,3.540); h.box(r+.03,r+.08,W[i]/2-.09,W[i]/2-.04,3.543,3.60).box(r+.03,r+.08,-W[i]/2+.04,-W[i]/2+.09,3.543,3.60); }
  put(s, e, el, both(d => sectors({ side: d }))); put(s, h, hose, both(d => sectors({ side: d })));
});

build('Time of flight', () => {
  const s = system('tof','pid','Time of flight (TOF)',0xc9b26a,'r 3.7–4.0 m',[9,5.8,8.8, 0,.8,.6],
    'Measures the time a particle needs from the collision to this layer. With the momentum from the TPC, the speed gives the mass and so tells pions, kaons and protons apart. Each strip is a stack of thin glass plates with ten gas gaps.',
    [['Strips','1,593 glass resistive plate chambers'],['Channels','152,928'],['Area','141 m²'],['Strip','122 cm long, 10 gas gaps of 0.25 mm'],['Time resolution','about 56 ps']]);
  const st = makeMat(s, 0x8fb0a8, .15, .3,'mrpc'), al = makeMat(s, 0xc3bda6, .5, .42), el = makeMat(s, 0x3f6d55, .2, .5), cr = makeMat(s, 0x59636b, .5, .45);
  /* Strip tilt (degrees), height in the module and z (cm) for one half of a sector, from TOF/base/Geo.h */
  const A = [6.30,5.31,4.25,3.19,2.12,1.06, 27.26,26.28,25.30,24.31,23.31,22.31,21.30,20.29,19.26,18.24,17.20,16.16,15.11,14.05,13.00,11.93,10.87,9.80,8.74, 43.99,43.20,42.40,41.59,40.77,39.94,39.11,38.25,37.40,36.53,35.65,34.76,33.87,32.96,32.05,31.13,30.19,29.24,12.33];
  const H = [10.645,5.165,10.095,4.995,10.085,4.835, 7.905,8.235,8.605,9.045,10.205,3.975,5.915,7.765,10.205,3.635,5.885,8.005,10.505,4.395,7.325,10.235,4.655,7.495,10.515, 8.405,7.725,8.405,7.765,8.285,7.745,7.865,7.905,7.895,7.885,7.705,7.395,7.525,7.645,7.835,7.965,8.365,9.385,3.255];
  const Z = [41.35,35.37,27.91,21.20,13.94,7.06, 194.57,186.38,178.25,170.13,161.78,156.62,148.10,139.72,131.23,125.87,117.61,109.44,101.29,95.46,87.36,79.37,73.17,65.33,57.71, 364.14,354.88,344.49,335.31,325.44,316.51,307.11,297.91,288.84,279.89,271.20,262.62,253.84,245.20,236.56,228.06,219.46,210.63,206.09];
  const T = Z.map((z, i) => [z/100, A[i], 3.862-H[i]/100, i < 6]); T.push([.4928,0,3.862-.02705,true]);
  const at = (z, a, r) => new THREE.Matrix4().makeRotationY(-a*D2R).setPosition(r, 0, z), one = [[0,0,3.862-.10385,true], ...T, ...T.map(([z, a, r, m]) => [-z, -a, r, m])];
  const M = one.flatMap(([z, a, r, m]) => sectors({}, m ? HOLE : []).map(q => q.multiply(at(z, a, r))));
  put(s, S().box(-.0125,.0125,-.61,.61,-.052,.052), st, M, { cast: false });
  const sh = (z0, z1) => box(3.710,4.000,3.71*T10-.010,4*T10-.010,3.7165,3.9945,3.7165*T10-.0165,3.9945*T10-.0165,z0,z1), fe = (z0, z1) => trap(3.925,3.965,.60,.61,z0+.03,z1-.03);
  put(s, sh(-.534,.534), al, sectors({}, HOLE)); put(s, fe(-.534,.534), el, sectors({}, HOLE));
  for (const [a, b] of [[.538,2.000],[2.004,3.706]]) { put(s, sh(a, b), al, both(d => sectors({ side: d }))); put(s, fe(a, b), el, both(d => sectors({ side: d }))); }
  put(s, S().box(3.73,3.97,-.60,-.02,3.712,3.90).box(3.73,3.97,.02,.60,3.712,3.90), cr, both(d => sectors({ side: d })));
});

build('Space frame', () => {
  const s = system('frame','inf','Space frame',0x9aa0a2,'r 2.8–4.2 m',[10,6,10, 0,0,0],
    'An 18-sided steel structure that holds the TPC, TRD and TOF. It stands on two rails that run through the magnet, so the inner detectors can be slid out for work.',
    [['Outer diameter','8.45 m'],['Length','7.5 m'],['Sectors','18'],['Rails','2, supported inside the magnet (simplified)']]);
  const st = makeMat(s, 0x9aa1a4, .7, .42), dk = makeMat(s, 0x59626a, .6, .45), B = [-3.725,-3.395,-2.285,-.715,.715,2.285,3.395,3.725], C = [-3.725,-2.975,-1.75,-.50,.50,1.75,2.975,3.725];
  /* A flat lattice panel or web: each bay is divided by a diagonal bar */
  const lattice = (s, h0, h1, zs, w, c0, c1, axis) => { const holes = []; for (let i = 0; i+1 < zs.length; i++) { const a = zs[i]+w/2, b = zs[i+1]-w/2, d = w*.9; if (b-a < .5) { holes.push([[h0,a],[h1,a],[h1,b],[h0,b]]); continue; }
      const f = i%2 ? -1 : 1, H = [[h0,a+d],[h1-d*.8,b],[h0,b]], K = [[h0+d*.8,a],[h1,a],[h1,b-d]]; for (const q of [H, K]) holes.push(f > 0 ? q : q.map(([u, v]) => [h0+h1-u, v])); }
    return s.extrude([[h0-w,zs[0]-.04],[h1+w,zs[0]-.04],[h1+w,zs.at(-1)+.04],[h0-w,zs.at(-1)+.04]], c0, c1, axis, holes); };
  const p = lattice(S(), -.634, .634, B, .08, 4.08, 4.16, 'x'), q = lattice(S(), -.4137, .4137, C, .08, 2.80, 2.87, 'x'), r = lattice(S(), 3.005, 4.055, B, .08, -.0075, .0075, 'y');
  put(s, p, st, sectors()); put(s, q, st, sectors()); put(s, r, st, Array.from({ length: 18 }, (_, i) => place(TAU*i/18)));
  const k = S(); for (const x of [1,-1]) { const b = (a, c, ...v) => k.box(Math.min(a*x,c*x), Math.max(a*x,c*x), ...v); b(4.32,4.52,-.70,-.65,-6.0,6.0); b(4.40,4.44,-.90,-.70,-6.0,6.0); b(4.32,4.52,-.95,-.90,-6.0,6.0);
    for (const z of [-5.4,-2.2,2.2,5.4]) { b(4.34,4.50,-3.76,-.953,z-.10,z+.10); } }
  for (const x of [1,-1]) for (const z of [-3.56,3.56]) k.extrude([[4.27*x,-.45],[4.36*x,-.45],[4.50*x,-.647],[4.24*x,-.647]],z-.10,z+.10);
  put(s, k, dk);
});

build('Ring imaging detector', () => {
  const s = system('hmpid','pid','Ring imaging detector (HMPID)',0x8a6fae,'r 4.7–5.2 m',[9.5,5.4,3.4, 4.2,2.6,.2],
    'Seven modules on one side identify fast particles. A particle crossing a layer of liquid gives off a cone of light. The size of the ring it draws on a layer of caesium iodide gives the speed.',
    [['Modules','7'],['Active area','10 m²'],['Radiator','liquid C₆F₁₄, 15 mm'],['Photocathode','caesium iodide'],['Channels','161,280']]);
  const al = makeMat(s, AL, .85, .32), rad = makeMat(s, 0xc3d2d8, .1, .08), pad = makeMat(s, CU, .6, .4,'pads'), el = makeMat(s, 0x3f6d55, .2, .5,'rocBack'), cr = makeMat(s, 0x667079, .65, .45);
  const M = [[19.5,10],[0,10],[19.5,30],[0,30],[-19.5,30],[0,50],[-19.5,50]].map(([t, p]) => new THREE.Matrix4().makeRotationZ(p*D2R).multiply(new THREE.Matrix4().makeRotationY(-t*D2R)).multiply(new THREE.Matrix4().makeTranslation(.07,0,0)));
  put(s, S().extrude(rect(1.463,1.422),4.65,4.95,'x',[rect(1.403,1.362)]).extrude(rect(1.400,1.358),4.651,4.656,'x'), al, M);
  const r = S(); for (const z of [-.45,0,.45]) r.box(4.670,4.695,-.665,.665,z-.2065,z+.2065); put(s, r, rad, M);
  const c = S(), e = S(); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const y = (i-.5)*.665, z = (j-1)*.42; c.box(4.900,4.920,y-.322,y+.322,z-.202,z+.202); e.box(4.953,4.99,y-.300,y+.300,z-.19,z+.19); }
  put(s, c, pad, M); put(s, e, el, M);
  const k = S(); for (const y of [-.62,0,.62]) k.box(5.00,5.06,y-.03,y+.03,-.71,.71); for (const z of [-.66,.66]) k.box(5.063,5.12,-.70,.70,z-.03,z+.03); put(s, k, cr, M);
});
