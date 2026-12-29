// Vertex locator
import * as THREE from 'three';
import { PI, sin, cos } from '../../../shared/js/util.js';
import { S, rect, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, CU, build } from '../../../shared/js/systems.js';
import { HALF, at, solid } from '../dims.js';

/* z of the 26 stations. The two halves are shifted by 12.5 mm, so that their modules overlap */
const STATIONS = [-281.25,-256.25,-231.25,-206.25,-131.25,-56.25,-31.25,-6.25,18.75,43.75,68.75,93.75,118.75,143.75,168.75,193.75,218.75,243.75,268.75,318.75,393.75,493.75,593.75,643.75,693.75,743.75].map(z => z/1000);

build('Vertex locator', () => {
  const s = system('velo','trk','Vertex locator (VELO)',0x4a76b8,'z −0.29 to +0.75 m',[.92,.62,-.62, 0,0,.16],
    'Pixel detectors that come within 5.1 mm of the beams, closer than anything else at the LHC. They move in only when the beams are stable. The two halves fit into each other around the collision point and find particles that decay after a few millimetres.',
    [['Modules','52, each with 12 pixel chips'],['Pixels','41 million of 55 × 55 µm'],['Distance to the beam','5.1 mm closed, 3 cm open'],['Cooling','liquid CO₂ at −30 °C'],['New in','2022']]);
  const si = makeMat(s, 0x3b5f96, .55, .26,'tile'), sub = makeMat(s, 0x4c5258, .5, .38), pcb = makeMat(s, 0x2f6b4f, .15, .5), cab = makeMat(s, 0xb98a3c, .35, .42), cf = makeMat(s, 0x2a2c2f, .3, .5,'weave'), al = makeMat(s, AL, .85, .32), foil = makeMat(s, 0xc4c8ca, .9, .3), cu = makeMat(s, CU, .8, .35);
  /* Half -x as in the geometry of the collaboration, half +x is the same turned by 180 degrees */
  const M = STATIONS.flatMap(z => [HALF[0].clone().setPosition(0,0,z-.00625), HALF[1].clone().setPosition(0,0,z+.00625)]), all = l => M.flatMap(m => l.map(q => m.clone().multiply(q)));
  /* Four tiles of 42.6 x 14.1 mm, two on each side of the cooling plate, turned by 45 degrees: [u, v, angle, side] */
  const T = [[.0159,-.0121,0,-1],[.0172,-.0259,0,1],[-.0121,-.0160,PI/2,1],[-.0259,-.0160,PI/2,-1]].map(([u, v, a, q]) => new THREE.Matrix4().makeRotationZ(-PI/4).multiply(at(u, v, q*.00055, a)));
  put(s, S().box(-.02125,.02125,-.0070,.0070,-.0002,.0002), si, all(T));
  const plate = [[-.0107,.0035],[.0180,.0322],[.0105,.0480],[-.0120,.0700],[-.0660,.0700],[-.0900,.0460],[-.0900,-.0400],[-.0835,-.0465],[-.0100,-.0465],[.0135,-.0205]];
  put(s, S().extrude(plate,-.00025,.00025), sub, M);
  const h = S(), l = S(), c = S(); for (const q of [-1,1]) { const z = (a, b) => [q*a, q*b].sort((x, y) => x-y); h.box(-.088,-.051,q > 0 ? -.016 : -.036,q > 0 ? .030 : .008,...z(.0004,.0012)).box(-.040,-.006,.030,.062,...z(.0004,.0012)); l.box(-.250,-.0885,-.012,q > 0 ? .006 : .008,...z(.0016,.0024)); }
  for (const y of [-.020,.020]) c.rod([-.0915,y,0],[-.262,y,0],.0045,8); h.box(-.1290,-.1090,-.0640,.0640,.0060,.0070).box(-.1290,-.1090,-.0640,.0640,-.0070,-.0060);
  put(s, h, pcb, M); put(s, l, cab, M); put(s, c, cf, M);
  /* Corrugated aluminium foil between the detectors and the beam vacuum. It follows the modules of its own half and leaves room for the other half */
  const B = [[-.040,-.110],[-.030,-.070],[.004,-.050],[.024,-.037],[.0275,-.030],[-.0035,-.0025],[-.0045,0],[-.0030,.0040],[.0035,.0095],[.0240,.0325],[.0170,.0510],[-.0080,.0750],[-.0300,.0850],[-.040,.110]], R = [[-.040,-.110],[-.040,-.085],[-.036,-.064],[-.036,-.050],[-.030,-.034],[-.0080,-.0095],[-.0045,0],[-.0048,.0020],[-.0085,.0045],[-.0330,.0300],[-.0330,.0370],[-.036,.0500],[-.040,.0850],[-.040,.110]];
  const zs = [-.330], k = [0]; for (const z0 of STATIONS) { const z = z0-.00625; for (const [d, v] of [[-.0085,0],[-.0040,1],[.0040,1],[.0085,0]]) if (z+d > zs[zs.length-1]+.0005) { zs.push(z+d); k.push(v); } } zs.push(.768); k.push(0);
  const n = B.length, P = (i, j, t) => [B[j][0]*k[i]+R[j][0]*(1-k[i])-t, B[j][1]*k[i]+R[j][1]*(1-k[i]), zs[i]], tri = [], q4 = (a, b, c, d) => tri.push([a,b,c],[a,c,d]), th = .0007, L = zs.length-1;
  for (let i = 0; i < L; i++) { for (let j = 0; j < n-1; j++) { q4(P(i,j,0),P(i,j+1,0),P(i+1,j+1,0),P(i+1,j,0)); q4(P(i,j,th),P(i+1,j,th),P(i+1,j+1,th),P(i,j+1,th)); } q4(P(i,0,0),P(i+1,0,0),P(i+1,0,th),P(i,0,th)); q4(P(i,n-1,0),P(i,n-1,th),P(i+1,n-1,th),P(i+1,n-1,0)); }
  for (let j = 0; j < n-1; j++) { q4(P(0,j,0),P(0,j,th),P(0,j+1,th),P(0,j+1,0)); q4(P(L,j,0),P(L,j+1,0),P(L,j+1,th),P(L,j,th)); }
  const shifted = [HALF[0], HALF[1].clone().setPosition(0,0,.0125)]; // like the modules
  put(s, solid(tri), foil, shifted);
  const bx = S(); for (const y of [-.1115,.1115]) bx.extrude([[-.036,-.333],[-.036,.771],[-.160,.771],[-.160,-.333]],y-.0008,y+.0008,'y'); for (const z of [-.3345,.7725]) bx.extrude([[-.160,-.1123],[-.008,-.1123],[-.008,.1123],[-.160,.1123]],z-.0008,z+.0008);
  bx.extrude([[-.135,-.355],[.135,-.355],[.135,.800],[-.135,.800]],-.181,-.1615,'x',[[[-.1095,-.3295],[.1095,-.3295],[.1095,.7685],[-.1095,.7685]]]);
  put(s, bx, foil, shifted);
  /* Base that carries the modules and slides sideways */
  const d = S(); d.extrude([[-.195,-.432],[.195,-.432],[.195,.888],[-.195,.888]],-.300,-.268,'x',[[[-.128,-.360],[.128,-.360],[.128,.810],[-.128,.810]]]).box(-.267,-.263,-.190,.190,-.400,.780); put(s, d, al, HALF);
  const w = S(); for (const z of [.876]) w.ring(.0282,.0292,z-.01,z+.01,48); w.revolve([[.0079,.788],[.0082,.788],[.0284,.8658],[.0281,.8658]],48).revolve([[.0060,-.346],[.0063,-.346],[.0272,-.52],[.0272,-.866],[.0269,-.866],[.0269,-.52]],48); put(s, w, cu);
});

build('Vacuum vessel', () => {
  const s = system('tank','inf','VELO vacuum vessel',0x9aa1a4,'z −0.9 to +1.0 m',[2.5,1.4,-1.2, 0,0,.25],
    'Steel vessel around the vertex locator. Its thin curved exit window lets particles pass into the first RICH detector. The hoods on both sides cover the bellows and cable connections and are simplified.',
    [['Main vessel','1.44 m long, 0.96 m across'],['Exit window','2 mm aluminium, curved'],['Pressure inside','about 10⁻⁹ mbar around the beam']]);
  const st = makeMat(s, 0x9da3a6, .85, .33), al = makeMat(s, AL, .9, .3), dk = makeMat(s, 0x5b6167, .75, .42), pcb = makeMat(s, 0x2f4d74, .2, .5);
  const c = S(), z0 = -.440, z1 = .890, a0 = .4451, a1 = PI-.4451; for (const q of [0, PI]) c.ring(.475,.481,z0,z1,48,a0+q,a1+q);
  for (const q of [-1,1]) { const X = (a, b) => [q*a, q*b].sort((x, y) => x-y); c.extrude([[-.205,z0],[.205,z0],[.205,z1],[-.205,z1]],...X(.446,.484),'x',[[[-.130,-.365],[.130,-.365],[.130,.815],[-.130,.815]]]);
    c.extrude([[-.270,-.420],[.270,-.420],[.270,.870],[-.270,.870]],...X(.486,.500),'x',[[[-.200,-.365],[.200,-.365],[.200,.815],[-.200,.815]]]); }
  c.ring(.475,.555,-.4775,-.4425,72).ring(.4025,.555,.8925,.9325,72); put(s, c, st);
  /* Upstream cover, simplified */
  put(s, S().revolve([[.0425,-.870],[.0480,-.870],[.0500,-.760],[.300,-.640],[.505,-.515],[.555,-.515],[.555,-.480],[.500,-.480],[.300,-.610],[.0425,-.735]],72).ring(.0508,.0760,-.866,-.846,40), st);
  const R = .978, zc = 1.8367, w = [], v = []; for (let i = 0; i <= 14; i++) { const r = .0492+(.4005-.0492)*i/14; w.push([r, zc-Math.sqrt(R*R-r*r)]); v.push([r, zc-Math.sqrt((R+.002)**2-r*r)]); }
  put(s, S().revolve([...w, ...v.reverse()],72).ring(.402,.455,.9345,.9635,72), al);
  const b = S(), p = S(); for (let i = 0; i < 32; i++) { const t = 2*PI*(i+.5)/32; b.rod([.53*cos(t),.53*sin(t),-.441],[.53*cos(t),.53*sin(t),-.430],.009,6).rod([.53*cos(t),.53*sin(t),.880],[.53*cos(t),.53*sin(t),.891],.009,6); }
  for (const q of [-1,1]) { const X = (a, b) => [q*a, q*b].sort((x, y) => x-y), o = rect(.52,1.27,0,.225), i = rect(.49,1.24,0,.225); b.extrude(o,...X(.502,.780),'x',[i]).extrude(o,...X(.782,.796),'x',[[...circle(.055,20,0,0)], ...[-.27,.27,.54,.72].map(z => circle(.055,20,0,z))]);
    for (const z of [-.27,0,.27,.54,.72]) { b.extrude(circle(.070,24,0,z),...X(.798,.815),'x',[circle(.040,20,0,z)]); p.extrude(circle(.038,16,0,z),...X(.785,.860),'x'); } }
  put(s, b, dk); put(s, p, pcb);
});
