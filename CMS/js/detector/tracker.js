// Pixel detector and silicon strip tracker
import * as THREE from 'three';
import { PI, TAU, D2R, sin, cos } from '../../../shared/js/util.js';
import { S, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { SIDES, trap } from '../dims.js';

const rotX = a => new THREE.Matrix4().makeRotationX(a), rotY = a => new THREE.Matrix4().makeRotationY(a);

build('Pixel detector', () => {
  const s = system('pixel','trk','Pixel detector',0x4a6fa8,'r 29–160 mm',[.72,.40,1.0, 0,0,.08],
    'The silicon detector closest to the collision point. Four barrel layers and three discs on each side take the first points of every track. The present version was installed in 2017, with a new innermost layer in 2021.',
    [['Barrel radii','29 / 68 / 109 / 160 mm'],['Barrel modules','96 / 224 / 352 / 512'],['Disc centres','±291, 396, 516 mm'],['Disc modules','672'],['Pixel size','100 × 150 µm']]);
  const si = makeMat(s, 0x35568c, .55, .26,'silicon'), flex = makeMat(s, 0xc08a3a, .35, .4), carbon = makeMat(s, 0x26282b, .3, .5), pcb = makeMat(s, 0x2f6b4f, .15, .5), al = makeMat(s, AL, .8, .35);
  // ladders with 8 modules each, every second ladder a little further out
  const a = S(), f = S(), c = S();
  for (let i = 0; i < 8; i++) { const z = (i-3.5)*.0672; a.box(-.0004,.0004,-.0093,.0093,z-.0333,z+.0333); f.box(.0004,.0008,-.0080,.0080,z-.0325,z+.0325).box(.0008,.0014,-.0018,.0018,z-.004,z+.004); }
  c.box(-.0010,-.0004,-.0085,-.0045,-.272,.272).box(-.0010,-.0004,.0045,.0085,-.272,.272).box(-.0012,.0010,-.0105,.0105,.2705,.2735).box(-.0012,.0010,-.0105,.0105,-.2735,-.2705);
  const M = [[.029,12,.0018],[.068,28,.0020],[.109,44,.0020],[.160,64,.0020]].flatMap(([r, n, d]) => Array.from({ length: n }, (_, i) => place(TAU*i/n, { r: r+(i%2 ? d : -d) })));
  put(s, a, si, M); put(s, f, flex, M); put(s, c, carbon, M);
  const fl = S(); for (const [r0, r1] of [[.0255,.049],[.050,.0885],[.0895,.1345],[.1355,.1855]]) fl.ring(r0,r1,.2745,.2775,64);
  put(s, fl, carbon, SIDES);
  // three discs per side. Each has an inner and an outer ring of blades, turned by 20 degrees like a turbine
  const b = S().box(-.0333,.0333,-.0093,.0093,-.0004,.0004), bf = S().box(-.0325,.0325,-.0080,.0080,.0004,.0009).box(-.0325,.0325,-.0080,.0080,-.0009,-.0004), IN = [.338,.413,.508], OUT = [.309,.384,.479], B = [], R = S();
  const blades = (n, z, r, tilt) => B.push(...both(d => around(n, { side: d, r, z }, .5).map(m => m.multiply(rotY(tilt)).multiply(rotX(20*D2R)))));
  for (const z of IN) { blades(22, z, .0775, 12*D2R); for (const [r, w] of [[.0425,.002],[.1125,.002]]) R.ring(r,r+w,z-.012,z+.012,64); }
  for (const z of OUT) { blades(34, z, .1285, 0); for (const [r, w] of [[.0935,.0015],[.1630,.002]]) R.ring(r,r+w,z-.010,z+.010,96); }
  put(s, b, si, B); put(s, bf, flex, B); put(s, R, carbon, SIDES);
  // service cylinders
  const q = S().ring(.1685,.1700,.292,2.39,96).ring(.1730,.1745,.292,2.39,96).ring(.2160,.2175,-1.105,1.105,96), e = S(), k = S();
  for (let i = 0; i < 16; i++) { const t = TAU*(i+.5)/16; for (let j = 0; j < 4; j++) { const z = .62+j*.44; e.add(S().box(.150,.156,-.022,.022,z,z+.36), place(t)); k.add(S().box(.1575,.1635,-.007,.007,z,z+.34), place(t)); }
    k.rod([.163*cos(t+.12),.163*sin(t+.12),.56],[.163*cos(t+.12),.163*sin(t+.12),2.36],.003,6); }
  const sup = S(), cab = S(); for (let i = 0; i < 24; i++) { const t = TAU*i/24; sup.ring(.1800,.1815,.30,2.48,3,t+.02,t+.242); cab.ring(.1825,.2080,1.0,2.48,2,t+.03,t+.10).ring(.1825,.1960,.30,1.0,2,t+.03,t+.23); }
  put(s, q, carbon, SIDES); put(s, e, pcb, SIDES); put(s, k, al, SIDES); put(s, sup, carbon, SIDES); put(s, cab, flex, SIDES);
});

/* Strip module rings on discs: front and back modules overlap */
const wedge = (r0, r1, n, over, t = .0004) => trap(r0, r1, r0*Math.tan(PI/n)*over, r1*Math.tan(PI/n)*over, -t, t);

build('Strip tracker', () => {
  const s = system('tib','trk','Strip tracker, inner (TIB, TID)',0x6d93c4,'r 0.24–0.54 m',[2.1,1.15,2.6, 0,0,.25],
    'Four barrel layers of silicon strip modules, closed by three small discs on each side. The modules sit on carbon fibre cylinders inside the outer barrel.',
    [['Barrel layers','4, r 255 / 339 / 419 / 498 mm'],['Barrel length','1.43 m'],['Discs','3 per side, z 0.79–1.05 m'],['Sensor thickness','320 µm']]);
  const si = makeMat(s, 0x54789f, .6, .24,'silicon'), hy = makeMat(s, 0xb98235, .3, .42), carbon = makeMat(s, 0x232528, .35, .42), al = makeMat(s, AL, .85, .32), pcb = makeMat(s, 0x2f6b4f, .15, .5);
  const L = .716;
  for (const [lo, n0, up, n1, cyl, t] of [[.239,26,.271,30,.253,.006],[.323,34,.355,38,.337,.006],[.4025,44,.4345,46,.4155,.008],[.482,52,.514,56,.495,.008]]) {
    const a = S(), h = S(); for (let i = 0; i < 12; i++) { const z = (i-5.5)*.1185, o = (i%2)*.003-.0015; a.box(o-.0004,o+.0004,-.0317,.0317,z-.0585,z+.0585); h.box(o+.0005,o+.0028,-.031,.031,z+.030,z+.056); }
    const M = [...around(n0, { r: lo, tilt: -9*D2R }), ...around(n1, { r: up, tilt: -9*D2R }, .5)];
    put(s, a, si, M); put(s, h, hy, M);
    put(s, S().ring(cyl,cyl+t,-L+.006,L-.006,96), carbon); put(s, S().ring(lo-.012,up+.016,L-.003,L+.012,96), al, SIDES);
  }
  const rings = [[.2313,.3419,24,0],[.3166,.4240,24,.035],[.3914,.5070,40,-.035]];
  for (const z of [.791,.9205,1.050]) { put(s, S().ring(.220,.229,z-.02,z+.02,96).ring(.5085,.5120,z-.02,z+.02,96).ring(.345,.352,z-.012,z+.012,96), carbon, SIDES);
    for (const [r0, r1, n, o] of rings) { const M = both(d => Array.from({ length: n }, (_, i) => place(TAU*i/n, { side: d, z: z+o*.55+(i%2 ? .005 : -.005) })));
      put(s, wedge(r0,r1,n,1.05), si, M); put(s, S().box(r1-.022,r1-.002,-.030,.030,.0005,.0024), hy, M); } }
  const sv = S().ring(.513,.519,.736,1.11,96), pp = S(); for (let i = 0; i < 24; i++) { const t = TAU*i/24; pp.ring(.250,.945,1.184,1.196,3,t+.01,t+.25); for (let j = 0; j < 5; j++) sv.add(S().box(.30+j*.13,.38+j*.13,-.030,.030,1.197,1.222), place(t+.131)); }
  put(s, sv, carbon, SIDES); put(s, pp, pcb, SIDES);

  const o = system('tob','trk','Strip tracker, outer barrel (TOB)',0x7fa3c9,'r 0.59–1.10 m',[3.4,1.9,4.0, 0,0,.3],
    'Six layers of long rods carry the outer barrel modules. With the full 3.8 T field, their long lever arm gives precise momentum measurements.',
    [['Layers','6, r 0.61–1.08 m'],['Rods','688'],['Length','2.2 m'],['Sensor thickness','500 µm'],['Whole strip tracker','15,148 modules, 198 m²']]);
  const s2 = makeMat(o, 0x5f86b4, .6, .24,'silicon'), h2 = makeMat(o, 0xb98235, .3, .42), c2 = makeMat(o, 0x25272a, .35, .42), cb = makeMat(o, 0x3a4a5c, .1, .6);
  const a = S(), h = S(), rod = S();
  for (let i = 0; i < 12; i++) { const z = (i-5.5)*.182, x = (i%2)*.004-.002; a.box(x-.0004,x+.0004,-.0482,.0482,z-.0935,z+.0935); h.box(x+.0005,x+.003,-.045,.045,z+.062,z+.090); }
  for (const y of [-.054,.0515]) rod.box(-.010,-.0085,y,y+.0025,-1.09,1.09).box(-.0085,.0085,y,y+.0012,-1.09,1.09).box(.0085,.010,y,y+.0025,-1.09,1.09);
  for (let i = 0; i <= 6; i++) { const z = (i-3)*.36; rod.box(-.0095,-.0075,-.0515,.0515,z-.004,z+.004); }
  const M = [[.592,.624,42,5.3571],[.676,.708,48,2.1601],[.764,.796,54,13.0309],[.852,.884,60,1.5802],[.949,.981,66,8.4397],[1.064,1.096,74,1.3779]].flatMap(([r0, r1, n, p]) => Array.from({ length: n }, (_, i) => place(p*D2R+TAU*i/n, { r: i%2 ? r1 : r0 })));
  put(o, a, s2, M); put(o, h, h2, M); put(o, rod, c2, M);
  const rib = S(); for (const z of [-1.1405,-.29,.29,1.1405]) for (const [r0, r1] of [[.549,.576],[.6424,.661],[.7265,.750],[.812,.838],[.899,.934],[1.000,1.046],[1.113,1.141]]) rib.ring(r0,r1,z-.0035,z+.0035,96);
  put(o, rib, c2); put(o, S().ring(1.142,1.160,-1.08,1.08,128), c2);
  // cables run along the outside to the ends, inside the tracker support tube
  const ca = S(); for (let i = 0; i < 48; i++) { const t = TAU*i/48; ca.ring(1.140,1.158,1.235,2.81,2,t+.012,t+.119).ring(.955,1.157,1.184,1.226,2,t+.012,t+.119); } put(o, ca, cb, SIDES);
  put(o, S().ring(1.181,1.192,-2.45,2.45,128).ring(1.193,1.195,-2.65,2.65,128).ring(1.221,1.223,-2.65,2.65,128), c2);
  const bh = S().ring(.309,1.053,2.865,2.870,96); for (let i = 0; i < 36; i++) { const t = TAU*i/36; bh.add(S().box(.68,.855,-.045,.045,2.871,2.905).box(.875,1.045,-.045,.045,2.871,2.905), place(t)); } put(o, bh, h2, SIDES);

  const e = system('tec','trk','Strip tracker, end caps (TEC)',0x5f7fa6,'z ±1.24–2.81 m',[3.0,1.8,4.9, 0,0,1.7],
    'Nine carbon fibre discs on each side, each fitted with 16 petals of wedge-shaped silicon modules. The discs further out drop their inner rings because the pixel services need the room.',
    [['Discs','9 per side'],['Petals','16 per disc'],['Module rings','up to 7'],['Radius','0.23–1.10 m'],['Modules','6,400']]);
  const s3 = makeMat(e, 0x4f7199, .6, .24,'silicon'), h3 = makeMat(e, 0xb98235, .3, .42), c3 = makeMat(e, 0x232528, .35, .42), pt = makeMat(e, 0x3b3e42, .3, .45,'petal'), cl = makeMat(e, 0x3a4a5c, .1, .6);
  const Z = [1.3225,1.4625,1.6025,1.7425,1.8825,2.0575,2.2475,2.4525,2.6675], first = [0,0,0,1,1,1,2,2,3], RG = [[.2536,.3388,24],[.3416,.4298,24],[.4107,.5214,40],[.5227,.6379,56],[.6243,.7664,40],[.7460,.9290,56],[.8709,1.0758,80]];
  RG.forEach(([r0, r1, n], k) => { const at = []; Z.forEach((z, d) => { if (k < first[d]) return; at.push(...both(q => Array.from({ length: n }, (_, i) => place(TAU*(i+.5)/n, { side: q, z: z+(i%2 ? 1 : -1)*(.036+(k%2)*.010) })))); });
    put(e, wedge(r0,r1,n,1.06), s3, at); put(e, S().box(r0+.002,r0+.020,-r0*Math.tan(PI/n)*.95,r0*Math.tan(PI/n)*.95,.0005,.0028), h3, at); });
  Z.forEach((z, d) => { const r0 = RG[first[d]][0]-.012;
    put(e, S().ring(d < 3 ? .229 : .309,1.103,z-.0084,z+.0084,96), c3, SIDES);
    put(e, S().ring(r0,1.099,-.005,.005,8,-15.1*D2R,15.1*D2R), pt, both(q => [...around(8, { side: q, z: z-.026 }), ...around(8, { side: q, z: z+.026 }, .5)])); });
  const tube = S().ring(.305,.308,1.72,2.81,96).ring(.223,.226,1.24,1.664,96), sv2 = S(); for (let i = 0; i < 16; i++) { const t = TAU*(i+.5)/16; sv2.ring(1.107,1.133,1.25,2.80,4,t-.10,t+.10); }
  put(e, tube, c3, SIDES); put(e, sv2, cl, SIDES);
});
