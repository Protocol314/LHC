// Upstream tracker and scintillating fibre tracker
import { PI } from '../../../shared/js/util.js';
import { S, rect, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { HALF, UTZ, SCIFI, TILT, FLOOR, at } from '../dims.js';

const four = l => HALF.flatMap(h => l.map(m => h.clone().multiply(m)));

build('Upstream tracker', () => {
  const s = system('ut','trk','Upstream tracker (UT)',0x4f7fc0,'z 2.3–2.7 m',[2.6,1.5,.9, 0,.05,2.48],
    'Four layers of silicon strips just before the magnet, installed in early 2023. The two middle layers are tilted by 5 degrees, which gives the height of a hit as well. A track seen here and in the vertex locator tells the software where to look behind the magnet.',
    [['Staves','68 in 4 layers'],['Sensors','968'],['Strips','537,000, 93 or 187 µm apart'],['Stereo angle','±5°'],['Box','2.0 × 2.0 × 0.43 m']]);
  const si = makeMat(s, 0x3f63a0, .5, .28,'stave'), pcb = makeMat(s, 0x2f6b4f, .15, .5), wallm = makeMat(s, 0xb9bcb6, .3, .5,'comb'), al = makeMat(s, AL, .85, .34), cab = makeMat(s, 0x2b2f33, .2, .6), st = makeMat(s, 0x667079, .65, .45);
  const R = .0385, o = .04795, near = [[.04975,-.8285],[.04975,.8285],[-.04975,.8285],...Array.from({ length: 13 }, (_, i) => { const y = R*Math.sin(PI/2-PI*i/12); return [Math.max(-.04975, Math.sqrt(Math.max(0, R*R-y*y))-o), y]; }),[-.04975,-.8285]];
  const M = [[], []], tilt = [0,-TILT,TILT,0]; UTZ.forEach((z, l) => { for (let i = 0; i < (l < 2 ? 8 : 9); i++) HALF.forEach((h, q) => M[i ? 1 : 0].push(h.clone().multiply(at((i+.5)*.0959,0,z+((i+q)%2 ? .0046 : -.0046),tilt[l])))); });
  put(s, S().extrude(near,-.0036,.0036), si, M[0]); put(s, S().box(-.04975,.04975,-.8285,.8285,-.0036,.0036), si, M[1]);
  const e = S(); for (const y of [-.880,.832]) e.box(-.045,.045,y,y+.048,-.0030,.0030); put(s, e, pcb, [...M[0], ...M[1]]);
  /* Light box, its frame and the rail it hangs from */
  const b = S(), z = 2.485; b.extrude(rect(2.04,1.96),z-.1945,z+.1945,'z',[rect(1.99,1.91)]); for (const [a, c] of [[z-.215,z-.197],[z+.197,z+.215]]) b.extrude(rect(2.04,1.96),a,c,'z',[circle(.055,40)]); put(s, b, wallm);
  put(s, S().extrude(rect(2.586,2.628),z-.015,z+.015,'z',[rect(2.046,1.966)]), al);
  const c = S(); for (let i = -8; i <= 8; i++) for (const q of [-1,1]) c.box(i*.108-.040,i*.108+.040,Math.min(q*.985,q*1.28),Math.max(q*.985,q*1.28),z+.020,z+.060); put(s, c, cab);
  const r = S().box(-2.60,2.60,1.340,1.470,z-.06,z+.06); for (const q of [-1,1]) r.box(q*2.50-.06,q*2.50+.06,FLOOR,1.337,z-.06,z+.06); for (const q of [-1,1]) r.box(q*1.1-.03,q*1.1+.03,1.316,1.338,z-.03,z+.03); put(s, r, st);
});

build('SciFi tracker', () => {
  const s = system('scifi','trk','SciFi tracker',0x7fb5a2,'z 7.8–9.4 m',[7.4,4.4,4.4, 0,0,8.5],
    'Three stations of plastic fibres, each as thin as a quarter of a millimetre, that glow where a particle passes. Together with the tracker before the magnet they measure how much a track was bent, and so its momentum. The light is read out at the top and bottom, far from the beam.',
    [['Fibres','more than 10,000 km, 0.25 mm thick'],['Area','340 m² in 12 layers'],['Modules','128, each 0.5 × 4.85 m'],['Resolution','better than 0.1 mm'],['Readout','silicon photomultipliers at −40 °C']]);
  const fb = makeMat(s, 0xc3cdc4, .05, .5,'fibre'), ro = makeMat(s, 0x3f454a, .4, .5), al = makeMat(s, 0xa9b0b3, .8, .38), st = makeMat(s, 0x667079, .65, .45), pcb = makeMat(s, 0x35704f, .15, .5);
  const w = .2625, y0 = .0008, y1 = 2.4255, notch = q => [[-w,y0],[w,y0],[w,y1],[-w,y1]].flatMap(([x, y]) => y === y0 && x*q > 0 ? (q > 0 ? [[w-.128,y0],[w-.128,.122],[w,.122]] : [[-w,.122],[-w+.128,.122],[-w+.128,y0]]) : [[x, y]]);
  const inner = [[], []], outer = []; SCIFI.forEach((z0, k) => [[-.1049,0],[-.0351,-TILT],[.0351,TILT],[.1049,0]].forEach(([d, a]) => { for (let i = 0; i < (k < 2 ? 5 : 6); i++) for (const q of [1,-1]) { const m = at(q*(i+.5)*.53,0,z0+d,a); i ? outer.push(m) : inner[q > 0 ? 0 : 1].push(m); } }));
  put(s, S().extrude(notch(-1),-.0207,.0207), fb, four(inner[0])); put(s, S().extrude(notch(1),-.0207,.0207), fb, four(inner[1])); put(s, S().box(-w,w,y0,y1,-.0207,.0207), fb, four(outer));
  /* Cold boxes with the photomultipliers and the electronics */
  const b = S().box(-.250,.250,y1+.003,y1+.130,-.0205,.0205), e = S(); for (let i = 0; i < 8; i++) e.box(-.245+i*.0625,-.192+i*.0625,y1+.133,y1+.275,-.0180,.0180); const all = four([...inner[0], ...inner[1], ...outer]); put(s, b, ro, all); put(s, e, pcb, all);
  /* C-shaped frames. Each carries two layers and rolls out to the side */
  const c = S(), F = SCIFI.flatMap(z => [at(0,0,z-.07), at(0,0,z+.07)]);
  c.extrude([[.003,3.0625],[.003,2.3095],[3.51,2.3095],[3.51,-2.3765],[.003,-2.3765],[.003,-3.0625],[4.15,-3.0625],[4.15,3.0625]],-.0055,.0055);
  for (const q of [-1,1]) { const Z = q > 0 ? [.0085,.060] : [-.060,-.0085]; c.box(3.51,3.53,-2.36,2.29,...Z).box(4.13,4.15,-3.03,3.03,...Z).box(.003,4.15,3.0425,3.0625,...Z).box(.003,4.15,-3.0625,-3.0425,...Z); } for (const y of [-1.0313,.9685]) c.box(.003,3.300,y-.013,y+.013,-.0125,-.0085).box(.003,3.300,y-.013,y+.013,.0085,.0125);
  put(s, c, al, four(F));
  const r = S(); for (const m of F) { const z = m.elements[14]; r.box(-4.64,4.64,3.075,3.20,z-.022,z+.022); }
  for (const q of [-1,1]) for (const z of [7.86,9.30]) r.box(q*4.75-.08,q*4.75+.08,-3.896,3.36,z-.08,z+.08); for (const q of [-1,1]) r.box(q*4.65-.18,q*4.65+.18,3.363,3.52,7.70,9.40); for (const q of [-1,1]) for (const z of SCIFI) r.box(q*4.56-.04,q*4.56+.04,3.203,3.360,z-.092,z+.092);
  put(s, r, st);
});
