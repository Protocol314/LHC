// Beam pipe
import { TAU, sin, cos } from '../../../shared/js/util.js';
import { S, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';
import { PIPE, pipe } from '../dims.js';

build('Beam pipe', () => {
  const s = system('beam','inf','Beam pipe',0xc9ccd0,'z −26 to +30 m',[1.5,.7,1.4, 0,0,2.6],
    'The vacuum tube that carries the beams. It widens like a cone, always pointing at the collision point, and is made of beryllium up to the calorimeters. Particles in LHCb fly close to the beam, so every gram of pipe matters.',
    [['Beryllium section','12 m, three pieces'],['Inner radius','25 mm at z 2.4 m, 119 mm at 11.9 m'],['Wall','1 to 2.4 mm beryllium'],['After the calorimeters','steel, 4 mm']]);
  s.clip = false;
  const be = makeMat(s, 0xa9adb3, .85, .28), st = makeMat(s, 0x9da2a6, .9, .3), cu = makeMat(s, CU, .85, .32), dk = makeMat(s, 0x54585c, .8, .4), rope = makeMat(s, 0x2b2d30, .2, .6);
  const wall = (s, P) => s.revolve([...P.map(([z, r, t]) => [r+t, z]), ...P.slice().reverse().map(([z, r]) => [r, z])], 48), a = S(), b = S(), c = S(), f = S();
  wall(a, [[.973,.0270,.001],[1.080,.0270,.001],[2.165,.0541,.001],...PIPE.slice(1,6)]);
  wall(a, PIPE.slice(7,12)); wall(a, PIPE.slice(12,18)); wall(b, PIPE.slice(18,22)); wall(b, [...PIPE.slice(21),[19.678,.0300,.003],[19.730,.0300,.003]]);
  wall(c, [[-26,.026,.002],[-3.30,.026,.002],[-3.10,.040,.002],[-1.079,.040,.002]]); wall(c, [[19.76,.030,.002],[30,.030,.002]]); wall(b, [[-1.075,.040,.002],[-.873,.040,.002]]);
  /* Bellows between the pieces take up movement when the pipe is baked out */
  const bellows = (z0, z1, r, d, n) => { const p = [[r,z0]]; for (let i = 0; i <= 2*n; i++) p.push([r+.0006+(i%2)*d, z0+(z1-z0)*i/(2*n)]); p.push([r,z1]); f.revolve(p, 40); };
  bellows(2.965,3.045,.0296,.0095,12); bellows(3.060,3.100,.0320,.0060,6); bellows(6.735,6.80,.0710,.012,5); bellows(6.835,6.90,.0715,.012,5); bellows(13.245,13.45,.1480,.022,10); bellows(14.044,14.25,.1480,.022,10);
  /* Bolted flanges */
  for (const [z, r0, r1] of [[-1.077,.0425,.076],[2.812,.0294,.043],[6.915,.0725,.098],[13.100,.1345,.1625],[14.398,.1485,.1775],[19.745,.0335,.076]]) { f.ring(r0,r1,z-.012,z-.001,40).ring(r0,r1,z+.001,z+.012,40);
    for (let i = 0; i < 12; i++) { const t = TAU*i/12, q = (r0+r1*2)/3+.004; f.rod([q*cos(t),q*sin(t),z+.013],[q*cos(t),q*sin(t),z+.019],.003,6).rod([q*cos(t),q*sin(t),z-.019],[q*cos(t),q*sin(t),z-.013],.003,6); } }
  put(s, a, be); put(s, b, st); put(s, c, cu); put(s, f, dk);
  /* Inside the magnet the pipe hangs on thin ropes */
  const k = S(), col = S(); for (const [z, x, y] of [[3.93,1.72,.62],[6.46,2.62,1.12]]) { const r = pipe(z); col.ring(r+.001,r+.006,z-.015,z+.015,40); for (const [i, j] of [[1,1],[-1,1],[-1,-1],[1,-1]]) { const l = Math.hypot(x,y); k.rod([i*x*(r+.006)/l,j*y*(r+.006)/l,z],[i*x,j*y,z],.0022,6); } }
  put(s, k, rope, null, { cast: false }); put(s, col, dk);
});
