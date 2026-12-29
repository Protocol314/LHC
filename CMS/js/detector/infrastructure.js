// Forward shielding, supports, rack galleries, cavern
import * as THREE from 'three';
import { PI, TAU, sin, cos, hypot } from '../../../shared/js/util.js';
import { S } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';
import { addPeople } from '../../../shared/js/people.js';
import { FLOOR as Y, DECKS, GAL, HALL, SHAFT, WHEELS, WH, DISCS, SIDES } from '../dims.js';

const mir = [new THREE.Matrix4(), new THREE.Matrix4().makeRotationY(PI)];

build('Shielding and supports', () => {
  const s = system('shield','inf','Forward shielding',0x6b7780,'z 13–21.7 m',[9,4.5,25, 0,0,17],
    'Steel and concrete around the beam pipe, against particles that scatter back from the machine. Its halves swing aside on hinges when CMS is opened, so it is also called the rotating shielding.',
    [['z position','±13–21.7 m'],['Outer radius','up to 1.79 m'],['TAS aperture radius','17 mm'],['TAS length','1.8 m, copper']]);
  const fe = makeMat(s, 0x596268, .6, .5,'layers'), sk = makeMat(s, 0x8b979d, .55, .45), cu = makeMat(s, CU, .85, .35), st = makeMat(s, 0x565b5f, .7, .45);
  put(s, S().revolve([[.33,13.0],[.40,13.0],[.985,13.35],[.985,14.40],[1.163,14.72],[1.163,17.75],[1.615,18.2],[1.750,21.7],[.33,21.7]],72), fe, SIDES);
  put(s, S().revolve([[1.166,14.72],[1.2,14.72],[1.2,17.74],[1.166,17.74]],72).revolve([[1.618,18.21],[1.653,18.21],[1.785,21.7],[1.752,21.7]],72).ring(1.2,1.27,14.72,14.80,72).ring(1.2,1.27,17.66,17.74,72).ring(1.79,1.84,21.60,21.70,72), sk, SIDES);
  put(s, S().ring(.0222,.25,19.05,20.85,48), cu, SIDES);
  const lg = S(); for (const [z, r] of [[15.4,1.2],[17.0,1.2],[19.2,1.69],[21.0,1.76]]) { lg.box(-1.5,1.5,Y,Y+.18,z-.35,z+.35).box(-1.35,1.35,-r-.55,-r-.02,z-.16,z+.16);
    for (const q of [1,-1]) lg.box(q*1.1-.16,q*1.1+.16,Y+.18,-r-.55,z-.16,z+.16); lg.rod([-1.1,Y+.35,z],[1.1,-r-.75,z],.05,8).rod([1.1,Y+.35,z+.12],[-1.1,-r-.75,z+.12],.05,8); }
  put(s, lg, st, mir);

  const p = system('support','inf','Supports and galleries',0xc9a23f,'',[19,2,20, 0,-5,0],
    'Steel feet carry each barrel wheel, and the end-cap discs stand on carts. For access the pieces ride on air pads. The galleries on both sides hold the readout and control racks. The human figures are 1.75 m tall.',
    [['Barrel feet','2 per wheel'],['Beam height above floor','8.8 m'],['Rack galleries','2 sides, 21.6 m long, 10 m high'],['Human figures','1.75 m']]);
  const re = makeMat(p, 0x96352b, .2, .45,'yoke'), ste = makeMat(p, 0x8c9296, .75, .42), dk = makeMat(p, 0x4b5257, .6, .45), ri = makeMat(p, 0x7d8890, .5, .5);
  // barrel feet, with a pocket for the lowest outer chamber
  const f = S(), g = S(), h = S();
  for (const z of WHEELS) { f.extrude([[2.74,Y+.12],[5.04,Y+.12],[5.04,-6.635],[4.43,-6.04],[4.378,-6.04],[2.731,-6.991],[2.520,-6.6245],[2.3,-6.7515],[2.3,-7.02],[2.74,-7.02]],z-WH,z+WH);
    for (const q of [1,-1]) g.extrude([[4.15,-6.25],[4.72,-6.35],[4.649,-5.052],[4.216,-5.302]],z+q*(WH+.0235)-.0215,z+q*(WH+.0235)+.0215);
    h.box(2.55,5.2,Y,Y+.117,z-WH-.02,z+WH+.02); }
  put(p, f, re, mir); put(p, g, dk, mir); put(p, h, dk, mir);
  // carts of the end-cap discs, on air pads
  const c = S(), pad = S();
  for (const [z0, z1] of [...DISCS, [10.685,10.809]]) { const m = (z0+z1)/2, w = Math.min(.30, (z1-z0)/2+.02), at = x => -(6.957-.5*x)/.8660254-.01;
    for (const d of [1,-1]) { const box = (a, b, ...v) => c.box(Math.min(a*d,b*d), Math.max(a*d,b*d), ...v);
      for (const q of [1,-1]) { const X = m+q*(w-.05); c.extrude([[2.2,Y+.42],[5.5,Y+.42],[4.75,at(4.75)],[2.7,at(2.7)]].map(([x, y]) => [x*d,y]),X-.04,X+.04); }
      box(2.75,4.70,-6.55,-6.45,m-w+.09,m+w-.09); box(2.0,5.7,Y+.16,Y+.419,m-w-.10,m+w+.10);
      for (const x of [2.5,3.85,5.2]) pad.add(S().disc(w,0,.158,28), new THREE.Matrix4().makeRotationX(-PI/2).setPosition(x*d,Y,m)); } }
  put(p, c, ste, mir); put(p, pad, dk, mir);
  // risers that lift the forward calorimeter to beam height
  const r = S(); for (let i = 0; i < 4; i++) { const y = -8.05+i*1.6, lo = i ? y-.55 : Y; for (const x of [-2.25,-.75,.75,2.25]) for (const z of [11.14,13.80]) r.box(x-.15,x+.15,lo,i < 3 ? y+1.05 : y+.55,z-.15,z+.15);
    for (const z of [11.14,13.80]) r.box(-2.4,2.4,y+.33,y+.55,z-.151,z+.151); for (const x of [-2.25,2.25]) r.box(x-.151,x+.151,y+.33,y+.55,11.29,13.65); r.box(-2.1,2.1,y+.42,y+.50,11.29,13.65); }
  r.extrude([[-1.9,-2.70],[1.9,-2.70],[1.9,-1.35],...Array.from({ length: 13 }, (_, i) => { const a = -PI*.19-PI*.62*i/12; return [2.195*cos(a), 2.195*sin(a)]; }),[-1.9,-1.35]],11.35,11.65).extrude([[-1.9,-2.70],[1.9,-2.70],[1.9,-1.35],...Array.from({ length: 13 }, (_, i) => { const a = -PI*.19-PI*.62*i/12; return [2.195*cos(a), 2.195*sin(a)]; }),[-1.9,-1.35]],13.75,14.05);
  put(p, r, ri, SIDES.map((_, i) => mir[i]));

  // galleries: the side facing the camera is hidden automatically, except in eye-level mode
  const deck = makeMat(p, 0x7b8287, .7, .5,'grating'), post = makeMat(p, 0x8c9296, .75, .42), yl = makeMat(p, 0xc7962c, .15, .5), rk = makeMat(p, 0x59636b, .4, .5,'rack'), tray = makeMat(p, 0x2b2f33, .2, .6);
  for (const m of [deck, post, yl, rk, tray]) m.userData.walkway = true;
  const { x0, x1, x2, z: L } = GAL, fl = S(), po = S(), ra = S(), kb = S(), tr = S();
  for (const y of DECKS) { fl.box(x0,x2,y-.05,y,-L,L); po.box(x0-.06,x0,y-.18,y+.02,-L,L).box(x2,x2+.06,y-.18,y+.02,-L,L); for (let z = -L; z <= L+.01; z += 2.7) po.box(x0,x2,y-.17,y-.051,z-.05,z+.05);
    for (const v of [.55,1.1]) ra.rod([x0,y+v,-L],[x0,y+v,L],.022,6); ra.box(x0-.01,x0+.01,y,y+.12,-L,L); for (let z = -L; z <= L+.01; z += 1.35) ra.rod([x0,y,z],[x0,y+1.1,z],.02,6);
    for (const e of [-L,L]) for (const v of [.55,1.1]) ra.rod([x0,y+v,e],[x1,y+v,e],.022,6);
    for (let i = 0; i < 8; i++) { const z = -L+i*2.7+.15; kb.box(x1+.02,x2-.02,y+.06,y+2.06,z,z+2.4); }
    tr.box(x1+.15,x1+.55,y+2.18,y+2.26,-L,L); }
  for (let z = -L; z <= L+.01; z += 2.7) for (const x of [x1+.08,x2-.08]) po.box(x-.08,x+.08,Y,7.4,z-.08,z+.08);
  p.gal = [1,-1].map((sx, i) => { const M = [mir[i]], a = [[fl,deck],[po,post],[ra,yl],[kb,rk],[tr,tray]].map(([o, m]) => { const G = S(); G.p = o.p.slice(); G.n = o.n.slice(); return put(p, G, m, M, { cast: false }); });
    a[0].userData.deck = true; return [sx, a]; });
  addPeople(p, [[7.6,Y,9.2,.4],[8.2,Y,9.9,-1.9],[6.9,Y,-4.5,2],[-7.4,Y,5,.6],[5.2,Y,16.4,-2.2]]);
  p.gal[1][1].push(...addPeople(p, [[-8.8,-2.5,4.2,1.4],[-8.7,2.5,-5.6,1.6]])); // these two stand on the gallery and are hidden with it

  const c0 = system('cavern','inf','Cavern (UXC55)',0x6a6762,'53 × 26.6 × 24 m',[38,20,48, 0,0,0],
    'The hall below Cessy in France, 100 m underground. CMS was built and tested at the surface and lowered through the shaft in 15 pieces. Walls between you and the detector are hidden automatically.',
    [['Length','53 m'],['Width','26.6 m'],['Height','24 m'],['Access shaft','20.4 m wide'],['Heaviest piece lowered','about 2,000 t']]);
  c0.clip = false; c0.fixed = true;
  const wall = makeMat(c0,0x7c7973,0,.92,'hall',{side:THREE.BackSide,env:.55}), sh = makeMat(c0,0x7c7973,0,.92,'shaft',{side:THREE.BackSide,env:.55}), flr = makeMat(c0,0x6e706c,.05,.6,'floor',{env:.6}), pl = makeMat(c0,0x656b6e,.45,.5,'plate',{env:.6}), lamp = makeMat(c0,0xffffff,0,.5,'none',{emissive:0xfff0d8,ei:5}), tun = makeMat(c0,0x3c4043,.4,.6), cc = makeMat(c0,0x807d76,0,.85);
  const a0 = Math.asin(Y/HALL.b), prof = Array.from({ length: 61 }, (_, i) => { const a = a0+(PI-2*a0)*i/60; return [HALL.a*cos(a), HALL.b*sin(a)]; }), W = HALL.a*cos(a0);
  put(c0, S().extrude(prof,-HALL.z,HALL.z), wall, null, {cast:false});
  put(c0, S().extrude(Array.from({ length: 72 }, (_, i) => [SHAFT.r*cos(TAU*i/72), SHAFT.z+SHAFT.r*sin(TAU*i/72)]),6,34,'y'), sh, null, {cast:false});
  put(c0, S().box(-W+.02,W-.02,Y-.3,Y-.004,-HALL.z+.01,HALL.z-.01), flr, null, {cast:false}); put(c0, S().box(-4.95,4.95,Y-.04,Y,-18.2,18.2), pl, null, {cast:false});
  const lm = S(); for (const [x, y] of [[-8.2,11.6],[-3,14.4],[3,14.4],[8.2,11.6]]) for (let z = -23.5; z <= 23.6; z += 4.7) if (hypot(x, z-SHAFT.z) > SHAFT.r+.6) lm.box(x-.18,x+.18,y,y+.1,z-.9,z+.9);
  for (let i = 0; i < 10; i++) { const a = TAU*i/10; lm.box((SHAFT.r-.3)*cos(a)-.2,(SHAFT.r-.3)*cos(a)+.2,17.4,17.6,SHAFT.z+(SHAFT.r-.3)*sin(a)-.2,SHAFT.z+(SHAFT.r-.3)*sin(a)+.2); }
  put(c0, lm, lamp, null, {cast:false,receive:false});
  /* Fixed shielding and the first focusing magnets at the cavern ends. Hidden when the camera looks past them */
  c0.plug = mir.flatMap((m, i) => [[S().ring(1.4,2.7,21.72,22.55,72).ring(1.0,2.7,22.551,26.0,72).box(-2.6,2.6,Y,-2.71,22.9,25.9), cc], [S().ring(.21,.47,22.9,HALL.z-.02,48).ring(.471,.55,23.0,23.1,48).ring(.471,.55,26.1,26.2,48), tun]].map(([o, k]) => [i ? -1 : 1, put(c0, o, k, [m], {cast:false})]));
});
