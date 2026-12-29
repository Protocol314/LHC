// Beam pipe
import { TAU, sin, cos } from '../../../shared/js/util.js';
import { S } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, CU, build } from '../../../shared/js/systems.js';

build('Beam pipe', () => {
  const s = system('beam','inf','Beam pipe',0xc9ccd0,'z −26 to +19 m',[.9,.35,1.2, 0,0,.3],
    'The vacuum tube that carries the beams. Its beryllium centre is narrower than in ATLAS and CMS, so the first silicon layer sits only 23 mm from the beam. On the muon side the pipe widens inside the absorbers.',
    [['Inner radius (centre)','18.2 mm'],['Beryllium wall','0.8 mm'],['Beryllium section','88.8 cm long'],['Radius at the muon filter','about 215 mm']]);
  s.clip = false;
  const be = makeMat(s, 0xa9adb3, .85, .28), al = makeMat(s, 0xc2c5c8, .95, .22), cu = makeMat(s, CU, .85, .32), dk = makeMat(s, 0x54585c, .8, .4);
  put(s, S().ring(.0182,.0190,-.444,.444,64), be);
  /* [z, inner radius, wall]: cones and tubes. The A side is at positive z, the muon side at negative z */
  const a = S(), c = S(), f = S(), wall = (s, P) => s.revolve([...P.map(([z, r, t]) => [r+t, z]), ...P.slice().reverse().map(([z, r]) => [r, z])], 48);
  wall(a, [[.446,.0182,.0008],[.652,.0182,.0008],[.674,.0242,.0008],[4.238,.0242,.0008]]);
  wall(a, [[-.446,.0182,.0008],[-.578,.0182,.0008]]); wall(a, [[-.702,.0182,.0010],[-.800,.0290,.0012],[-.803,.0400,.0030],[-1.2,.0400,.0030],[-4.99,.0605,.0025],[-5.99,.0830,.0020],[-12.5,.178,.002],[-18.0,.252,.003],[-18.82,.116,.003],[-18.86,.040,.002],[-26,.040,.002]]);
  wall(c, [[4.262,.040,.002],[9.02,.040,.002]]); wall(c, [[9.06,.040,.002],[19,.040,.002]]);
  for (const [z, r0, r1] of [[4.250,.0265,.076],[9.040,.0425,.076]]) { f.ring(r0,r1,z-.011,z-.001,40).ring(r0,r1,z+.001,z+.011,40);
    for (let i = 0; i < 12; i++) { const t = TAU*i/12, q = r1*.86; f.rod([q*cos(t),q*sin(t),z+.012],[q*cos(t),q*sin(t),z+.020],.0035,6).rod([q*cos(t),q*sin(t),z-.020],[q*cos(t),q*sin(t),z-.012],.0035,6); } }
  for (const [z, r, l, k] of [[-.64,.0188,.118,.12]]) { const p = [[r-.0006,z-l/2]]; for (let i = 0; i <= 24; i++) p.push([r+(i%2)*r*k, z-l/2+l*i/24]); p.push([r-.0006,z+l/2]); f.revolve(p, 40); } // bellows
  put(s, a, al); put(s, c, cu); put(s, f, dk);
});
