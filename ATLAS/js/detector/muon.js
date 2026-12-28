// Muon spectrometer: MDT, RPC, NSW, TGC
import * as THREE from 'three';
import { PI, D2R, tan, abs, max } from '../../../shared/js/util.js';
import { LG, SM, K8 } from '../dims.js';
import { S, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';

/* Shared muon chamber parts */
const TUBE = .026;
const seg = (z0, z1, n, gap) => { const L = (z1-z0-gap*(n-1))/n; return { L, c: Array.from({length:n}, (_, i) => z0+L/2+i*(L+gap)) }; };
function mdtBarrel(w, l, nl, k) { // k: half gap = k * 26 mm
  const h = k*TUBE, t = nl*TUBE, tb = S(), fr = S(), sv = S(), W = w/2, Z = l/2;
  tb.box(h,h+t,-W,W,-Z,Z).box(-h-t,-h,-W,W,-Z,Z);
  if (h > .05) { for (const y of [-W+.09,0,W-.09]) fr.box(-h,h,y-.012,y+.012,-Z+.02,Z-.02).box(-h,-h+.012,y-.05,y-.012,-Z+.02,Z-.02).box(h-.012,h,y+.012,y+.05,-Z+.02,Z-.02);
    for (const z of [-Z*.62,Z*.62]) for (const [a,b] of [[-W+.102,-.012],[.012,W-.102]]) fr.box(-.045,.045,a,b,z-.03,z+.03); }
  for (const x of [h+t*.12,-h-t*.88]) { sv.box(x,x+t*.76,W,W+.06,-Z*.72,Z*.72); fr.box(x+t*.1,x+t*.66,-W-.045,-W,-Z*.72,Z*.72); }
  return [tb, fr, sv, h+t];
}
function mdtEnd(r0, r1, w0, w1, z, nl = 3, k = 3) {
  const h = k*TUBE, t = nl*TUBE, tb = S(), fr = S(), sv = S(), P = (e, f = 0) => [[r0+f,-w0/2+e],[r1-f,-w1/2+e],[r1-f,w1/2-e],[r0+f,w0/2-e]];
  // stepped trapezoid: tubes get longer with radius
  const n = max(3, Math.round((r1-r0)/.24)), poly = []; for (let i = 0; i < n; i++) { const a = r0+(r1-r0)*i/n, b = r0+(r1-r0)*(i+1)/n, w = w0+(w1-w0)*(i+.5)/n; poly.push([a,w/2],[b,w/2]); }
  const full = [...poly, ...poly.slice().reverse().map(([x,y]) => [x,-y])];
  tb.extrude(full, h, h+t).extrude(full, -h-t, -h);
  const a = P(.10,.02); for (const s of [-1,1]) { const p = [[a[0][0], s*abs(a[0][1])],[a[1][0], s*abs(a[1][1])],[a[1][0], s*(abs(a[1][1])-.03)],[a[0][0], s*(abs(a[0][1])-.03)]]; fr.extrude(p, -h, h); }
  fr.box(r0+.02,r1-.02,-.015,.015,-h,h);
  const nn = Math.round((r1-r0)/.24); for (let i = 1; i < nn; i += 2) { const x = r0+(r1-r0)*(i+.5)/nn, w = (w0+(w1-w0)*(i+.5)/nn)/2; for (const q of [h+t*.12,-h-t*.88]) sv.box(x-.1,x+.1,w+.001,w+.05,q,q+t*.76); }
  const m = new THREE.Matrix4().makeTranslation(0,0,z);
  return [tb, fr, sv].map(g => ({ g, m }));
}

build('Muon chambers', () => {
  const s = system('mdtb','mu','Barrel MDT',0xa9b4bd,'r 5 / 7.5 / 10 m',[24,14,25, 0,0,0],
    'Precision chambers made of stacked 30 mm aluminium drift tubes. Three stations in and around the toroid field measure how muon tracks bend.',
    [['Layer radii','about 5 / 7.5 / 10 m'],['Sectors','8 large + 8 small'],['Tube diameter','29.97 mm'],['Resolution','about 80 µm per tube'],['Gas','93% Ar, 7% CO₂, 3 bar']]);
  const tb = makeMat(s, 0xc6ced3, .62, .36,'mdtB'), fr = makeMat(s, 0x8f979d, .8, .4), sv = makeMat(s, 0x4e6d86, .35, .45), rail = makeMat(s, 0x70777c, .8, .42);
  const lay = (secs, r, w, z0, z1, n, nl, k, gap = .05, skip = () => false) => {
    const { L, c } = seg(z0, z1, n, gap), [a, b, d] = mdtBarrel(w, L, nl, k), M = [];
    for (const p of secs) for (const z of c) for (const q of [z,-z]) if (!skip(z)) M.push(place(p,{r,z:q}));
    put(s, a, tb, M); put(s, b, fr, M); put(s, d, sv, M);
  };
  const all8 = K8;
  lay(all8.map(LG), 4.949, 2.67, .18, 6.62, 6, 4, 3);          // BIL
  lay(all8.map(SM), 4.55, 1.67, .18, 6.62, 7, 4, .15);        // BIS
  lay(all8.map(LG), 7.139, 3.55, .18, 9.50, 6, 3, 6);          // BML
  for (let i = 0; i < 3; i++) lay(all8.map(SM), 8.095, 3.07, i*3.3+.24, i*3.3+3.06, 2, 3, 3); // BMS (between coil ribs)
  lay(all8.map(LG), 9.50, 4.96, .18, 12.45, 6, 3, 6);         // BOL
  for (let i = 0; i < 3; i++) lay(all8.map(SM), 10.569, 3.77, i*3.3+.24, i*3.3+3.06, 2, 3, 6); // BOS, BOF
  lay(all8.map(SM), 10.569, 3.77, 10.14, 12.45, 1, 3, 6);
  // chamber rails
  const rl = S(); for (const y of [-1.45,1.45]) rl.box(6.62,6.70,y-.04,y+.04,-9.6,9.6).box(9.92,10.0,y*1.35-.04,y*1.35+.04,-12.5,12.5);
  put(s, rl, rail, K8.map(k => place(LG(k))));

  const e = system('mdte','mu','End-cap MDT',0x8fa0ae,'z 14 / 21.5 m',[19,11,34, 0,0,16],
    'Giant wheels of chambers for muons leaving close to the beam direction. They stand beyond the end-cap toroids and near the cavern end walls.',
    [['Middle wheel','z ±13.88 / 14.29 m'],['Outer wheel','z ±21.42 / 21.84 m'],['Extra chambers','z ±11.32 m (large)'],['Wheel diameter','about 25 m'],['Sectors','8 large + 8 small']]);
  const te = makeMat(e, 0xc2ccd2, .55, .38,'mdtE'), fe = makeMat(e, 0xa2aab0, .6, .42), se = makeMat(e, 0x4e6d86, .35, .45), gir = makeMat(e, 0xb3b9bc, .6, .42);
  const wheel = (edges, zL, zS, aL = 14.2, aS = 9.3) => { for (const [z, ang, sec] of [[zL,aL,LG],[zS,aS,SM]]) for (let i = 0; i < edges.length-1; i++) {
      const r0 = edges[i]+.015, r1 = edges[i+1]-.015, w = r => 2*r*tan(ang*D2R), P = mdtEnd(r0,r1,w(r0),w(r1),z);
      P.forEach(({g, m}, j) => put(e, g, [te,fe,se][j], both(d => K8.map(k => place(sec(k),{side:d}).multiply(m))))); } };
  wheel([1.78,2.9,4.5,6.4,8.3,10.1,11.85], 14.294, 13.878);
  wheel([3.3,4.9,6.6,8.4,10.2,11.95], 21.840, 21.424, 15.2, 9.97);
  wheel([5.95,7.4,8.75], 11.322, 11.322, 15, 0.0001);
  const frame = (z, n, r0, r1, rings, t = .09, w = .09) => { const sp = S().box(r0,r1,-w,-w+.02,z-t,z+t).box(r0,r1,w-.02,w,z-t,z+t).box(r0,r1,-w+.02,w-.02,z-.012,z+.012), q = S();
      for (const r of rings) q.ring(r-.07,r+.07,z-t*.78,z+t*.78,96); put(e, sp, gir, both(d => around(n,{side:d},.5))); put(e, q, gir, [place(0), place(0,{side:-1})]); };
  frame(14.545,16,1.95,12.25,[1.86,12.32]); frame(21.632,16,3.2,12.25,[3.1,12.32],.045);
});

build('Muon trigger chambers', () => {
  const s = system('rpc','mu','RPC (barrel trigger)',0xd8cda8,'3 layers',[21,13,21, 0,2,0],
    'Barrel trigger chambers whose thin gas gap gives nanosecond signals. They sit on both sides of the middle MDT layer and next to the outer one.',
    [['Large sector r','6.80 / 7.48 / 9.83 m'],['Small sector r','7.82 / 8.37 / 10.23 m'],['Gas gap','2 mm'],['Time resolution','about 1.5 ns'],['Coverage','|η| < 1.05']]);
  const p = makeMat(s, 0xcfc6a6, .25, .5,'rpc'), f = makeMat(s, 0x9fa6aa, .8, .4);
  const lay = (secs, r, w, t, z0, z1, n) => { const { L, c } = seg(z0,z1,n,.06), g = S().box(-t/2+.01,t/2-.01,-w/2+.02,w/2-.02,-L/2+.02,L/2-.02), q = S();
    for (const y of [-w/2,w/2-.02]) q.box(-t/2,t/2,y,y+.02,-L/2,L/2); for (const z of [-L/2,L/2-.02]) q.box(-t/2,t/2,-w/2+.02,w/2-.02,z,z+.02);
    const M = secs.flatMap(a => c.flatMap(z => [place(a,{r,z}), place(a,{r,z:-z})])); put(s, g, p, M); put(s, q, f, M); };
  lay(K8.map(LG),6.80,3.6,.10,.18,9.50,6); lay(K8.map(LG),7.478,3.7,.10,.18,9.50,6); lay(K8.map(LG),9.832,5.0,.09,.18,12.45,6);
  for (let i = 0; i < 3; i++) { const a = i*3.3+.24, b = i*3.3+3.06; lay(K8.map(SM),7.82,3.0,.09,a,b,2); lay(K8.map(SM),8.365,3.1,.09,a,b,2); lay(K8.map(SM),10.229,3.7,.09,a,b,2); }

  const n = system('nsw','mu','New Small Wheel (NSW)',0xc28f5a,'z ±7–7.8 m',[8.5,5,15.5, 0,0,7.4],
    'The inner wheel installed for Run 3. Layers of sTGC and Micromegas chambers handle both triggering and tracking at high background rates.',
    [['z position','about ±7.0–7.8 m'],['Radius','0.92–4.65 m (model)'],['Sectors','8 large + 8 small'],['Active layers','8 sTGC + 8 MM'],['Coverage','1.3 < |η| < 2.7']]);
  const tg = makeMat(n, 0xb98a52, .35, .45,'mm'), mm = makeMat(n, 0xb9c0c4, .75, .36,'mm'), sp = makeMat(n, 0xd9dcdd, .6, .4), el = makeMat(n, 0x3b7058, .15, .5), jd = makeMat(n, 0x5c6468, .6, .5);
  const tz = (r0,r1,w0,w1,z0,z1) => S().extrude([[r0,-w0/2],[r1,-w1/2],[r1,w1/2],[r0,w0/2]],z0,z1);
  for (const [sec, z, w0, w1] of [[LG,7.60,.70,2.28],[SM,7.22,.52,1.62]]) { const M = both(d => K8.map(k => place(sec(k),{side:d})));
    [[-.15,tg],[-.072,mm],[.012,mm],[.09,tg]].forEach(([o, m]) => put(n, tz(.92,4.65,w0,w1,z+o,z+o+.058), m, M));
    const fr = S(), e = S(), k = (w1-w0)/2/3.73;
    for (const s_ of [-1,1]) { const y0 = s_*w0/2, y1 = s_*w1/2, t = s_*.05; fr.extrude([[.90,y0],[4.67,y1],[4.67,y1+t],[.90,y0+t]],z-.16,z+.16);
      for (let i = 0; i < 12; i++) { const x = 1.1+i*.3, y = s_*(w0/2+(x-.92)*k-.07); e.box(x,x+.22,y-.05,y+.05,z+.149,z+.172); } }
    fr.box(4.66,4.72,-w1/2,w1/2,z-.16,z+.16);
    put(n, fr, sp, M); put(n, e, el, M); }
  put(n, S().ring(.62,.90,6.98,7.84,64).ring(.90,1.02,6.98,7.03,64), sp, [place(0), place(0,{side:-1})]);
  put(n, S().ring(.62,2.25,6.86-.02,6.93,96).ring(2.26,4.36,6.80,6.93,96), jd, [place(0), place(0,{side:-1})]);

  const t = system('tgc','mu','TGC (end-cap trigger)',0x7f9f8a,'z 13–15 m',[21,12,31, 0,0,14],
    'End-cap trigger chambers. Closely spaced wires make them fast, and they form three wheels in front of and behind the middle MDT wheel.',
    [['Wheel z','±13.44 / 14.73 / 15.15 m'],['Outer radius','10.68 / 11.92 / 11.92 m'],['Wire pitch','1.8 mm'],['Coverage','1.05 < |η| < 2.7']]);
  const pn = makeMat(t, 0x9db3a0, .15, .5,'tgc'), pf = makeMat(t, 0xc79a5c, .5, .42,'tgc'), fr = makeMat(t, 0xa7adb0, .75, .4), bx = makeMat(t, 0x3f5f78, .3, .5);
  for (const [z, r0, r1] of [[13.440,1.9,10.682],[14.733,2.526,11.917],[15.153,2.610,11.917]]) {
    [[r0,4.0,24],[4.0,5.5,48],[5.5,7.1,48],[7.1,8.8,48],...(r1 < 11 ? [[8.8,r1,48]] : [[8.8,10.4,48],[10.4,r1,48]])].forEach(([a, b, c], i) => {
      const k = tan(PI/c), g = .008; for (const h of [0,1]) { const zz = z+(h^(i%2)?.055:-.055), M = both(d => around(c/2,{side:d},h/2));
        put(t, S().extrude([[a+.01,-a*k-.01],[b-.01,-b*k-.01],[b-.01,b*k+.01],[a+.01,a*k+.01]],zz-.035,zz+.035), i ? pn : pf, M);
        put(t, S().box((a+b)/2-.25,(a+b)/2+.25,b*k*.35,b*k*.35+.09,zz+.035,zz+.08), bx, M); } });
    const zf = z+.2, ring = S(); for (const r of [r0-.08,4.0,7.1,10.4,12.42]) ring.ring(r-.06,r+.06,zf-.05,zf+.05,128); ring.ring(12.44,12.5,z-.1,zf+.05,160);
    put(t, ring, fr, [place(0), place(0,{side:-1})]);
    put(t, S().box(r0,12.36,-.05,-.035,zf-.05,zf+.05).box(r0,12.36,.035,.05,zf-.05,zf+.05).box(r0,12.36,-.035,.035,zf-.008,zf+.008), fr, both(d => around(24,{side:d},.25)));
  }
});
