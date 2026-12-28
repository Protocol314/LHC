// Shielding, supports, walkways, people, cavern
import * as THREE from 'three';
import { PI, TAU, D2R, OCT, sin, cos, abs, hypot } from '../../../shared/js/util.js';
import { FLOOR, DECKS, K8 } from '../dims.js';
import { S, circle, place } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';

build('Shielding and supports', () => {
  const s = system('shield','inf','Forward shielding',0x6b7780,'z 7–23 m',[11,6,27, 0,0,17],
    'Keeps neutrons and gamma rays produced around the beam pipe out of the muon chambers. It is layered from iron, borated polyethylene and steel.',
    [['Sections','JD, JT, JF, JN'],['z position','±7–23 m'],['Materials','iron, brass, polyethylene'],['JN monobloc diameter','2.95 m'],['TAS aperture radius','17 mm']]);
  const fe = makeMat(s, 0x4e565c, .65, .5,'layers'), pe = makeMat(s, 0xd8d6c6, 0, .6), sk = makeMat(s, 0x7f8c95, .6, .42), cu = makeMat(s, CU, .85, .35);
  const sd = [place(0), place(0,{side:-1})], oct = r => K8.map(k => [r/cos(OCT/2)*cos(OCT*(k+.5)), r/cos(OCT/2)*sin(OCT*(k+.5))]);
  put(s, S().ring(.10,.58,6.95,7.9,64).ring(.10,.62,7.96,12.82,64).revolve([[.12,12.95],[1.22,12.95],[1.22,18.6],[.30,18.6],[.12,15.0]],64).ring(.62,1.475,18.75,22.9,64), fe, sd);
  put(s, S().ring(.625,.72,7.96,12.82,64).ring(1.225,1.34,12.95,18.6,64), pe, sd);
  put(s, S().ring(.725,.775,7.96,12.82,64).extrude(oct(1.50),12.95,18.6,'z',[circle(1.345,64)])
    .extrude(oct(1.56),12.95,13.02,'z',[oct(1.505)]).extrude(oct(1.58),15.7,15.8,'z',[oct(1.505)]).extrude(oct(1.58),18.5,18.6,'z',[oct(1.505)]).ring(1.48,1.56,18.75,18.9,64), sk, sd);
  put(s, S().ring(.017,.30,19.05,20.85,48), cu, sd);

  const p = system('support','inf','Supports and walkways',0xc9a23f,'',[24,2,24, 0,-6,0],
    'The feet and rails that carry the two lowest barrel toroid coils, plus the access walkways. The human figures are 1.75 m tall.',
    [['Feet','9 pairs'],['Floor (model)','13.4 m below beam'],['Human figures','1.75 m']]);
  const st = makeMat(p, 0x8c9296, .75, .42), rl = makeMat(p, 0x565b5f, .85, .35), bl = makeMat(p, 0x3c6288, .3, .5);
  const ft = S(), cx = 9.525*cos(67.5*D2R), cy = -9.525*sin(67.5*D2R), Y = FLOOR, arc = Array.from({length:13}, (_, i) => { const a = -PI*.02-PI*.96*i/12; return [cx+.535*cos(a), cy+.535*sin(a)]; });
  for (const z of [-10.9,-8.9,-5.9,-3,0,3,5.9,8.9,10.9]) { const web = [[cx+.72,cy],...arc,[cx-.72,cy],[cx-.62,cy-1.4],[cx-1.05,Y+.32],[cx+2.1,Y+.32],[cx+1.0,cy-1.6]];
    ft.extrude(web,z-.03,z+.03);
    const fl = (a, b) => { const dx = b[0]-a[0], dy = b[1]-a[1], l = hypot(dx,dy), nx = -dy/l*.02, ny = dx/l*.02; ft.extrude([[a[0]-nx,a[1]-ny],[b[0]-nx,b[1]-ny],[b[0]+nx,b[1]+ny],[a[0]+nx,a[1]+ny]],z-.17,z+.17); };
    fl([cx+.72,cy],[cx+1.0,cy-1.6]); fl([cx+1.0,cy-1.6],[cx+2.1,Y+.32]); fl([cx-.72,cy],[cx-.62,cy-1.4]); fl([cx-.62,cy-1.4],[cx-1.05,Y+.32]); fl([cx-.62,cy-1.42],[cx+.98,cy-1.62]);
    ft.box(cx-1.2,cx+2.25,Y+.26,Y+.34,z-.3,z+.3); }
  const mir = new THREE.Matrix4().makeRotationY(PI);
  put(p, ft, st, [new THREE.Matrix4(), mir]);
  put(p, S().box(cx-1.25,cx-.85,Y,Y+.255,-14,14).box(cx+1.8,cx+2.2,Y,Y+.255,-14,14), rl, [new THREE.Matrix4(), mir]);
  // wheel rails and stands
  const wh = S(); for (const z of [13.55,14.55,14.95,21.632]) for (const a of [66,114]) { const x = 12.42*cos(a*D2R), y = -12.42*sin(a*D2R); wh.box(x-.35,x+.35,Y+.2,y+.1,z-.12,z+.12).box(x-.6,x+.6,Y+.02,Y+.2,z-.35,z+.35); }
  put(p, wh, bl, [new THREE.Matrix4(), mir]);
  // walkways: the side facing the camera is hidden automatically, except in eye-level mode
  const deck = makeMat(p, 0x7b8287, .7, .5,'grating'), post = makeMat(p, 0x8c9296, .75, .42), yl = makeMat(p, 0xc7962c, .15, .5);
  for (const m of [deck, post, yl]) m.userData.walkway = true;
  p.gal = [];
  for (const sx of [1,-1]) {
    const fl = S(), po = S(), ra = S(), x0 = 13.0, x1 = 14.7;
    for (const y of DECKS) { fl.box(x0,x1,y-.06,y,-16,16); po.box(x0-.06,x0,y-.18,y+.02,-16,16).box(x1,x1+.06,y-.18,y+.02,-16,16);
      for (const h of [.55,1.1]) ra.rod([x0,y+h,-16],[x0,y+h,16],.022,6); ra.box(x0-.01,x0+.01,y,y+.12,-16,16);
      for (let z = -16; z <= 16.01; z += 1.6) ra.rod([x0,y,z],[x0,y+1.1,z],.02,6); }
    for (let z = -16; z <= 16; z += 4) for (const x of [x0+.1,x1-.1]) po.box(x-.08,x+.08,FLOOR,12.2,z-.08,z+.08);
    const M = [sx > 0 ? new THREE.Matrix4() : mir], a = [put(p,fl,deck,M,{cast:false}), put(p,po,post,M,{cast:false}), put(p,ra,yl,M,{cast:false})];
    a[0].userData.deck = true; p.gal.push([sx, a]);
  }
  // people (1.75 m)
  const man = () => { const b = S(), h = S(), k = S(); b.rod([-.09,.08,0],[-.085,.86,0],.068,10).rod([.09,.08,.0],[.085,.86,0],.068,10); b.box(-.14,-.04,0,.09,-.08,.17).box(.04,.14,0,.09,-.08,.17);
    const up = new THREE.Matrix4().makeRotationX(-PI/2);
    k.add(S().revolve([[0,.82],[.16,.84],[.155,1.05],[.19,1.36],[.10,1.46],[0,1.47]],18,0,TAU,true), up); k.rod([-.2,1.38,0],[-.27,.86,.05],.045,8).rod([.2,1.38,0],[.27,.86,.05],.045,8);
    h.add(S().revolve([[0,1.45],[.05,1.45],[.055,1.5],[.095,1.56],[.095,1.62],[0,1.63]],16,0,TAU,true), up);
    const c = S().add(S().revolve([[.0,1.631],[.135,1.631],[.115,1.69],[.06,1.745],[0,1.75]],18,0,TAU,true), up); return [b,k,h,c]; };
  const pants = makeMat(p,0x2b3a55,0,.8), vest = makeMat(p,0xd9691e,0,.7), skin = makeMat(p,0xb98a6a,0,.6), hat = makeMat(p,0xe9e6da,0,.35);
  const at = (x,y,z,a) => new THREE.Matrix4().makeRotationY(a).setPosition(x,y,z), Ps = (p.people = [[8.6,FLOOR,11.2,.6],[9.3,FLOOR,11.7,-1.9],[7.8,FLOOR,-3,2],[-13.8,-5,4,1.4],[-13.9,3,-6,1.6],[-9,FLOOR,6,.4]]).map(q => at(...q));
  man().forEach((g, i) => put(p, g, [pants,vest,skin,hat][i], Ps));

  const c = system('cavern','inf','Cavern (UX15)',0x6a6762,'53 × 30 × 35 m',[52,26,64, 0,0,0],
    'The concrete hall 92.5 m underground that houses the detector. Walls between you and the detector are hidden automatically.',
    [['Length','53 m'],['Width','30 m'],['Height','35 m'],['Depth','92.5 m underground']]);
  c.clip = false; c.fixed = true;
  const wall = makeMat(c,0x7c7973,0,.92,'concrete',{side:THREE.BackSide,env:.55}), flr = makeMat(c,0x6e706c,.05,.6,'floor',{env:.6}), lamp = makeMat(c,0xffffff,0,.5,'none',{emissive:0xfff0d8,ei:5}), tun = makeMat(c,0x3c4043,.4,.6);
  const prof = [[-15,FLOOR]]; prof.push([15,FLOOR],[15,14.5]); for (let i = 1; i < 16; i++) { const a = PI*i/16; prof.push([15*cos(a),14.5+7*sin(a)]); } prof.push([-15,14.5]);
  put(c, S().extrude(prof,-26.5,26.5), wall, null, {cast:false});
  put(c, S().box(-14.99,14.99,FLOOR-.3,FLOOR+.005,-26.49,26.49), flr, null, {cast:false});
  const lm = S(); for (const x of [-9,-3,3,9]) for (let z = -22; z <= 22; z += 5.5) lm.box(x-.18,x+.18,18.4-abs(x)*.12,18.5-abs(x)*.12,z-.9,z+.9); put(c, lm, lamp, null, {cast:false,receive:false});
  c.plug = [1,-1].map(d => [d, put(c, S().ring(.3,2.1,23.05,26.48,64).ring(2.1,2.6,25.9,26.48,64), tun, [place(0,{side:d})], {cast:false})]);
});
