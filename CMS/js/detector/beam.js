// Beam pipe
import { TAU, sin, cos } from '../../../shared/js/util.js';
import { S } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { SIDES } from '../dims.js';

build('Beam pipe', () => {
  const s = system('beam','inf','Beam pipe',0xc9ccd0,'53 m',[1.5,.5,1.7, 0,0,.6],
    'The vacuum tube that carries the proton beams. The thin beryllium centre lets particles through almost undisturbed. Further out the pipe widens like a cone, so that particles cross its wall at a steep angle.',
    [['Inner radius (centre)','21.7 mm'],['Beryllium wall','0.8 mm'],['Inner radius at 10.5 m','73 mm'],['Widest part','200 mm at 17–18 m']]);
  s.clip = false;
  const be = makeMat(s, 0xa9adb3, .85, .28), ss = makeMat(s, 0xc2c5c8, .95, .22), dk = makeMat(s, 0x54585c, .8, .4);
  put(s, S().ring(.0217,.0225,-1.902,1.902,64), be);
  const a = S(), f = S();
  /* [z, inner radius, wall]: cones and tubes */
  const wall = P => a.revolve([...P.map(([z, r, t]) => [r+t, z]), ...P.slice().reverse().map(([z, r]) => [r, z])], 48);
  wall([[1.904,.0217,.001],[3.155,.0217,.001],[3.185,.02373,.0015],[3.488,.02373,.0015]]);
  wall([[3.492,.0243,.001],[10.498,.0730,.0025]]);
  wall([[10.522,.0731,.003],[13.981,.0975,.003],[14.228,.0315,.0075],[15.363,.0315,.0075]]);
  wall([[15.403,.050,.0015],[15.671,.050,.0015]]); wall([[15.711,.045,.002],[16.424,.045,.002],[17.058,.200,.005],[17.918,.200,.005],[18.340,.0876,.0035],[18.560,.028,.0015]]);
  wall([[18.626,.028,.0015],[18.875,.028,.0015],[18.905,.017,.0045],[26.5,.017,.003]]);
  for (const [z, r0, r1] of [[3.185,.0255,.0375],[3.490,.0258,.041],[10.510,.0758,.101],[15.383,.0400,.076],[15.691,.0475,.065],[18.593,.0300,.040]]) { // flanges in pairs, with bolts
    f.ring(r0,r1,z-.012,z-.001,40).ring(r0,r1,z+.001,z+.012,40);
    for (let i = 0; i < 12; i++) { const t = TAU*i/12, q = (r0+r1*2)/3; f.rod([q*cos(t),q*sin(t),z-.018],[q*cos(t),q*sin(t),z+.018],r1*.045,6); }
  }
  for (const [z, r, l] of [[3.2325,.0275,.08],[3.3925,.0275,.08],[15.528,.053,.12],[18.835,.031,.045]]) { // bellows
    const p = [[r-.0012,z-l/2]]; for (let i = 0; i <= 12; i++) p.push([r+(i%2)*r*.22, z-l/2+l*i/12]); p.push([r-.0012,z+l/2]); f.revolve(p, 40); }
  put(s, a, ss, SIDES); put(s, f, dk, SIDES);
});
