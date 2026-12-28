// Inner detector: Pixel, SCT, TRT
import { PI, TAU, OCT, sin, cos } from '../../../shared/js/util.js';
import { S, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';

build('Pixel detector', () => {
  const s = system('pixel','id','Pixel',0x4a6fa8,'r 33.5–150 mm',[.62,.34,.86, 0,0,.02],
    'The silicon detector closest to the collision point. Four barrel layers, including the IBL, and three discs on each side record the first points of a track.',
    [['Barrel r','33.5 / 50.5 / 88.5 / 122.5 mm'],['Staves','14 / 22 / 38 / 52'],['Disc z','±495, 580, 650 mm'],['Pixels','about 92 million']]);
  const si = makeMat(s, 0x35568c, .55, .26,'silicon'), flex = makeMat(s, 0xc08a3a, .35, .4), carbon = makeMat(s, 0x26282b, .3, .5), chip = makeMat(s, 0x8f979f, .7, .3), al = makeMat(s, AL, .8, .35);
  const stave = (lens, w) => {
    const a = S(), f = S(), c = S(), k = S(), L = lens.reduce((p, q) => p+q, 0)/2; let e = -L;
    c.extrude([[.0012,-w*.46],[.0012,w*.46],[.0048,w*.2],[.0062,0],[.0048,-w*.2]], -L-.012, L+.012);
    k.rod([.0042,0,-L-.05],[.0042,0,L+.05],.0017,8);
    for (let i = 0; i < lens.length; i++) { const len = lens[i], z = e+len/2, o = (i%2)*.0009; e += len;
      a.box(-.0009-o,-.0004-o,-w/2,w/2,z-len*.49,z+len*.49);
      f.box(-.0014-o,-.001-o,-w*.42,w*.42,z-len*.42,z+len*.42);
      k.box(-.0021-o,-.0015-o,-w*.1,w*.1,z-.003,z+.003);
    }
    return [a, f, c, k];
  };
  const M13 = Array(13).fill(.0616), IBL = [...Array(4).fill(.0205), ...Array(12).fill(.04136), ...Array(4).fill(.0205)]; // IBL: 12 planar + 8 3D
  for (const [r, n, lens, w, t] of [[.0335,14,IBL,.0188,.2443],[.0505,22,M13,.0182,.35],[.0885,38,M13,.0182,.35],[.1225,52,M13,.0182,.35]]) {
    const [a, f, c, k] = stave(lens, w), M = around(n, { r, tilt: t });
    put(s, a, si, M); put(s, f, flex, M); put(s, c, carbon, M); put(s, k, chip, M);
  }
  const dz = [.495,.580,.650], mod = z => S().box(.0888,.1496,-.0085,.0085,z,z+.0006);
  for (const z of dz) {
    put(s, S().ring(.0885,.152,z-.002,z+.002,64), carbon, [place(0), place(0,{side:-1})]);
    put(s, mod(z+.0026), si, both(d => around(24,{side:d}))); put(s, mod(z-.0034), si, both(d => around(24,{side:d},.5)));
    put(s, S().box(.095,.143,-.0055,.0055,z+.0034,z+.0039), flex, both(d => around(24,{side:d})));
  }
  // octagonal space frame
  const fr = S(), R = .178;
  for (let i = 0; i < 8; i++) { const a = OCT*i, b = OCT*(i+1), P = (t, z) => [R*cos(t), R*sin(t), z];
    for (const z of [-.7,-.45,-.15,.15,.45,.7]) fr.rod(P(a,z),P(b,z),.0028,6);
    fr.rod(P(a,-.7),P(a,.7),.0028,6);
    [-.7,-.45,-.15,.15,.45].forEach((z, j, A) => fr.rod(P(j%2?a:b,z),P(j%2?b:a,A[j+1]??.7),.002,6));
  }
  put(s, fr, carbon);
  // service quarter panels
  const q = S(), qp = S();
  for (let i = 0; i < 8; i++) { const a = OCT*(i+.5); q.ring(.17,.173,.74,3.1,6,a-.33,a+.33);
    for (let j = -3; j <= 3; j++) { const t = a+j*.09; qp.rod([.178*cos(t),.178*sin(t),.74],[.178*cos(t),.178*sin(t),3.1],.0026,6); } }
  const sd = [place(0), place(0,{side:-1})]; put(s, q, carbon, sd); put(s, qp, al, sd);
});

build('Semiconductor tracker', () => {
  const s = system('sct','id','SCT',0x6d93c4,'r 0.30–0.56 m',[1.9,1.1,2.4, 0,0,.3],
    'A tracker built from 4,088 silicon strip modules. Four barrel layers and nine discs on each side measure how a track curves.',
    [['Barrel r','299 / 371 / 443 / 514 mm'],['Barrel modules','2,112'],['End-cap modules','1,976'],['Strip pitch','80 µm']]);
  const si = makeMat(s, 0x54789f, .6, .24,'silicon'), hy = makeMat(s, 0xb98235, .3, .42), carbon = makeMat(s, 0x232528, .35, .42), al = makeMat(s, AL, .85, .32);
  const L = .749;
  [[.299,32],[.371,40],[.443,48],[.514,56]].forEach(([r, n]) => {
    const a = S(), h = S();
    for (let i = 0; i < 12; i++) { const z = -L+.0625+i*(2*L-.125)/11, o = (i%2)*.004;
      a.box(.012+o,.0135+o,-.0318,.0318,z-.063,z+.063); h.box(.0137+o,.0165+o,-.037,.037,z-.014,z+.014); h.box(.006,.012+o,-.006,.006,z-.008,z+.008); }
    const M = around(n, { r: r-.012, tilt: -.19 });
    put(s, a, si, M); put(s, h, hy, M);
    put(s, S().ring(r-.022,r-.019,-L-.02,L+.02,96), carbon);
    put(s, S().ring(r-.024,r+.012,L+.022,L+.03,96), al, [place(0), place(0,{side:-1})]);
    const p = S(); for (const y of [-.02,.02]) p.rod([0,y,-L-.02],[0,y,L+.02],.0018,6); put(s, p, al, around(n, { r: r-.014 }));
  });
  const Z = [.8538,.934,1.0915,1.2999,1.3997,1.7714,2.1152,2.505,2.7202];
  const rings = { o:[.4388,.560,.058,.071,52], m:[.3376,.4550,.054,.070,40], i:[.275,.340,.044,.054,40] };
  const has = ['om','omi','omi','omi','omi','omi','om','om','o'];
  const tz = (r0, r1, w0, w1, z0, z1) => S().extrude([[r0,-w0/2],[r1,-w1/2],[r1,w1/2],[r0,w0/2]], z0, z1);
  Z.forEach((z, d) => {
    const r0 = has[d].includes('i') ? .272 : has[d].includes('m') ? .334 : .434, sd = [place(0), place(0,{side:-1})];
    put(s, S().ring(r0,.567,z-.004,z+.004,96), carbon, sd);
    for (const k of has[d]) { const [a, b, w0, w1, n] = rings[k], f = k === 'm' ? -1 : 1;
      for (const h of [0, 1]) { const zz = z + f*(.0065+h*.003), M = both(q => around(n/2,{side:q},h/2));
        put(s, tz(a,b,w0,w1,zz-.0007,zz+.0007), si, M);
        put(s, S().box(k==='o'?b-.016:a-.002, k==='o'?b+.004:a+.018, -w0*.42, w0*.42, zz+.0008, zz+.0026), hy, M); } }
  });
  const c = S().ring(.568,.571,.80,2.78,96); for (let i = 0; i < 24; i++) { const t = TAU*i/24; c.rod([.576*cos(t),.576*sin(t),.8],[.576*cos(t),.576*sin(t),2.95],.004,6); }
  put(s, c, carbon, [place(0), place(0,{side:-1})]);
});

build('Transition radiation tracker', () => {
  const s = system('trt','id','TRT',0xb98a4d,'r 0.56–1.08 m',[3.2,1.8,3.9, 0,0,.6],
    'About 300,000 straw tubes, each 4 mm across. They typically give 36 hits per track and identify electrons by transition radiation.',
    [['Barrel radius','0.56–1.07 m'],['Barrel modules','3 layers × 32'],['End-cap wheels','20 per side'],['Straw diameter','4 mm']]);
  const st = makeMat(s, 0xa8763c, 0, .55,'trtB'), se = makeMat(s, 0xa8763c, 0, .55,'trtE'), carbon = makeMat(s, 0x2a2b2d, .3, .45), pcb = makeMat(s, 0x2f6b4f, .15, .5), al = makeMat(s, AL, .85, .33);
  [[.566,.697,.055],[.703,.861,-.05],[.867,1.062,.045]].forEach(([r0, r1, sk]) => { // skewed trapezoidal module section
    const h = PI/32-.0016, P = (r, a) => [r*cos(a), r*sin(a)];
    const poly = k => [P(r0+k,-h-sk+k),P(r1-k,-h+sk+k),P(r1-k,sk),P(r1-k,h+sk-k),P(r0+k,h-sk-k),P(r0+k,-sk)];
    put(s, S().extrude(poly(.0035), -.712, .712), st, around(32));
    put(s, S().extrude(poly(0), .714, .722), carbon, both(d => around(32,{side:d})));
    put(s, S().box(r0+.02,r1-.02,-.028,.028,.724,.732).box(r0+.03,r1-.03,-.012,.012,.732,.742), pcb, both(d => around(32,{side:d})));
  });
  put(s, S().ring(1.066,1.072,-.75,.75,128).ring(.556,.560,-.75,.75,96), carbon);
  const A = [], w = S(), ri = S(), ro = S(), el = S();
  for (let i = 0; i < 12; i++) A.push([.848+i*.0725,.062]); for (let i = 0; i < 8; i++) A.push([1.745+i*.1215,.075]);
  for (const [z, t] of A) { w.ring(.644,1.004,z,z+t,128); ri.ring(.617,.643,z-.002,z+t+.002,128); ro.ring(1.005,1.018,z-.002,z+t+.002,128); 
    for (let i = 0; i < 32; i++) { const q = TAU*i/32; el.ring(1.024,1.06,z+.008,z+t-.008,2,q+.012,q+.18); } }
  const sd = [place(0), place(0,{side:-1})];
  put(s, w, se, sd); put(s, ri, carbon, sd); put(s, ro, al, sd); put(s, el, pcb, sd);
});
