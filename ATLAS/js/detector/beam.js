// Beam pipe
import { TAU, sin, cos } from '../../../shared/js/util.js';
import { S, place } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';

build('Beam pipe', () => {
  const s = system('beam','inf','Beam pipe',0xc9ccd0,'46 m',[1.6,.5,1.8, 0,0,.6],
    'The ultra-high-vacuum tube that carries the proton beams. Around the collision point it is beryllium, which hardly disturbs the particles flying out.',
    [['Inner radius','23.5 mm'],['Beryllium section','7.1 m (±3.55 m)'],['Beryllium wall','0.87 mm average'],['Modelled length','46 m']]);
  s.clip = false;
  const be = makeMat(s, 0xa9adb3, .85, .28), ss = makeMat(s, 0xc2c5c8, .95, .22), dk = makeMat(s, 0x54585c, .8, .4), cu = makeMat(s, CU, .9, .35);
  put(s, S().ring(.0235,.02437,-3.55,3.55,64), be);
  const a = S(), f = S(), b = S();
  a.ring(.0290,.0305,3.55,6.7,48).ring(.040,.042,6.7,12.9,48).ring(.050,.053,12.9,18.9,48).ring(.060,.064,18.9,19.04,48).ring(.060,.064,20.86,23,48);
  for (const z of [3.55,4.55,6.7,9.4,12.9,15.6,18.9,21.6]) {
    const r = z < 6 ? .046 : z < 12 ? .068 : .092;
    f.ring(r*.55,r,z-.012,z-.001,40).ring(r*.55,r,z+.001,z+.012,40);
    for (let i = 0; i < 8; i++) { const t = TAU*i/8; f.rod([r*.86*cos(t),r*.86*sin(t),z-.02],[r*.86*cos(t),r*.86*sin(t),z+.02],.0035,6); }
  }
  for (const z of [3.72,6.9,13.1]) { const r = z<6?.032:z<12?.044:z<18?.055:.066, p = [[r-.0015,z]]; // bellows
    for (let i = 0; i <= 14; i++) p.push([r+(i%2)*.008, z+i*.011]); p.push([r-.0015,z+.154]); b.revolve(p, 40); }
  const sides = [place(0), place(0,{side:-1})];
  put(s, a, ss, sides); put(s, f, dk, sides); put(s, b, cu, sides);
});
