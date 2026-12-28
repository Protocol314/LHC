// Central solenoid, barrel toroid, end-cap toroids
import * as THREE from 'three';
import { PI, TAU, D2R, OCT, sin, cos, tan, min, max } from '../../../shared/js/util.js';
import { S, circle, rect, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';

build('Central solenoid', () => {
  const s = system('sol','mag','Central solenoid',0xc77a4a,'2 T',[5.4,3.2,5.6, 0,0,0],
    'A superconducting coil around the inner detector that produces a 2 T field. It shares a vacuum vessel with the LAr barrel to keep material in front of the calorimeter low.',
    [['Length','5.3 m'],['Inner / outer diameter','2.46 / 2.56 m'],['Field','2 T'],['Current','7.73 kA'],['Turns','1,154']]);
  const cu = makeMat(s, 0xc57b4c, .85, .32,'coilZ'), al = makeMat(s, 0xc4c8ca, .9, .28), sh = makeMat(s, 0xcfd2d3, .95, .18);
  put(s, S().ring(1.232,1.262,-2.65,2.65,160), cu);
  const c = S().ring(1.2635,1.278,-2.69,2.69,160);
  for (const z of [-2.69,-2.655,2.655,2.69]) c.ring(1.2785,1.296,z-.012,z+.012,160);
  for (let i = -8; i <= 8; i++) if (i) c.ring(1.2785,1.286,i*.29-.005,i*.29+.005,128); // LHe cooling pipes
  put(s, c, al);
  put(s, S().ring(1.196,1.199,-2.8,2.8,128).ring(1.318,1.321,-2.8,2.8,128), sh);
  const t = S(); for (let i = 0; i < 12; i++) { const a = TAU*(i+.5)/12; t.rod([1.29*cos(a),1.29*sin(a),2.68],[1.35*cos(a+.16),1.35*sin(a+.16),3.05],.008,8); }
  put(s, t, al, [place(0), place(0,{side:-1})]);
});

build('Barrel toroid', () => {
  const s = system('bt','mag','Barrel toroid',0xd9702c,'8 coils, 25.3 m',[27,16,31, 0,0,0],
    'Eight racetrack coils, each over 25 m long, create a doughnut-shaped field outside the calorimeters. Every coil has its own vacuum vessel, and 16 rings of struts hold them together.',
    [['Length','25.3 m'],['Inner / outer diameter','9.4 / 20.1 m'],['Coils','8, 120 turns each'],['Current','20.5 kA'],['Field','0.5 T (peak 3.9 T)'],['Weight','830 t']]);
  const ves = makeMat(s, 0xc2c6c8, .78, .32,'bands'), al = makeMat(s, 0xb4b9bc, .82, .38), con = makeMat(s, 0xb9794f, .8, .38,'turns'), cas = makeMat(s, 0x9aa3aa, .85, .3), shd = makeMat(s, 0xd8c9a0, .9, .22), bolt = makeMat(s, 0x595e62, .85, .4), pipe = makeMat(s, 0xd3d6d7, .95, .2);
  const xc = (4.7+10.05)/2, H = 4.3, L = 24.25, R = 1.35, C = around(8, {}, .5);
  put(s, S().race(xc,0,H,L,R,circle(.525,28),{round:true,cs:14}).race(xc,0,H,L,R,circle(.497,28),{round:'in',cs:14}), ves, C);
  put(s, S().race(xc,0,H,L,R,circle(.425,20),{round:true,cs:10}).race(xc,0,H,L,R,circle(.418,20),{round:'in',cs:10}), shd, C, {cast:false});
  put(s, S().race(xc,0,H,L,R,rect(.30,.34)), con, C, {cast:false});
  put(s, S().race(xc,0,H,L,R,rect(.05,.36,.195,0)).race(xc,0,H,L,R,rect(.05,.36,-.195,0))
     .race(xc,0,H,L,R,rect(.34,.03,0,.195)).race(xc,0,H,L,R,rect(.34,.03,0,-.195)), cas, C, {cast:false});
  // ribs across the vacuum vessel
  const rib = S(), rb = S();
  for (let i = -3; i <= 3; i++) { const z = i*3.3;
    rib.box(5.78,8.97,-.16,.16,z-.02,z+.02).box(5.78,8.97,-.16,-.12,z-.16,z-.02).box(5.78,8.97,-.16,-.12,z+.02,z+.16).box(5.78,8.97,.12,.16,z-.16,z-.02).box(5.78,8.97,.12,.16,z+.02,z+.16);
    for (const x of [5.80,8.90]) rib.box(x,x+.05,-.3,.3,z-.3,z+.3);
    for (const x of [5.85,8.86]) for (const y of [-.24,.24]) for (const q of [-.24,.24]) rb.rod([x-.03,y,z+q],[x+.07,y,z+q],.022,6); }
  put(s, rib, al, C); put(s, rb, bolt, C);
  // voussoirs and struts between coils (8 inner + 8 outer rings)
  const zs = [1.65,4.95,8.25,11.9], notch = (cx, dir, n = 12) => Array.from({length:n+1}, (_, i) => { const t = PI/2-PI*i/n; return [cx+dir*.532*cos(t), .532*sin(t)]; });
  const vin = [[5.225,.66],[6.28,.50],[6.28,-.50],[5.225,-.66],...notch(5.225,1).reverse()], vout = [[9.525,.66],[8.72,.50],[8.72,-.50],[9.525,-.66],...notch(9.525,-1).reverse()];
  const vs = S(), vb = S();
  for (const z of zs) for (const q of [z,-z]) { vs.extrude(vin,q-.21,q+.21).extrude(vout,q-.21,q+.21);
    for (const [x,y] of [[5.95,.3],[5.95,-.3],[8.86,.3],[8.86,-.3],[6.1,0]]) vb.rod([x,y,q-.24],[x,y,q+.24],.035,8); }
  put(s, vs, al, C); put(s, vb, bolt, C);
  const strut = (r, w, h) => { // straight member between neighbouring coil planes (phi = ±22.5°), local x = radial
    const x = r*cos(OCT/2), y = r*sin(OCT/2)-.47, g = S();
    for (const z of zs) for (const q of [z,-z]) { g.box(x-h/2,x-h/2+.03,-y,y,q-w/2,q+w/2).box(x+h/2-.03,x+h/2,-y,y,q-w/2,q+w/2).box(x-h/2+.03,x+h/2-.03,-y,y,q-.016,q+.016);
      for (let i = -2; i <= 2; i++) g.box(x-h/2+.03,x+h/2-.03,i*y/2.6-.01,i*y/2.6+.01,q-w/2+.01,q-.016).box(x-h/2+.03,x+h/2-.03,i*y/2.6-.01,i*y/2.6+.01,q+.016,q+w/2-.01);
      for (const e of [-y,y]) g.box(x-h/2-.05,x+h/2+.05,min(e,e*1.012),max(e,e*1.012),q-w/2-.04,q+w/2+.04); }
    return g; };
  put(s, strut(6.0,.30,.26).add(strut(9.40,.34,.32), new THREE.Matrix4()), al, around(8));
  // cryogenic ring: helium line linking the coils
  const cr = S(); cr.revolve(circle(.085,14,9.5,-12.86), 160, 0, TAU, true); put(s, cr, pipe);
  put(s, S().rod([9.5,0,-12.8],[9.5,0,-12.45],.11,14), pipe, C);
});

build('End-cap toroids', () => {
  const s = system('ect','mag','End-cap toroids',0xe5a06a,'10.7 m diameter',[14,9,22, 0,0,10.2],
    'Magnets inserted into both ends of the barrel toroid. Eight coils share one cryostat and are rotated 22.5° so they interleave with the barrel coils.',
    [['Axial length','5.0 m'],['Inner / outer diameter','1.65 / 10.7 m'],['Coils','8 per side, 116 turns each'],['Current','20.5 kA'],['Peak field','4.1 T'],['Weight','239 t per side']]);
  const v = makeMat(s, 0xc9cccd, .7, .36), rb = makeMat(s, 0xa9afb2, .8, .38), con = makeMat(s, 0xb9794f, .8, .38,'turns'), cas = makeMat(s, 0x95a0a8, .85, .3), key_ = makeMat(s, 0xb6bfc5, .85, .3), bl = makeMat(s, 0x595e62, .85, .4), or_ = makeMat(s, 0xc4622a, .1, .5);
  const outline = (d, t) => { const P = []; for (let k = 0; k < 8; k++) { const c = OCT*k, hl = 11.5*D2R-t, hr = 8*D2R+t, a = 5.35-d, b = 4.45-d;
      P.push([a/cos(hl),c-hl],[a/cos(hl),c+hl],[b/cos(hr),c+OCT/2-hr],[b/cos(hr),c+OCT/2+hr]); } return P.map(([r,a]) => [r*cos(a), r*sin(a)]); };
  const sd = [place(0), place(0,{side:-1})], z0 = 7.95, z1 = 12.85, bore = circle(.865,64), oI = outline(.04,.008), oO = outline(0,0);
  const g = S().extrude(oO, z0+.05, z1-.05, 'z', [oI]).extrude(oO, z0, z0+.05, 'z', [bore]).extrude(oO, z1-.05, z1, 'z', [bore]).ring(.825,.865,z0,z1,64);
  put(s, g, v, sd);
  // outer wall stiffeners
  const r = S(), b = S();
  for (const z of [z0-.055,z1]) { for (const y of [-.42,.42]) r.box(1.05,5.2,y-.015,y+.015,z,z+.055); r.box(1.0,5.25,-.02,.02,z,z+.055); for (const x of [1.6,2.7,3.8,4.9]) r.box(x-.015,x+.015,-.405,.405,z,z+.05); }
  for (const z of [8.9,9.9,10.9,11.9]) r.box(5.352,5.39,-1.0,1.0,z-.02,z+.02);
  put(s, r, rb, both(d => around(8,{side:d})));
  for (const z of [z0-.075,z1+.02]) for (let i = 0; i < 9; i++) { const x = 1.2+i*.49; for (const y of [-.52,.52]) b.rod([x,y,z],[x,y,z+.055],.02,6); }
  put(s, b, bl, both(d => around(8,{side:d})));
  // cold mass: coils and keystone boxes
  const xc = 3.02, zc = 10.4, H = 3.7, L = 4.0, R = .75, C = both(d => around(8,{side:d}));
  put(s, S().race(xc,zc,H,L,R,rect(.36,.28)), con, C);
  put(s, S().race(xc,zc,H,L,R,rect(.05,.32,.215,0)).race(xc,zc,H,L,R,rect(.05,.32,-.215,0)).box(1.45,4.55,-.03,.03,8.75,12.05), cas, C);
  const kb = S(), t = tan(OCT/2), bx = (a, b0, th) => { const w = q => q*t-.36; return [[a,-w(a)],[b0,-w(b0)],[b0,w(b0)],[a,w(a)]]; };
  kb.extrude(bx(1.7,4.1),8.55,12.25,'z',[bx(1.8,4.02).map(([x,y]) => [x, y*.9])]); for (const z of [8.65,10.4,12.15]) kb.extrude(bx(1.8,4.02).map(([x,y]) => [x,y*.89]), z-.03, z+.03);
  put(s, kb, key_, both(d => around(8,{side:d},.5)));
  // service tower
  put(s, S().rod([5.36,0,12.45],[8.75,0,12.45],.24,24).rod([8.6,0,12.45],[8.9,0,12.45],.34,24).rod([5.36,0,12.45],[5.5,0,12.45],.36,24), v, [place(PI/2), place(-PI/2,{side:-1})]);
  put(s, S().box(5.36,5.5,-.7,.7,8.3,8.5).box(5.36,5.5,-.7,.7,11.3,11.5), or_, both(d => [place(d>0?-PI/2:PI/2,{side:d})]));
});
