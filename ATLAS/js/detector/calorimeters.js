// LAr and tile calorimeters, cryostats
import * as THREE from 'three';
import { PI, TAU, sin, cos, tan, max } from '../../../shared/js/util.js';
import { S, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';

build('Electromagnetic calorimeter', () => {
  const s = system('emb','cal','EM barrel (LAr)',0xd2a24c,'r 1.4–2.0 m',[6.6,3.8,7.2, 0,.5,.8],
    'Accordion-folded lead absorbers with liquid argon in the gaps measure the energy of electrons and photons. The folds leave no cracks in azimuth.',
    [['Radius','1.4–2.0 m'],['Length','3.2 m per half-barrel'],['Absorbers','1,024 per half-barrel'],['Modules','16 per half-barrel'],['Thickness','at least 22 X₀']]);
  const acc = makeMat(s, 0xc79a4a, .75, .36,'accB'), g10 = makeMat(s, 0x8a7a4a, .1, .6), ss = makeMat(s, 0xaeb3b6, .9, .3), ps = makeMat(s, 0x5e8a6a, .1, .5), cb = makeMat(s, 0x35506e, .05, .65);
  const h = PI/16-.0012, half = d => around(16,{side:d});
  put(s, S().ring(1.470,2.005,.002,3.20,12,-h,h), acc, both(half));
  put(s, S().ring(1.448,1.468,.002,3.20,12,-h,h).ring(2.007,2.022,.002,3.20,12,-h,h), g10, both(half));
  put(s, S().ring(1.398,1.424,.006,3.10,5,-PI/32+.002,PI/32-.002), ps, both(d => around(32,{side:d})));
  const r = S(); for (let i = 0; i < 7; i++) { const z = .2+i*.46; r.revolve([[2.024,z-.035],[2.07,z-.035],[2.07,z-.022],[2.036,z-.012],[2.036,z+.012],[2.07,z+.022],[2.07,z+.035],[2.024,z+.035]], 128); }
  put(s, r, ss, [place(0), place(0,{side:-1})]);
  const mb = S(); for (let i = -3; i <= 3; i++) mb.box(1.50,1.98,i*.095-.028,i*.095+.028,3.204,3.218);
  put(s, mb, ps, both(half));
  const w = S(); for (let i = -6; i <= 6; i++) { const a = i*.028; w.rod([2.04*cos(a),2.04*sin(a),.1],[2.04*cos(a),2.04*sin(a),3.21],.006,5); }
  put(s, w, cb, both(half));
});

build('End-cap calorimeters', () => {
  const s = system('emec','cal','EM end-cap (EMEC)',0xe0b869,'z 3.7–4.3 m',[5.2,3.2,-.9, 0,0,3.9],
    'Lead and liquid argon as in the barrel, but with the accordion plates set radially like wheel spokes. The inner and outer wheels meet at |η| = 2.5.',
    [['z position','3.66–4.29 m'],['Thickness','63 cm'],['Inner / outer radius','0.33 / 2.10 m'],['Absorbers','768 outer, 256 inner'],['Modules','8 per side']]);
  const acc = makeMat(s, 0xd6ab58, .75, .36,'accE'), ss = makeMat(s, 0xaeb3b6, .9, .3), pcb = makeMat(s, 0x4f7f62, .1, .5);
  const h = PI/8-.002, z0 = 3.66, z1 = 4.29, m = 6.05, i = 11.09;
  put(s, S().revolve([[z0/m+.004,z0],[2.098,z0],[2.098,z1],[z1/m+.004,z1]],16,-h,h).revolve([[z0/i,z0],[z0/m-.004,z0],[z1/m-.004,z1],[z1/i,z1]],16,-h,h), acc, both(d => around(8,{side:d})));
  put(s, S().ring(2.100,2.136,z0-.01,z0+.03,128).ring(2.100,2.136,z1-.03,z1+.005,128).ring(.60,.615,z0-.03,z0-.004,96).ring(.315,.329,z0-.03,z0-.004,64), ss, [place(0), place(0,{side:-1})]);
  put(s, S().box(.75,1.95,-.012,.012,z0-.022,z0-.004), pcb, both(d => around(48,{side:d})));

  const h2 = system('hec','cal','Hadronic end-cap (HEC)',0xb87348,'z 4.3–6.1 m',[6.4,3.8,.6, 0,0,5.1],
    'A hadronic calorimeter of alternating copper plates and liquid argon gaps. Each end-cap has two wheels, one behind the other.',
    [['z position','4.30–6.11 m'],['Outer radius','2.03 m'],['Inner radius','0.372 → 0.475 m'],['Modules','32 per wheel'],['Copper plates','25 mm, then 50 mm'],['Liquid argon gap','8.5 mm']]);
  const c1 = makeMat(h2, 0xbf7a4d, .85, .34,'hec1'), c2 = makeMat(h2, 0xb06c42, .85, .36,'hec2'), rod = makeMat(h2, 0xb9bdbf, .9, .3);
  const wedge = (r0, z0, z1) => { const k = tan(PI/32), g = .0012; return S().extrude([[r0,-r0*k+g],[2.03,-2.03*k+g],[2.03,2.03*k-g],[r0,r0*k-g]], z0, z1); };
  put(h2, wedge(.372,4.30,4.5805).add(wedge(.475,4.589,5.1165), new THREE.Matrix4()), c1, both(d => around(32,{side:d}))); put(h2, wedge(.475,5.145,6.106), c2, both(d => around(32,{side:d})));
  const t = S(); for (const [r, y] of [[.7,0],[1.1,-.05],[1.1,.05],[1.5,-.08],[1.5,.08],[1.88,-.1],[1.88,.1]]) for (const [a, b] of [[4.292,4.3],[5.1165,5.145],[6.106,6.13]]) t.rod([r,y,a],[r,y,b],.016,6);
  t.box(2.032,2.06,-.05,.05,4.32,5.08).box(2.032,2.06,-.05,.05,5.17,6.08);
  put(h2, t, rod, both(d => around(32,{side:d})));

  const f = system('fcal','cal','Forward (FCal)',0x7d8288,'r 72–455 mm',[2.6,1.5,2.9, 0,0,5.2],
    'Built for the intense radiation next to the beam. Each hole in a metal matrix holds a rod electrode, with a liquid argon gap narrower than 1 mm.',
    [['z position','4.70–6.09 m'],['Radius','72–455 mm'],['Structure','1 copper + 2 tungsten'],['Depth','about 10 λ']]);
  const m1 = makeMat(f, 0xbd7d50, .8, .35,'fcal'), m2 = makeMat(f, 0x6d7278, .85, .38,'fcal'), pl = makeMat(f, 0xa86a40, .8, .42), sk = makeMat(f, 0xaab0b4, .9, .3);
  const sd = [place(0), place(0,{side:-1})];
  put(f, S().ring(.072,.452,4.70,5.15,96), m1, sd); put(f, S().ring(.079,.452,5.17,5.62,96).ring(.085,.452,5.64,6.09,96), m2, sd);
  put(f, S().ring(.095,.455,6.12,6.40,96), pl, sd); put(f, S().ring(.456,.472,4.66,6.40,96), sk, sd);
});

build('Cryostats', () => {
  const s = system('cryo','cal','LAr cryostats',0xc8ccce,'3 aluminium vessels',[7.8,4.6,9.4, 0,0,1.2],
    'Double-walled vacuum vessels that keep the liquid argon at about 88.5 K. There is one for the barrel and one for each end-cap.',
    [['Barrel diameter','4.5 m'],['Barrel length','6.8 m'],['End-cap diameter','4.5 m'],['End-cap length','3.17 m'],['Temperature','about 88.5 K'],['Vessel material','aluminium']]);
  const w = makeMat(s, 0xc3c7c9, .8, .34), c = makeMat(s, 0xa6b6c2, .75, .32), fe = makeMat(s, 0x6f7a83, .5, .45), pcb = makeMat(s, 0x3d6f86, .2, .5), cab = makeMat(s, 0x23272b, 0, .7), ft = makeMat(s, 0xd0d3d5, .95, .25);
  const vessel = (g, r0, t0, r1, t1, z0, z1, te) => g.ring(r0,r0+t0,z0,z1,144).ring(r1-t1,r1,z0,z1,144).ring(r0+t0,r1-t1,z0,z0+te,144).ring(r0+t0,r1-t1,z1-te,z1,144);
  put(s, vessel(S(),1.150,.012,2.25,.045,-3.40,3.40,.05), w);
  put(s, vessel(S(),1.365,.014,2.14,.035,-3.28,3.28,.045), c);
  const E = vessel(S(),.066,.006,2.25,.045,3.53,6.70,.05), Ec = vessel(S(),.0745,.004,2.17,.030,3.585,6.51,.04), sd = [place(0), place(0,{side:-1})];
  // flange bolt rings
  for (const z of [3.36,3.565,6.66]) E.ring(2.25,2.285,z-.03,z+.03,144);
  put(s, E, w, sd); put(s, Ec, c, sd);
  const bolts = S(); for (let i = 0; i < 6; i++) { const a = (i-2.5)*TAU/192; for (const z of [3.395,6.685]) bolts.rod([2.268*cos(a),2.268*sin(a),z-.01],[2.268*cos(a),2.268*sin(a),z+.02],.009,6); }
  put(s, bolts, ft, both(d => around(32,{side:d})));
  // signal feedthroughs and front-end crates (gap between barrel and extended barrel)
  const crate = S().box(2.62,3.30,-.17,.17,2.93,3.33), brd = S(), pip = S();
  for (let i = -7; i <= 7; i++) brd.box(3.302,3.33,i*.021-.004,i*.021+.004,2.95,3.31);
  pip.rod([2.24,0,3.2],[2.62,0,3.13],.09,14).disc(.001,0,.001,3);
  put(s, crate, fe, both(d => around(16,{side:d},.5))); put(s, brd, pcb, both(d => around(16,{side:d},.5))); put(s, pip, ft, both(d => around(16,{side:d},.5)));
  const cb = S(); for (let i = 0; i < 7; i++) { const y = (i-3)*.034; cb.rod([3.33,y,3.07+(i%3)*.07],[4.26,y*1.5,3.08+(i%3)*.08],.016,6); }
  put(s, cb, cab, both(d => around(16,{side:d},.5)));
  const ec = S().box(2.42,3.02,-.17,.17,6.24,6.62).rod([2.24,0,6.43],[2.42,0,6.43],.09,14); put(s, ec, fe, both(d => around(16,{side:d},.5)));
});

build('Tile calorimeter', () => {
  const mk = (id, name, size, view, z0, z1, sides, text, spec) => {
    const s = system(id,'cal',name,id==='tileb'?0x7fa08c:0x91b09c,size,view,text,spec);
    const t = makeMat(s, 0x8b9a94, .7, .42,'tile'), gd = makeMat(s, 0x5d7468, .35, .45), dr = makeMat(s, 0x2a2e30, .4, .5), pm = makeMat(s, 0xb4b9bb, .85, .32), lv = makeMat(s, 0x3b5f8a, .2, .5);
    const k = tan(PI/64), g = .0014, M = sides.flatMap(d => around(64,{side:d},.5)), ends = id==='tileb' ? both(d => around(64,{side:d},.5)) : M;
    const w = r => r*k-g;
    put(s, S().extrude([[2.285,-w(2.285)],[3.862,-w(3.862)],[3.862,w(3.862)],[2.285,w(2.285)]], z0, z1), t, M);
    // girder: flux return, and housing for the photomultiplier drawers
    const a = 3.866, b = 4.23, W = w(3.866), hw = .075;
    put(s, S().extrude([[a,-W],[b,-W],[b,W],[a,W]], z0, z1, 'z', [[[3.93,-hw],[4.13,-hw],[4.13,hw],[3.93,hw]]]), gd, M);
    put(s, S().box(3.945,4.115,-hw+.008,hw-.008,z0+.02,z1-.015), dr, M);
    const p = S(); for (let z = max(z0,0)+.22; z < z1-.1; z += .30) for (const y of [-.04,.04]) p.rod([4.231,y,z],[4.245,y,z],.018,8);
    put(s, p, pm, id==='tileb' ? ends : M);
    const ze = z1; put(s, S().box(3.95,4.11,-.065,.065,ze,ze+.13), lv, ends);
    const e = S().box(2.30,3.85,-w(2.3)+.012,-w(2.3)+.024,ze+.0005,ze+.012); for (let i = 0; i < 10; i++) { const r = 2.35+i*.1436; e.rod([r,.02,ze],[r,.02,ze+.014],.011,6); }
    put(s, e, pm, ends);
    return s;
  };
  mk('tileb','Tile barrel','r 2.28–4.25 m',[11,6.5,11.5, 0,0,0],-2.90,2.90,[1],
    'A hadronic calorimeter with plastic scintillating tiles staggered between steel plates. The outer girder also returns the solenoid flux.',
    [['Radius','2.28–4.25 m'],['Length','5.8 m'],['Modules','64 (5.6° each)'],['Tile thickness','3 mm'],['Radial rows','11']]);
  const e = mk('tilee','Tile extended barrel','z 3.5–6.1 m',[11.5,6.8,13, 0,0,4.2],3.53,6.13,[1,-1],
    'The tile calorimeter around each end-cap cryostat. Inner detector and LAr cables leave through the gap next to the barrel.',
    [['Radius','2.28–4.25 m'],['Length','2.6 m per side'],['z position','±3.53–6.13 m'],['Modules','64 per side'],['Gap to barrel','about 0.6 m']]);
  const it = makeMat(e, 0x8b9a94, .7, .42,'tile'), k = tan(PI/64), W = r => r*k-.004;
  put(e, S().extrude([[3.44,-W(3.44)],[3.862,-W(3.862)],[3.862,W(3.862)],[3.44,W(3.44)]],3.40,3.525), it, both(d => around(64,{side:d},.5)));
});
