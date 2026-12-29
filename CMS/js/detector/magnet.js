// Solenoid and iron return yoke
import * as THREE from 'three';
import { PI, TAU, D2R, sin, cos } from '../../../shared/js/util.js';
import { S, circle, place, around, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { WHEELS, WH, SEC, T15, YOKE, TAIL, DISCS, RE, SIDES, trap, traps, twelve } from '../dims.js';

build('Solenoid', () => {
  const s = system('sol','mag','Superconducting solenoid',0xc2803f,'3.8 T, 13 m',[11,6.5,13.5, 0,0,1.5],
    'The magnet that gives CMS its name. The niobium-titanium cable is wound in four layers inside high-purity aluminium and cooled to 4.5 K. The tracker and most of the calorimeters fit inside its bore.',
    [['Field','3.8 T'],['Coil length','12.5 m'],['Coil inner diameter','6.3 m'],['Current','18,164 A'],['Stored energy','2.2 GJ'],['Turns','2,168 in 4 layers']]);
  const co = makeMat(s, 0x9aa0a4, .8, .35,'coil'), al = makeMat(s, 0xb9bfc3, .88, .32), ss = makeMat(s, 0xc6cacc, .92, .27), sh = makeMat(s, 0xd4d6d5, .95, .18), ti = makeMat(s, 0x8b8579, .85, .35), bolt = makeMat(s, 0x50555a, .85, .4);
  const c = S(), m = S(); for (let i = -2; i <= 2; i++) { c.ring(3.185,3.430,i*2.503-1.245,i*2.503+1.245,160); m.ring(3.4325,3.480,i*2.503-1.245,i*2.503+1.245,160); }
  for (let i = -3; i <= 2; i++) { const z = (i+.5)*2.503; m.ring(3.20,3.530,z-.006,z+.006,160).ring(3.4825,3.530,z-.045,z-.008,160).ring(3.4825,3.530,z+.008,z+.045,160); }
  put(s, c, co); put(s, m, al);
  const p = S(); for (let i = 0; i < 36; i++) { const a = TAU*(i+.5)/36; p.rod([3.549*cos(a),3.549*sin(a),-6.2],[3.549*cos(a),3.549*sin(a),6.2],.017,8); } p.ring(3.533,3.59,-6.235,-6.202,96).ring(3.533,3.59,6.202,6.235,96); put(s, p, al);
  put(s, S().ring(3.090,3.095,-6.36,6.36,128).ring(3.660,3.665,-6.36,6.36,128).ring(3.097,3.658,-6.36,-6.355,128).ring(3.097,3.658,6.355,6.36,128), sh);
  put(s, S().ring(2.970,3.030,-6.438,6.438,160).ring(3.740,3.770,-6.438,6.438,160).ring(3.7725,3.800,-2.2,2.2,160), ss);
  const f = S().ring(2.970,3.770,6.441,6.500,160).ring(3.7725,3.830,6.40,6.500,160), b = S();
  for (let i = 0; i < 72; i++) { const a = TAU*(i+.5)/72; for (const r of [3.002,3.795]) b.rod([r*cos(a),r*sin(a),6.5015],[r*cos(a),r*sin(a),6.525],.017,6); }
  put(s, f, ss, SIDES); put(s, b, bolt, SIDES);
  // titanium tie rods hold the cold mass inside the vacuum tank
  const t = S(), w = 15*D2R; for (let i = 0; i < 12; i++) { const a = TAU*i/12+.13; t.rod([3.505*cos(a),3.505*sin(a),6.27],[3.725*cos(a+w*.7),3.725*sin(a+w*.7),6.27],.0225,8).rod([3.50*cos(a+.26),3.50*sin(a+.26),6.2],[3.715*cos(a+.26),3.715*sin(a+.26),4.2],.0225,8); }
  put(s, t, ti, SIDES);
  // chimneys through the yoke: helium at the top of wheel +1, current leads on wheel -1
  const ch = S().ring(.185,.205,3.70,8.15,40).ring(.055,.075,3.50,8.40,24).disc(.055,3.50,8.40,20).ring(.206,.30,7.95,8.0,40), up = a => place(a, { z: 0 });
  const stand = (a, z) => up(a).multiply(place(0, { z })).multiply(new THREE.Matrix4().makeRotationY(PI/2));
  put(s, ch, ss, [stand(PI/2, 1.605), stand(60*D2R, -1.605)]);
  put(s, S().disc(.62,8.02,9.3,48).ring(.62,.66,8.05,8.12,48).ring(.62,.66,9.18,9.25,48), al, [stand(PI/2, 1.605)]);
});

/* One barrel wheel: inner tail catcher, three plate layers and the brackets between them */
const flat = (r0, r1, g = .001) => [r0, r1, r0*T15-g, r1*T15-g];
build('Barrel yoke', () => {
  const s = system('yb','mag','Iron yoke, barrel (YB)',0x9e2f27,'5 wheels, Ø 14 m',[17,10,18, 0,-.4,0],
    'Five iron wheels guide the magnetic field back outside the solenoid and hold the muon chambers. The central wheel carries the solenoid. The others slide along the beam when CMS is opened.',
    [['Wheels','5, each 2.54 m wide'],['Flat-to-flat diameter','13.99 m'],['Iron layers','3, plus the tail catcher'],['Layer thickness','0.29 / 0.62 / 0.62 m'],['Whole yoke','about 12,500 t']]);
  const re = makeMat(s, 0x96352b, .2, .45,'yokeB'), gr = makeMat(s, 0x9aa1a5, .6, .4), pb = makeMat(s, 0x6d7278, .5, .55), bolt = makeMat(s, 0x53585c, .85, .4), blk = makeMat(s, 0x24272a, .1, .65);
  const full = S(), M = [], cut = [S(), S()];
  for (const [r0, r1] of YOKE) trap(...flat(r0,r1), -WH, WH, full);
  /* The two sectors that a chimney passes through have a notch at the wheel edge */
  cut.forEach((o, k) => { const w = [.27,.42][k], d = .372; for (const [r0, r1] of YOKE) { const [a, b, h0, h1] = flat(r0,r1); trap(a,b,h0,h1,-WH+d,WH,o); for (const q of [1,-1]) o.extrude([[a,q*w],[b,q*w],[b,q*h1],[a,q*h0]],-WH,-WH+d-.0025); } });
  const notch = (w, k) => w === 3 && k === 3 ? 0 : w === 1 && k === 2 ? 1 : -1;
  WHEELS.forEach((z, w) => SEC.forEach((a, k) => { if (notch(w,k) < 0) M.push(place(a, { z })); }));
  put(s, full, re, M); put(s, cut[0], re, [place(SEC[3], { z: WHEELS[3] })]); put(s, cut[1], re, [place(SEC[2], { side: -1, z: -WHEELS[1] })]);
  const all = WHEELS.flatMap(z => SEC.map(a => place(a, { z })));
  put(s, S().box(4.908,5.347,1.1258,1.1996,-1.2,1.2).box(5.973,6.372,-1.4928,-1.3940,-1.2,1.2), gr, all);
  put(s, traps([TAIL[0],TAIL[1],.960,1.025,-WH,WH],[3.833,3.8605,1.02,1.05,-WH,WH],[4.0535,4.081,1.02,1.09,-WH,WH]), re, SEC.map(a => place(a, { y: .3458 })));
  // bolts along the brackets on both wheel faces, and the cable trays that carry services outwards
  const b = S(), t = S(); for (const q of [1,-1]) { for (const L of YOKE) { const r = (L[0]+L[1])/2; for (const y of [-1.05,-.35,.35,1.05]) b.rod([r,y,q*(WH+.0015)],[r,y,q*(WH+.022)],.036,6); }
    t.box(4.63,4.89,-.62,-.44,q*WH+(q > 0 ? .001 : -.045),q*WH+(q > 0 ? .045 : -.001)).box(5.37,5.95,.50,.86,q*WH+(q > 0 ? .001 : -.045),q*WH+(q > 0 ? .045 : -.001)).box(6.40,6.97,.50,.86,q*WH+(q > 0 ? .001 : -.045),q*WH+(q > 0 ? .045 : -.001)); }
  put(s, b, bolt, all); put(s, t, blk, all.filter((_, i) => { const w = i/12|0, k = i%12; return notch(w,k) < 0; }));
  // absorber plates over the upper outer chambers, against neutrons in the cavern
  put(s, S().box(7.392,7.492,-1.442,1.442,-1.222,1.222), pb, WHEELS.filter((_, i) => i !== 2).flatMap(z => [1.6075,-1.6075].map(y => place(PI/2, { y, z }))));
});

build('End-cap yoke', () => {
  const s = system('ye','mag','Iron yoke, end caps (YE)',0x7d2a24,'4 discs per side',[17,10,23, 0,-.4,8],
    'Iron discs close the magnetic circuit at both ends. The first three on each side are up to 60 cm thick. The fourth, a steel shell filled with special concrete, was added in 2013–2014 to protect the outermost chambers.',
    [['Discs','3 iron + 1 shielding, per side'],['Thickness','592 / 592 / 232 / 125 mm'],['Flat-to-flat diameter','13.91 m'],['Force on the first disc','about 10,000 t towards the centre'],['Outer end','±10.8 m']]);
  const re = makeMat(s, 0x8c332a, .2, .45,'disc'), gr = makeMat(s, 0x8f969a, .7, .4), cc = makeMat(s, 0x8a877f, 0, .85), yl = makeMat(s, 0xc7962c, .15, .5), pe = makeMat(s, 0xd8d6c6, 0, .6), pb = makeMat(s, 0x6d7278, .5, .55);
  const poly = twelve(RE).flatMap((p, i, P) => { const q = P[(i+1)%12], o = P[(i+11)%12], cutc = (a, b) => [a[0]+(b[0]-a[0])*.022, a[1]+(b[1]-a[1])*.022]; return [cutc(p,o), cutc(p,q)]; }), d = S(); // corners slightly cut
  for (const [z0, z1, r] of DISCS) d.extrude(poly,z0,z1,'z',[circle(r,72)]);
  put(s, d, re, SIDES);
  put(s, S().revolve([[.924,6.345],[2.63,6.345],[2.63,6.832],[.890,6.832]],96).ring(.725,2.63,6.835,6.932,96).ring(.850,2.63,6.935,7.262,96)
    .ring(.850,1.132,7.265,7.972,72).ring(.935,1.135,7.975,8.507,72).ring(.950,1.357,8.510,9.227,72).ring(1.040,1.360,9.230,9.764,72).ring(1.040,1.527,9.775,10.125,72).ring(1.130,1.530,10.135,10.680,72), gr, SIDES);
  put(s, S().extrude(poly,10.6846,10.7085,'z',[circle(2.5,72)]).extrude(poly,10.7855,10.8094,'z',[circle(2.5,72)]).extrude(poly,10.7105,10.7835,'z',[twelve(6.755)]).ring(2.5,2.7,10.7105,10.7835,72), re, SIDES);
  put(s, S().extrude(twelve(6.75),10.7105,10.7835,'z',[circle(2.705,72)]), cc, SIDES);
  put(s, S().ring(1.130,2.497,10.684,10.759,72), pb, SIDES);
  put(s, S().ring(1.130,2.150,10.7615,10.8595,72).ring(.862,.930,5.70,6.342,64).ring(1.142,1.278,7.976,8.505,64).ring(1.365,1.508,9.232,9.764,64).ring(1.534,1.686,10.136,10.680,64), pe, SIDES);
  // stops that take the magnetic force between the discs and the barrel
  put(s, S().ring(4.694,4.955,6.625,7.264,4,-1.55*D2R,1.55*D2R), yl, both(q => around(12, { side: q }, .5)));
});
