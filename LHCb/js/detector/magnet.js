// Dipole magnet
import * as THREE from 'three';
import { PI, sin, cos, max } from '../../../shared/js/util.js';
import { S } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { HALF, MAG, FLOOR, loft, solid } from '../dims.js';

/* The gap opens by 0.25 rad above and below, to match the cone of particles that LHCb accepts */
const SLOPE = .25, sn = sin(SLOPE), cs = cos(SLOPE);

build('Dipole magnet', () => {
  const s = system('dip','mag','Dipole magnet',0x3f6ea5,'z 3.0–7.8 m',[10.5,6.6,-1.6, 0,0,5.1],
    'Bends charged particles sideways, so that the curve of a track gives its momentum. Two aluminium coils, folded down at the sides, sit in a window of steel plates. The polarity is swapped regularly to cancel small differences between left and right.',
    [['Bending power','4 T·m'],['Weight','1,600 t, coils 54 t'],['Size','11 × 8 × 5 m'],['Power','4.2 MW, water-cooled'],['Yoke','27 plates per block, 10 cm thick']]);
  const fe = makeMat(s, 0x3c6594, .2, .48,'yoke'), pl = makeMat(s, 0x3c6594, .2, .48,'pillar'), co = makeMat(s, 0xc9c0a8, .1, .55,'coil'), st = makeMat(s, 0x8c9296, .7, .42), ft = makeMat(s, 0x59626a, .6, .45);
  /* Horizontal block. Local x across, y along the plates, z away from the gap. A, C, D: pole edge, top and end of the pocket for the coil. The edge at A is steeper than in the source, so that it clears the coil */
  const sec = (A, C, D, T) => { const d = .57, H = [[A,0],[C,d],[D,d],[D,0],[5.5,0],[5.5,T]]; return [...H, ...H.slice().reverse().map(([x, y]) => [-x, y])]; };
  const up = sec(1.6855,1.965,3.045,2.9677), dn = sec(2.785,3.065,3.8365,2.2784);
  const Y = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1,0,0), new THREE.Vector3(0,sn,cs), new THREE.Vector3(0,cs,-sn)).setPosition(0,1.4628+.002*cs,MAG-.002*sn);
  put(s, loft(up, dn, (x, h) => [x,-1.35,h], (x, h) => [x,1.35,h]), fe, HALF.map(h => h.clone().multiply(Y)));
  /* Pillars on both sides, cut away towards the back */
  const y = z => 1.8322+Math.tan(SLOPE)*(z-1.45), P = [[3.2,-1.65],[3.2,-.7045],[3.90,1.45],[5.5,1.45],[5.5,-1.65]], at = q => (x, z) => [x, q*y(z), z];
  put(s, loft(P, P, at(-1), at(1)), pl, HALF.map(h => h.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,MAG))));

  /* Coil: a flat ring, folded down by 45 degrees along two lines. Pairs of points in plan, on the edge of the hole and on the outside */
  const fold = z => 1.14782+.29842*(z+2.2745), top = ([x, z]) => 2.134-max(0, Math.abs(x)-fold(z)), T = .8155, lin = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0]+(b[0]-a[0])*(i+1)/n, a[1]+(b[1]-a[1])*(i+1)/n]), arc = (x, z, a, b, n) => Array.from({ length: n }, (_, i) => { const t = a+(b-a)*(i+1)/n; return [x+.4*cos(t), z+.4*sin(t)]; });
  const I = [[0,-1.475],[fold(-1.475),-1.475],...lin([fold(-1.475),-1.475],[1.735,-1.475],3),...arc(1.735,-1.075,-PI/2,-.387,8),...lin([1.735+.4*cos(.387),-1.075-.4*sin(.387)],[2.614+.4*cos(.387),1.075-.4*sin(.387)],10),...arc(2.614,1.075,-.387,PI/2,10),...lin([2.614,1.475],[fold(1.475),1.475],3),[0,1.475]];
  const O = [[0,-2.2745],[fold(-2.2745),-2.2745],...lin([1.148,-2.2745],[1.886,-2.2745],5),...lin([1.886,-2.2745],[2.552,-1.2385],6),...lin([2.552,-1.2385],[3.656,1.462],10),...lin([3.656,1.462],[3.134,2.2745],6),...lin([3.134,2.2745],[2.5053,2.2745],7).slice(0,-1).concat([[fold(2.2745),2.2745]]),[0,2.2745]];
  while (I.length < O.length) I.splice(-1,0,[I[I.length-2][0]*.5,1.475]); while (O.length < I.length) O.splice(-1,0,[O[O.length-2][0]*.5,2.2745]);
  const full = L => [...L, ...L.slice(1,-1).reverse().map(([x, z]) => [-x, z])], A = full(I), B = full(O), n = A.length, tri = [];
  const c4 = i => { const a = A[i%n], b = B[i%n]; return [[a[0],top(a),a[1]],[b[0],top(b),b[1]],[b[0],top(b)-T,b[1]],[a[0],top(a)-T,a[1]]]; };
  for (let i = 0; i < n; i++) { const p = c4(i), q = c4(i+1); for (let k = 0; k < 4; k++) { const l = (k+1)%4; tri.push([p[k],p[l],q[l]],[p[k],q[l],q[k]]); } }
  const M = HALF.map(h => h.clone().multiply(new THREE.Matrix4().makeRotationX(-SLOPE).setPosition(0,.37797,MAG+.35511)));
  put(s, solid(tri), co, M);
  /* Clamps and brackets that carry the coils */
  const k = S(); for (const x of [-.75,.75]) for (const q of [-1,1]) { const Z = (a, b) => [q*a, q*b].sort((u, v) => u-v); k.box(x-.13,x+.13,1.24,2.21,...Z(2.278,2.33)).box(x-.13,x+.13,2.138,2.21,...Z(1.62,2.276)).box(x-.13,x+.13,1.24,1.314,...Z(1.62,2.276)); } put(s, k, st, M);
  const f = S(); for (const x of [-4.4,-1.6,1.6,4.4]) f.box(x-.55,x+.55,-4.30,-4.012,3.25,5.75).box(x-.35,x+.35,FLOOR+.45,-4.303,3.45,5.55); f.box(-5.4,5.4,FLOOR,FLOOR+.447,3.2,5.8); put(s, f, ft);
});
