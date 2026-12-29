// Compensator magnets, concrete, supports, walkways, cavern
import * as THREE from 'three';
import { PI, sin, cos, tan, hypot } from '../../../shared/js/util.js';
import { S, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';
import { addPeople } from '../../../shared/js/people.js';
import { FLOOR as Y, DECKS, GAL, HALL as H, ALCOVE as A, TUNNEL as TU, SHAFT, MUON, at, mirrorX } from '../dims.js';

const SL = (H.foot-H.base)/(H.knee-Y), slope = z => H.knee-(H.z+H.foot-z)/SL; // the hall floor turns up into the end wall

build('Compensator magnets', () => {
  const s = system('comp','mag','Compensator magnets',0x7d8fa3,'z −21, −5.3 and +20.8 m',[3.4,1.9,18.2, 0,0,20.6],
    'Small magnets that undo what the LHCb dipole does to the beams. Together with the large dipole they form a closed bump, so the beams leave LHCb on their normal path.',
    [['Magnets','3, one long and two short'],['Lengths','3.4 m and 0.8 m'],['Yoke','0.8 × 0.6 m']]);
  const fe = makeMat(s, 0x5f7f9a, .3, .48,'iron'), cu = makeMat(s, CU, .5, .42), st = makeMat(s, 0x59626a, .6, .45), y = S(), c = S(), f = S();
  const up = [[-.4,.0015],[-.25,.0015],[-.25,.166],[-.1,.166],[-.1,.034],[.1,.034],[.1,.166],[.25,.166],[.25,.0015],[.4,.0015],[.4,.2975],[-.4,.2975]], dn = up.map(([x, v]) => [x, -v]).reverse(), ring = (a, b) => [[-a,-b],[a,-b],[a,b],[-a,b]];
  for (const [z, l] of [[-5.25,1.7],[-20.8,.4],[20.8,.4]]) { for (const p of [up, dn]) y.extrude(p,z-l,z+l);
    const o = ring(.245,l+.15).map(([x, v]) => [x, z+v]), h = ring(.105,l+.012).map(([x, v]) => [x, z+v]); c.extrude(o,.037,.163,'y',[h]).extrude(o,-.163,-.037,'y',[h]);
    if (z < 0) for (const d of [-.7*l,.7*l]) f.box(-.3,.3,TU.floor,-.3005,z+d-.12,z+d+.12); else f.extrude([[-.3005,z-.3],[-.3005,z+.3],[slope(z+.3),z+.3],[slope(z-.3),z-.3]],-.3,.3,'x'); }
  put(s, y, fe); put(s, c, cu); put(s, f, st);
});

build('Shielding and supports', () => {
  const s = system('conc','inf','Concrete structures',0x9a958a,'z 0.2–11.9 m',[11,3,4, 0,-3,7],
    'Thick concrete around the collision point and a table that carries RICH 2 and the fibre tracker, because the beam runs 6.3 m above the hall floor.',
    [['Beam height above floor','6.3 m'],['Table','10 × 4.7 m'],['Roof over the vertex locator','1.5 m thick']]);
  const cc = makeMat(s, 0x9d998e, 0, .88,'concrete'), w = S();
  w.box(-3.75,3.75,2.045,3.56,.17,1.21); for (const q of [-1,1]) w.box(...[q*2.7,q*3.5].sort((a, b) => a-b),Y+.003,2.042,.17,1.21); // roof and pillars
  w.box(-1.5,1.5,Y+.003,-2.503,.30,2.15).box(-1.75,1.75,-2.500,-2.100,.17,2.30);
  w.box(-5,5,Y+.003,-4.203,7.14,7.74).box(-5,5,-4.200,-3.900,7.14,11.87).box(-4.4,4.4,-3.897,-3.803,9.41,11.87); for (const x of [-3.9,0,3.9]) w.box(x-.3,x+.3,Y+.003,-4.203,10.97,11.57);
  put(s, w, cc);

  const p = system('support','inf','Supports and walkways',0xc9a23f,'',[16,6,20, 0,-1,13],
    'A steel gantry spans the calorimeters and the muon system, and the calorimeters and chambers roll sideways for access. The walkways on both sides are simplified. The human figures are 1.75 m tall.',
    [['Gantry','13 m high'],['Walkways','3 levels on both sides (simplified)'],['Human figures','1.75 m']]);
  const st = makeMat(p, 0x667079, .65, .45), g = S(), t = S();
  /* Gantry over calorimeters and muon stations */
  for (const [x, z] of [[6.87,12.2],[8.1,14.4],[6.87,19.1]]) { for (const q of [-1,1]) g.box(q*x-.3,q*x+.3,Y,6.17,z-.28,z+.28); g.box(-x-.3,x+.3,6.173,6.77,z-.28,z+.28); }
  for (const x of [-6.5,-2.2,2.2,6.5]) g.box(x-.15,x+.15,6.773,7.15,11.95,19.5);
  /* Feet of the shield plate and the muon stations, saddles of the vertex locator */
  for (const x of [-4,4]) g.box(x-.15,x+.15,Y,-3.853,12.02,12.20);
  MUON.forEach((z, k) => { const h = [4.1,4.45,4.75,5][k]; for (const x of [-3.6,-1.3,1.3,3.6]) g.box(x-.10,x+.10,Y,-h-.003,z-.09,z+.09); });
  for (const [z0, z1] of [[-.4775,-.4425],[.8925,.9325]]) t.extrude([[-.42,-2.096],[.42,-2.096],[.42,-.34],...Array.from({ length: 13 }, (_, i) => { const a = -.72-(PI-1.44)*i/12; return [.558*cos(a), .558*sin(a)]; }),[-.42,-.34]],z0,z1);
  for (const x of [-.8,.8]) for (const z of [1.2,1.95]) t.box(x-.12,x+.12,-2.097,-2.003,z-.12,z+.12);
  put(p, g, st); put(p, t, st);

  // walkways: the side facing the camera is hidden automatically, except in eye-level mode
  const deck = makeMat(p, 0x7b8287, .7, .5,'grating'), post = makeMat(p, 0x8c9296, .75, .42), yl = makeMat(p, 0xc7962c, .15, .5), rk = makeMat(p, 0x59636b, .4, .5,'rack'), tray = makeMat(p, 0x2b2f33, .2, .6);
  for (const m of [deck, post, yl, rk, tray]) m.userData.walkway = true;
  const { x0, x1, x2, z0, z1, bay } = GAL, fl = S(), po = S(), ra = S(), kb = S(), tr = S(), n = Math.round((z1-z0)/bay), pz = i => z0+i*bay;
  for (const y of DECKS) { fl.box(x0,x2,y-.05,y,z0,z1); po.box(x0-.06,x0-.002,y-.18,y+.02,z0,z1).box(x2+.002,x2+.06,y-.18,y+.02,z0,z1); for (let i = 0; i <= n; i++) po.box(x0,x2,y-.17,y-.053,pz(i)-.05,pz(i)+.05);
    for (const v of [.55,1.1]) ra.rod([x0,y+v,z0],[x0,y+v,z1],.022,6); ra.box(x0-.01,x0+.01,y+.002,y+.12,z0,z1); for (let i = 0; i <= 2*n; i++) ra.rod([x0,y,z0+i*bay/2],[x0,y+1.1,z0+i*bay/2],.02,6);
    for (const e of [z0, z1]) for (const v of [.55,1.1]) ra.rod([x0,y+v,e],[x1,y+v,e],.022,6);
    for (let i = 0; i < n; i++) if (i%3 !== 2) kb.box(x1+.02,x2-.02,y+.06,y+2.06,pz(i)+.2,pz(i+1)-.2);
    tr.box(x1+.12,x1+.42,y+2.18,y+2.26,z0,z1); }
  for (let i = 0; i <= n; i++) for (const x of [x1+.06,x2-.06]) po.box(x-.06,x+.06,Y,3.95,pz(i)-.06,pz(i)+.06);
  const other = [new THREE.Matrix4().makeRotationY(PI).setPosition(0,0,z0+z1)];
  p.gal = [1,-1].map((sx, k) => { const a = [[fl,deck],[po,post],[ra,yl],[kb,rk],[tr,tray]].map(([o, m]) => { const G = S(); G.p = o.p.slice(); G.n = o.n.slice(); return put(p, G, m, k ? other : [at()], { cast: false }); });
    a[0].userData.deck = true; return [sx, a]; });
  addPeople(p, [[6.6,Y,5.0,-1.2],[7.0,Y,5.7,-2.4],[6.4,Y,16.6,-1.5],[-6.9,Y,9.4,1.3]]);
  p.gal[1][1].push(...addPeople(p, [[-9.1,DECKS[0],7.6,1.4],[-9.0,DECKS[1],15.0,1.6]])); // these two stand on the walkway and are hidden with it
});

build('Cavern', () => {
  const c0 = system('cavern','inf','Cavern (UX85)',0x6a6762,'40 × 21 × 19 m',[33,17,-14, 0,0,9],
    'The hall near Ferney-Voltaire in France, dug for the DELPHI experiment. The collision point was moved 11 m to the edge of the hall, to make room for a detector that looks in one direction only. Walls between you and the detector are hidden automatically.',
    [['Depth','about 100 m'],['Width','21.4 m along the beam'],['Length','70 m, 40 m shown'],['Access shaft','10.1 m wide']]);
  c0.clip = false; c0.fixed = true;
  const o = { side: THREE.BackSide, env: .55 }, wall = makeMat(c0,0x7c7973,0,.92,'hall',o), al = makeMat(c0,0x7c7973,0,.92,'alcove',o), sh = makeMat(c0,0x7c7973,0,.92,'shaft',o), tn = makeMat(c0,0x7c7973,0,.92,'bore',o), flr = makeMat(c0,0x6e706c,.05,.6,'floor',{env:.6}), lamp = makeMat(c0,0xffffff,0,.5,'none',{emissive:0xfff0d8,ei:5});
  const no = { cast: false }, t0 = Math.asin((H.knee-H.y)/H.r), deep = Y-.3;
  /* Hall: cross section in (y, z), pulled along x */
  put(c0, S().extrude([[Y,H.z-H.base],[Y,H.z+H.base],...Array.from({ length: 57 }, (_, i) => { const t = t0+(PI-2*t0)*i/56; return [H.y+H.r*sin(t), H.z+H.r*cos(t)]; })],H.x0,H.x1,'x'), wall, null, no);
  put(c0, S().box(A.x0,A.x1,Y,A.y1,A.z0,A.z1), al, null, no);
  c0.tunnel = [put(c0, S().extrude(circle(TU.wide,64,TU.x,TU.y),TU.z,A.z0).extrude(circle(TU.r,48,TU.x,TU.y),-26,TU.z), tn, null, no)];
  c0.exit = [put(c0, S().extrude(circle(TU.r,48,TU.x,TU.y),21.4,32), tn, null, no)];
  /* Gallery and shaft */
  const arch = [[SHAFT.x-SHAFT.r,Y],[SHAFT.x+SHAFT.r,Y],...Array.from({ length: 33 }, (_, i) => [SHAFT.x+SHAFT.r*cos(PI*i/32), SHAFT.y+SHAFT.r*sin(PI*i/32)])];
  c0.shaft = [put(c0, S().extrude(arch,SHAFT.z,3.2).extrude(circle(SHAFT.r,96,SHAFT.x,SHAFT.z),Y,30,'y'), sh, null, no)];
  const seg = (r, y) => { const a = Math.asin((y-TU.y)/r); return Array.from({ length: 13 }, (_, i) => { const t = PI-a+(PI+2*a)*i/12; return [TU.x+(r-.01)*cos(t), TU.y+(r-.01)*sin(t)]; }); };
  put(c0, S().box(H.x0+.01,H.x1-.01,deep,Y,H.z-H.base,H.z+H.base), flr, null, no);
  c0.shaft.push(put(c0, S().box(SHAFT.x-SHAFT.r+.02,H.x1-.01,deep,Y,SHAFT.z,H.z-H.base-.01).extrude(circle(SHAFT.r-.02,72,SHAFT.x,SHAFT.z),deep-.02,Y-.012,'y'), flr, null, no));
  c0.exit.push(put(c0, S().extrude(seg(TU.r,TU.floor),21.65,31.99), flr, null, no));
  put(c0, S().box(A.x0+.01,A.x1-.01,deep,Y,A.z0+.01,H.z-H.base-.01), flr, null, no);
  c0.tunnel.push(put(c0, S().extrude(seg(TU.r,TU.floor),-25.99,TU.z-.01).extrude(seg(TU.wide,-2.1),TU.z,A.z0), flr, null, no));
  /* Hall lamps are flat and face down */
  const lm = S(), tl = S(); for (const t of [.62,1.05,PI-1.05,PI-.62]) for (let x = -12.5; x <= 23; x += 5) { const z = H.z+(H.r-.35)*cos(t), y = H.y+(H.r-.35)*sin(t); lm.quad([x-.9,y,z-.18],[x+.9,y,z-.18],[x+.9,y,z+.18],[x-.9,y,z+.18],[0,-1,0]); }
  for (let z = -4; z > -26; z -= 4) tl.box(TU.x-.5,TU.x+.5,TU.y+TU.r-.16,TU.y+TU.r-.08,z-.1,z+.1);
  put(c0, lm, lamp, null, { cast: false, receive: false }); c0.tunnel.push(put(c0, tl, lamp, null, { cast: false, receive: false }));
});
