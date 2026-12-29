// Electromagnetic calorimeters: EMCal, DCal, PHOS and CPV
import * as THREE from 'three';
import { D2R, sin, cos, tan } from '../../../shared/js/util.js';
import { S, place, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, CU, build } from '../../../shared/js/systems.js';

/* 24 rows of modules, each tilted by 1.5 degrees more so that all of them point at the collision region */
const LEN = .2567, W = .1226, ROWS = []; { let z = .008; for (let i = 0; i < 24; i++) { const t = 1.5*(i+.5)*D2R, d = .12*sin(t); z += d*tan(1.5*i*D2R)+.0015; ROWS.push([4.28+d/2, z+.06*cos(t), t]); z += .12*cos(t); } }
const row = n => { const y = n*W/2, b = .06+LEN*tan(.75*D2R); return S().extrude([[0,-.06],[LEN,-b],[LEN,b],[0,.06]],-y,y,'y'); }; // (radial, z, azimuth)
const rows = (angles, from) => both(d => angles.flatMap(a => ROWS.slice(from).map(([r, z, t]) => place(a*D2R, { side: d, r, z }).multiply(new THREE.Matrix4().makeRotationY(-t)))));

build('emcal', () => {
  const s = system('emcal','cal',0x7fae8a,[-7,10,8, -1.6,3.4,1.2]);
  const em = makeMat(s, 0xaeb7a4, .25, .45,'emc'), al = makeMat(s, AL, .85, .34), st = makeMat(s, 0x7b868d, .7, .42), el = makeMat(s, 0x59636b, .4, .5,'rack');
  const big = [90,110,130,150,170], low = [270,290,310], third = [183.3], z0 = 3.500, S1 = (a, f) => both(d => a.map(q => place(q*D2R, { side: d })));
  put(s, row(12), em, [...rows(big, 0), ...rows(low, 8)]); put(s, row(4), em, rows([183.3,323.3], 0));
  const back = (h, a) => S().box(4.572,4.592,-h,h,a,z0); put(s, back(.735,.01), al, S1(big)); put(s, back(.735,.99), al, S1(low)); put(s, back(.245,.01), al, S1([...third,323.3]));
  const cr = S(); for (const y of [-.38,.38]) cr.box(4.595,4.700,y-.22,y+.22,3.02,3.36); put(s, cr, el, S1([...big, ...low]));
  /* Support arches and beams between the supermodules */
  const f = S(), g = S(); for (const z of [-3.44,-1.10,1.10,3.44]) { f.ring(4.72,4.94,z-.05,z+.05,48,79*D2R,188*D2R); g.ring(4.72,4.94,z-.05,z+.05,32,259*D2R,329*D2R); }
  put(s, f, st); put(s, g, st);
  put(s, S().box(4.612,4.717,-.035,.035,.99,z0), st, S1([80,100,120,140,160,180,260,280,300,320])); put(s, S().box(4.612,4.717,-.035,.035,-.985,.985), st, [80,100,120,140,160,180].map(a => place(a*D2R)));
});

build('phos', () => {
  const s = system('phos','cal',0x5f9aa0,[6,-1.5,5.5, .6,-4.6,0]);
  const pw = makeMat(s, 0xa9cfd6, .05, .12,'pwo'), al = makeMat(s, AL, .8, .36), ins = makeMat(s, 0xc9c1a4, 0, .85), el = makeMat(s, 0x3f6d55, .2, .5,'rocBack'), cp = makeMat(s, CU, .6, .4,'pads'), fr = makeMat(s, 0x667079, .65, .45);
  for (const [list, h] of [[[250,270,290],.7216],[[310],.3608]]) { const M = list.map(a => place(a*D2R)), H = h+.058;
    put(s, S().box(4.602,4.780,-h,h,-.6314,.6314), pw, M);
    put(s, S().extrude([[-H,-.935],[H,-.935],[H,.935],[-H,.935]],4.49,5.33,'x',[[[-H+.006,-.929],[H-.006,-.929],[H-.006,.929],[-H+.006,.929]]]).box(4.491,4.495,-H+.008,H-.008,-.927,.927).box(5.325,5.329,-H+.008,H-.008,-.927,.927), al, M);
    put(s, S().extrude([[-H+.009,-.926],[H-.009,-.926],[H-.009,.926],[-H+.009,.926]],4.498,4.84,'x',[[[-h-.003,-.636],[h+.003,-.636],[h+.003,.636],[-h-.003,.636]]]).box(4.498,4.596,-h,h,-.632,.632), ins, M);
    const e = S(); for (let i = 0; i < 14; i++) { const z = (i-6.5)*.088; e.box(4.86,5.16,-h,h,z-.004,z+.004); } put(s, S().box(4.786,4.800,-h,h,-.632,.632), el, M); put(s, e, fr, M); }
  put(s, S().box(4.415,4.440,-.72,.72,-.64,.64), al, [place(270*D2R)]); put(s, S().box(4.4425,4.466,-.70,.70,-.62,.62), cp, [place(270*D2R)]);
});
