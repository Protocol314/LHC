// Concrete shielding, foundations, walkways, cavern
import * as THREE from 'three';
import { PI, TAU, sin, cos, hypot } from '../../../shared/js/util.js';
import { S, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { addPeople } from '../../../shared/js/people.js';
import { FLOOR as Y, PIT, PITZ, DECKS, GAL, HALL, SHAFT, TUNNEL as TU } from '../dims.js';

const mir = [new THREE.Matrix4(), new THREE.Matrix4().makeRotationY(PI)], flipX = z => new THREE.Matrix4().makeRotationY(PI).premultiply(new THREE.Matrix4().makeTranslation(0,0,2*z));

build('Shielding and supports', () => {
  const s = system('conc','inf','Concrete shielding',0x9a958a,'z 7.5–17.8 m',[12,7,21, 0,-1,12],
    'Walls and a roof of concrete blocks around the beam pipe on the side opposite the muon arm. They keep radiation from the machine away from the detector and the access shaft.',
    [['Length','10.4 m'],['Wall thickness','1.6 m'],['Inside','4.7 m wide']]);
  const cc = makeMat(s, 0x9d998e, 0, .88,'concrete'), w = S();
  /* Blocks with visible joints */
  const Z = [7.45,9.52,11.6,13.68,15.76,17.85]; for (let i = 0; i < 5; i++) { const a = Z[i], b = Z[i+1]-.012; for (const [y0, y1] of [[Y+.004,-4.95],[-4.938,-2.84],[-2.828,-.72],[-.708,1.392]]) w.box(2.35,3.95,y0,y1,a,b).box(-3.95,-2.35,y0,y1,a,b); w.box(-3.95,3.95,1.404,2.19,a,b).box(-3.95,3.95,2.202,3.0,a,b); }
  w.extrude([[-2.338,-1.4],[2.338,-1.4],[2.338,1.39],[-2.338,1.39]],17.05,17.838,'z',[circle(.06,24)]);
  put(s, w, cc);

  const p = system('support','inf','Supports and walkways',0xc9a23f,'',[17,3,-22, 0,-4.5,-11],
    'Concrete blocks carry the dipole, the iron wall and the chambers, because the beam runs 7 m above the hall floor. The magnet stands in a pit. The walkways on both sides are simplified. The human figures are 1.75 m tall.',
    [['Beam height above floor','7.1 m'],['Depth of the pit','1.15 m'],['Walkways','3 levels on both sides (simplified)'],['Human figures','1.75 m']]);
  const co = makeMat(p, 0x8f8b81, 0, .88,'concrete'), st = makeMat(p, 0x667079, .65, .45), f = S();
  f.box(-3.70,3.70,Y+.004,-4.533,-12.856,-8.505).box(-2.7,2.7,PIT+.004,-4.56,-8.379,-7.40);
  f.box(2.3,3.3,Y+.004,-4.428,-16.02,-12.860).box(-3.3,-2.3,Y+.004,-4.428,-16.02,-12.860).box(-3.30,3.30,-4.424,-3.513,-15.859,-14.659).box(-3.30,3.30,-3.510,-3.103,-15.859,-14.659);
  put(p, f, co); const g = S(); for (const z of [-11.2,-9.95,-8.75]) for (const x of [-2.4,2.4]) g.box(x-.35,x+.35,-4.530,-4.526,z-.15,z+.15); put(p, g, st);

  // walkways: the side facing the camera is hidden automatically, except in eye-level mode
  const deck = makeMat(p, 0x7b8287, .7, .5,'grating'), post = makeMat(p, 0x8c9296, .75, .42), yl = makeMat(p, 0xc7962c, .15, .5), rk = makeMat(p, 0x59636b, .4, .5,'rack'), tray = makeMat(p, 0x2b2f33, .2, .6);
  for (const m of [deck, post, yl, rk, tray]) m.userData.walkway = true;
  const { x0, x1, x2, z0, z1, bay } = GAL, fl = S(), po = S(), ra = S(), kb = S(), tr = S(), zc = (z0+z1)/2, n = Math.round((z1-z0)/bay), at = i => z0+i*bay;
  for (const y of DECKS) { fl.box(x0,x2,y-.05,y,z0,z1); po.box(x0-.06,x0-.002,y-.18,y+.02,z0,z1).box(x2+.002,x2+.06,y-.18,y+.02,z0,z1); for (let i = 0; i <= n; i++) po.box(x0,x2,y-.17,y-.053,at(i)-.05,at(i)+.05);
    for (const v of [.55,1.1]) ra.rod([x0,y+v,z0],[x0,y+v,z1],.022,6); ra.box(x0-.01,x0+.01,y+.002,y+.12,z0,z1); for (let i = 0; i <= 2*n; i++) ra.rod([x0,y,z0+i*bay/2],[x0,y+1.1,z0+i*bay/2],.02,6);
    for (const e of [z0, z1]) for (const v of [.55,1.1]) ra.rod([x0,y+v,e],[x1,y+v,e],.022,6);
    for (let i = 0; i < n; i++) if (i%3 !== 2) kb.box(x1+.02,x2-.02,y+.06,y+2.06,at(i)+.2,at(i+1)-.2);
    tr.box(x1+.12,x1+.42,y+2.18,y+2.26,z0,z1); }
  for (let i = 0; i <= n; i++) for (const x of [x1+.06,x2-.06]) po.box(x-.06,x+.06,Y,6.4,at(i)-.06,at(i)+.06);
  p.gal = [1,-1].map((sx, k) => { const M = [k ? flipX(zc) : mir[0]], a = [[fl,deck],[po,post],[ra,yl],[kb,rk],[tr,tray]].map(([o, m]) => { const G = S(); G.p = o.p.slice(); G.n = o.n.slice(); return put(p, G, m, M, { cast: false }); });
    a[0].userData.deck = true; return [sx, a]; });
  addPeople(p, [[6.9,Y,5.2,.4],[7.4,Y,4.6,-1.9],[5.4,Y,-10.4,2],[-6.8,Y,-3,.6],[4.3,Y,-17.2,-2.2]]);
  p.gal[1][1].push(...addPeople(p, [[-8.6,DECKS[0],-9.2,1.4],[-8.5,DECKS[1],3.6,1.6]])); // these two stand on the walkway and are hidden with it
});

build('Cavern', () => {
  const c0 = system('cavern','inf','Cavern (UX25)',0x6a6762,'36 × 21 × 24 m',[34,17,-26, 0,0,-2],
    'The hall under Saint-Genis-Pouilly in France, dug for the L3 experiment. ALICE is reached through the shaft at one end. Walls between you and the detector are hidden automatically.',
    [['Depth','56 m'],['Width','21.4 m'],['Length','36 m without the shaft'],['Access shaft','22.8 m wide']]);
  c0.clip = false; c0.fixed = true;
  const o = { side: THREE.BackSide, env: .55 }, wall = makeMat(c0,0x7c7973,0,.92,'hall',o), sh = makeMat(c0,0x7c7973,0,.92,'shaft',o), tn = makeMat(c0,0x7c7973,0,.92,'concrete',o), flr = makeMat(c0,0x6e706c,.05,.6,'floor',{env:.6}), lamp = makeMat(c0,0xffffff,0,.5,'none',{emissive:0xfff0d8,ei:5});
  const no = { cast: false }, { r: R, y: V, z0: a, z1: b } = HALL, deep = PIT-.35;
  put(c0, S().extrude([[-R,deep],[R,deep],...Array.from({ length: 49 }, (_, i) => [R*cos(PI*i/48), V+R*sin(PI*i/48)])], a, b), wall, null, no);
  put(c0, S().extrude(circle(SHAFT.r,96,0,SHAFT.z),deep,34,'y'), sh, null, no);
  c0.tunnel = [put(c0, S().extrude(circle(TU.r,48,TU.x,TU.y),-27,a-.01), tn, null, no)];
  /* Floors. The slabs beside the pit are thick, so their sides form the pit walls */
  const f = S().box(-R+.01,R-.01,deep+.01,Y,a+.01,-PITZ).box(-R+.01,R-.01,deep+.01,Y,PITZ,b-.3).box(5.2,R-.01,deep+.01,Y,-PITZ,PITZ).box(-R+.01,-5.2,deep+.01,Y,-PITZ,PITZ).box(-5.2,5.2,deep+.01,PIT,-PITZ,PITZ).extrude(circle(SHAFT.r-.02,72,0,SHAFT.z),Y-.32,Y-.012,'y');
  const tf = S().extrude([...Array.from({ length: 13 }, (_, i) => { const t0 = Math.asin((TU.floor-TU.y)/TU.r), t = PI-t0+(PI+2*t0)*i/12; return [TU.x+(TU.r-.01)*cos(t), TU.y+(TU.r-.01)*sin(t)]; })],-26.99,a-.02), tl = S();
  c0.tunnel.push(put(c0, tf, flr, null, no));
  put(c0, f, flr, null, no);
  /* Hall lamps are flat and face down, so they do not float in front of the detector when it is seen from above */
  const lm = S(); for (const t of [.42,.80,PI-.80,PI-.42]) for (let z = -17.5; z <= 16; z += 4.4) { const x = (R-.35)*cos(t), y = V+(R-.35)*sin(t); if (hypot(x, z-SHAFT.z) > SHAFT.r+.6) lm.quad([x-.18,y,z-.9],[x+.18,y,z-.9],[x+.18,y,z+.9],[x-.18,y,z+.9],[0,-1,0]); }
  for (let i = 0; i < 10; i++) { const t = TAU*(i+.5)/10, x = (SHAFT.r-.3)*cos(t), z = SHAFT.z+(SHAFT.r-.3)*sin(t); if (z > b+1) lm.box(x-.2,x+.2,12.4,12.6,z-.2,z+.2); }
  for (const z of [-20.5,-23,-25.5]) tl.box(TU.x-.5,TU.x+.5,TU.y+TU.r-.16,TU.y+TU.r-.08,z-.1,z+.1);
  put(c0, lm, lamp, null, { cast: false, receive: false }); c0.tunnel.push(put(c0, tl, lamp, null, { cast: false, receive: false }));
});
