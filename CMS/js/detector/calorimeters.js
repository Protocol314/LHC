// Electromagnetic and hadron calorimeters
import * as THREE from 'three';
import { PI, TAU, D2R, sin, cos, tan, hypot, min } from '../../../shared/js/util.js';
import { S, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { SIDES, trap } from '../dims.js';

const T10 = tan(10*D2R), rot = new THREE.Matrix4();
/* Tapered bar along x: length l, front width a, rear width b */
const bar = (l, a, b, ay = a, by = b) => { const s = S(), F = [[0,-ay/2,-a/2],[0,ay/2,-a/2],[0,ay/2,a/2],[0,-ay/2,a/2]], R = [[l,-by/2,-b/2],[l,by/2,-b/2],[l,by/2,b/2],[l,-by/2,b/2]];
  s.quad(...F, [-1,0,0]); s.quad(...R, [1,0,0]); const ty = (by-ay)/2/l, tz = (b-a)/2/l;
  s.quad(F[0],F[1],R[1],R[0],[-tz,0,-1]); s.quad(F[3],F[2],R[2],R[3],[-tz,0,1]); s.quad(F[0],F[3],R[3],R[0],[-ty,-1,0]); s.quad(F[1],F[2],R[2],R[1],[-ty,1,0]); return s; };

build('Crystal calorimeter', () => {
  const s = system('eb','cal','Crystal calorimeter, barrel (EB)',0x8fb7c4,'r 1.24–1.77 m',[4.4,2.6,4.8, 0,0,.7],
    'Transparent lead tungstate crystals, almost all metal by weight, stop electrons and photons and turn their energy into light. Every crystal points close to the collision point, tilted by 3 degrees so that no particle slips through a gap.',
    [['Crystals','61,200'],['Supermodules','36, 1,700 crystals each'],['Crystal','22 × 22 × 230 mm'],['Front face radius','1.29 m'],['Coverage','|η| < 1.479']]);
  const cr = makeMat(s, 0xa9cfd9, .05, .12,'xtal'), al = makeMat(s, AL, .85, .32), el = makeMat(s, 0x4e6f63, .2, .5,'tower'), cf = makeMat(s, 0x35383b, .3, .5);
  /* 17 crystal types along the beam: front and rear width (mm) and the gap before each group of five (ebalgo.xml) */
  const BF = [23.592,22.22,22.342,22.464,22.605,22.601,22.545,22.672,22.822,23.078,23.142,23.29,23.466,23.706,23.874,24.062,24.285], BR = [25.484,26.223,26.283,26.314,26.341,26.182,25.953,25.92,25.902,26.001,25.883,25.858,25.864,25.946,25.955,25.991,26.071];
  const GAP = [.43,.03,.01,.01,.01,.255,.01,.01,.01,.915,.025,.01,.01,1.33,.01,.09,.01], R0 = 1290, row = []; let q = [R0,0], t = 0;
  for (let i = 0; i < 85; i++) { const k = i/5|0, f = BF[k], a = t+Math.atan((BR[k]-f)/460), g = .35+(i%5 ? 0 : GAP[k]), n = [-sin(a),cos(a)], d = [cos(t),sin(t)];
    q = [q[0]-sin(t)*g, q[1]+cos(t)*g]; const u = (R0-q[0]-f/2*n[0])/d[0], p = [q[0]+u*d[0], q[1]+u*d[1]];
    row.push([(p[0]+f/2*n[0])/1000, (p[1]+f/2*n[1])/1000, a, k]); q = [p[0]+f*n[0], p[1]+f*n[1]]; t = 2*a-t; }
  for (let k = 0; k < 17; k++) { const R = row.slice(k*5, k*5+5), wide = min(.0252, ...R.map(([r, , a]) => (r+.23*cos(a))*D2R*.985-.0004));
    put(s, bar(.23,BF[k]/1000,BR[k]/1000,.0218,wide), cr, both(d => R.flatMap(([r, z, a]) => Array.from({ length: 360 }, (_, j) => place(((j/20|0)*20+10+(j%20-9.5)*.985)*D2R, { side: d, r, z, tilt: 3*D2R }).multiply(rot.makeRotationY(-a))))), { cast: false }); }
  const T = both(d => around(18, { side: d }, .5)), a0 = -9.85*D2R, a1 = 9.85*D2R;
  put(s, S().revolve([[1.240,.012],[1.252,.012],[1.252,2.672],[1.413,3.036],[1.400,3.040],[1.240,2.680]], 8, a0, a1), cf, T);
  put(s, S().revolve([[1.545,.012],[1.572,.012],[1.518,1.2],[1.452,2.905],[1.500,3.030],[1.474,3.036],[1.424,2.915],[1.492,1.2]], 8, a0, a1).ring(1.745,1.765,.012,3.036,8,a0,a1), al, T);
  put(s, S().revolve([[1.585,.014],[1.735,.014],[1.735,3.030],[1.512,3.030],[1.466,2.905],[1.530,1.2]], 8, a0, a1), el, T);

  const e = system('ee','cal','Crystal calorimeter, end caps (EE)',0x6fa3b5,'z ±3.0–3.9 m',[2.9,1.8,5.9, 0,0,3.1],
    'Two D-shaped halves per side hold crystals in blocks of 5 × 5. In front of them the preshower, two sheets of lead with silicon strips behind, tells single photons from pairs that arrive close together.',
    [['Crystals','14,648'],['Crystal','28.6 × 28.6 × 220 mm'],['Radius','0.32–1.5 m'],['Preshower sensors','4,288 silicon, 61 × 61 mm'],['Coverage','1.479 < |η| < 3.0']]);
  const ce = makeMat(e, 0xa5ccd8, .05, .12,'xtalE'), ae = makeMat(e, AL, .85, .32), cb = makeMat(e, 0x3a3d40, .3, .5), pb = makeMat(e, 0x6d7278, .5, .55), si = makeMat(e, 0x54789f, .6, .24,'silicon'), pe = makeMat(e, 0xd8d6c6, 0, .6), pc = makeMat(e, 0x2f6b4f, .15, .5);
  /* Crystals on an x, y grid, all pointing 1.3 m behind the collision point. 1,831 per quarter */
  const D = 4.505, Z = 3.205, v = k => D*tan((Math.abs(k)-.5)*.0292/D)*Math.sign(k)+.004*Math.sign(k), V = new THREE.Vector3(), X = new THREE.Vector3(1,0,0), Q = new THREE.Quaternion(), P = new THREE.Vector3(), one = new THREE.Vector3(1,1,1);
  const point = (x, y, z) => { V.set(x, y, D).normalize(); const m = new THREE.Matrix4().makeBasis(V.clone(), new THREE.Vector3(0,1,0).addScaledVector(V, -V.y).normalize(), new THREE.Vector3()); // bar axis away from the focus
    const Y = new THREE.Vector3().setFromMatrixColumn(m, 1); return new THREE.Matrix4().makeBasis(V, Y, new THREE.Vector3().crossVectors(V, Y)).setPosition(x+V.x*z, y+V.y*z, Z+V.z*z); };
  const cells = []; for (let i = 1; i <= 50; i++) for (let j = 1; j <= 50; j++) { const r = hypot(i-.5, j-.5); if (r > 11 && r < 49.54) cells.push([i,j]); }
  const quad = L => L.flatMap(([i, j]) => [[i,j],[-i,j],[i,-j],[-i,-j]]), flip = m => new THREE.Matrix4().makeRotationX(PI).multiply(m), E = quad(cells).map(([i, j]) => point(v(i), v(j), 0));
  e.count = E.length; put(e, bar(.22,.02857,.02995), ce, [...E, ...E.map(flip)], { cast: false });
  const sc = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const r = hypot(i*5+2.5, j*5+2.5); if (r > 12 && r < 48) sc.push([i*5+3,j*5+3]); }
  const B = quad(sc).map(([i, j]) => point(v(i), v(j), .246)); put(e, bar(.085,.1455,.148), cb, [...B, ...B.map(flip)], { cast: false });
  const half = [0,PI].flatMap(a => [[-PI/2+a+.006, PI/2+a-.006]]), dee = (o, r0, r1, z0, z1) => { half.forEach(([a, b]) => o.ring(r0,r1,z0,z1,48,a,b)); return o; };
  put(e, dee(dee(dee(S(), .354,1.715,3.595,3.655), 1.690,1.712,3.66,3.975), .300,.308,3.19,3.590), ae, SIDES);
  const bx = S(); for (let i = 0; i < 36; i++) { const m = place(TAU*(i+.5)/36); bx.add(S().box(.62,1.02,-.036,.036,3.665,3.80).box(1.06,1.62,-.062,.062,3.665,3.83), m); } put(e, bx, pc, SIDES);
  // preshower
  put(e, dee(dee(S(), .420,1.225,3.018,3.0273), .420,1.225,3.060,3.0637), pb, SIDES); put(e, dee(dee(S(), .311,1.310,2.977,3.012), .311,1.387,3.105,3.170), pe, SIDES);
  put(e, dee(dee(S(), .400,1.240,3.0285,3.0315), .400,1.240,3.069,3.072), ae, SIDES);
  const pads = []; for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) { const x = (i+.5)*.0625, y = (j+.5)*.0625, r = hypot(x,y); if (r > .445 && r < 1.205) pads.push([x,y]); }
  put(e, S().box(-.0305,.0305,-.0305,.0305,-.0003,.0003), si, [3.038,3.080].flatMap(z => both(d => pads.map(([x, y]) => place(0, { side: d, r: x, y, z: z+(Math.round(y/.0625-.5)&1 ? .002 : 0) })))));
});

build('Hadron calorimeter', () => {
  const s = system('hb','cal','Hadron calorimeter, barrel (HB)',0xb08d4a,'r 1.78–2.88 m',[7.2,4.2,8.0, 0,0,1.2],
    'Flat brass plates alternate with plastic scintillator tiles. Protons, neutrons and pions break up in the brass, and the tiles measure the shower they make.',
    [['Radius','1.78–2.88 m'],['Wedges','18 per half barrel'],['Brass plates','9 × 50.5 mm, 6 × 56.5 mm'],['Scintillator layers','17'],['Coverage','|η| < 1.39']]);
  const br = makeMat(s, 0xb39552, .8, .36,'brass'), st = makeMat(s, 0x8d949a, .85, .35), sc = makeMat(s, 0xdfe7dc, .0, .35,'tileH'), pc = makeMat(s, 0x4a5a4e, .3, .5), cab = makeMat(s, 0x2f3438, .1, .7);
  const end = r => r < 1.9275 ? r*tan(60.1*D2R)-.00443 : r < 2.0272 ? r*tan(62.1*D2R)-.00311 : r < 2.6992 ? 2.298+r*tan(37*D2R) : r < 2.75 ? 4.332 : 4.017;
  const b = S(), p = S(), f = S(), plate = (o, r0, r1, g = .0015) => trap(r0, r1, r0*T10-g, r1*T10-g, .001, end(r0), o);
  // tile trays: 3.7 mm of scintillator between plastic covers
  let r = 1.775; const tile = (r0, w) => plate(p, r0, r0+w, .004);
  tile(r+.0025,.009); plate(f,r+.0145,r+.0645); r += .0765;
  for (let i = 1; i <= 15; i++) { const w = i < 10 ? .060 : .066; tile(r+.0010,.0074); plate(b,r+.0095,r+w); r += w; }
  plate(f,r,r+.075); tile(r+.0765,.009);
  const W = both(d => around(18, { side: d }, .5));
  put(s, b, br, W); put(s, f, st, W); put(s, p, sc, W, { cast: false });
  put(s, S().box(2.792,2.868,-.235,.235,4.022,4.325).box(2.81,2.84,-.12,.12,4.325,4.36), pc, W);
  const c = S(); for (const k of [-.75,-.25,.25,.75]) c.revolve([[1.965,3.775],[2.045,3.885],[2.705,4.375],[2.930,4.385],[2.930,4.415],[2.690,4.410],[2.030,3.920],[1.950,3.805]], 2, (k-.2)*10*D2R, (k+.2)*10*D2R); put(s, c, cab, W);

  const e = system('he','cal','Hadron calorimeter, end caps (HE)',0x9a7b3f,'z ±3.9–5.54 m',[6.2,3.6,9.4, 0,0,4.5],
    'Brass discs with scintillator tiles in between, bolted to the iron end-cap yoke. HE sits in the full magnetic field, which is one reason for choosing non-magnetic brass. Much of that brass came from old naval shell casings.',
    [['z position','±3.90–5.54 m'],['Brass plates','78 mm'],['Scintillator gaps','9 mm'],['Outer radius','2.64 m'],['Coverage','1.3 < |η| < 3.0']]);
  const b2 = makeMat(e, 0xa98b4a, .8, .36,'brass'), t2 = makeMat(e, 0xdfe7dc, 0, .35,'tileE'), s2 = makeMat(e, 0x8d949a, .85, .35), p2 = makeMat(e, 0x4a5a4e, .3, .5);
  const out = z => z < 4.464 ? 2.0+(z-3.983)*1.32704 : z < 5.169 ? 2.639 : 2.459, hb = S(), ht = S();
  const sect = (o, z0, z1, g, r0 = z0*.0998, r1 = out(z0)) => trap(r0, r1, r0*T10-g, r1*T10-g, z0, z1, o);
  sect(hb,3.900,3.974,.001,1.72,1.88);
  for (let i = 0; i < 18; i++) { const z = 3.983+i*.087; sect(hb,z,z+.078,.0008); if (z+.087 < 5.53) sect(ht,z+.0789,z+.0862,.004); }
  put(e, hb, b2, W); put(e, ht, t2, W, { cast: false });
  put(e, S().revolve([[.675,5.545],[2.51,5.545],[2.51,5.641],[1.15,5.641],[1.15,5.674],[.85,5.674],[.85,6.59],[.675,6.59]],72), s2, SIDES);
  put(e, S().box(2.475,2.66,-.21,.21,5.185,5.53), p2, W);

  const f0 = system('hf','cal','Forward calorimeter (HF)',0xa0a4a0,'z ±11.15–12.8 m',[6.5,3.4,17.5, 0,0,12.2],
    'Steel blocks threaded with about a thousand kilometres of quartz fibre catch particles that fly close to the beam. Fast shower particles make Cherenkov light in the fibres. HF also measures the luminosity.',
    [['z position','±11.15–12.80 m'],['Radius','0.125–1.60 m'],['Absorber','steel, 1.65 m deep'],['Wedges','18 per side'],['Coverage','2.9 < |η| < 5.2']]);
  const fb = makeMat(f0, 0x8b9094, .7, .45,'fibre'), fq = makeMat(f0, 0xc9c4a4, 0, .5,'bundle'), pm = makeMat(f0, 0x3f5f86, .3, .5), sh = makeMat(f0, 0x9aa3a6, .55, .5,'layers'), po = makeMat(f0, 0xd8d6c6, 0, .6), rd = makeMat(f0, 0xa83c30, .25, .45);
  put(f0, S().ring(.1249,1.595,11.1495,12.8005,5,-9.94*D2R,9.94*D2R), fb, W);
  put(f0, S().revolve([[.150,12.806],[1.580,12.806],[1.420,13.24],[1.070,13.24],[.420,12.95]], 4, -9.3*D2R, 9.3*D2R), fq, W);
  put(f0, S().ring(1.0,1.52,13.255,13.50,72).ring(1.0,1.52,13.52,13.745,72), sh, SIDES);
  put(f0, S().box(1.02,1.45,-.150,.150,13.75,14.15), pm, W);
  put(f0, S().ring(1.600,1.695,11.15,14.30,72), po, SIDES); put(f0, S().ring(1.700,2.098,11.15,14.30,72), sh, SIDES); put(f0, S().ring(2.100,2.150,11.15,14.30,72).ring(2.150,2.190,11.15,11.30,72).ring(2.150,2.190,14.15,14.30,72).ring(1.62,2.15,14.302,14.36,72), rd, SIDES);
});
