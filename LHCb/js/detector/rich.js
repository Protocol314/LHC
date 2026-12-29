// Ring-imaging Cherenkov detectors
import * as THREE from 'three';
import { PI, sin, cos, max, hypot } from '../../../shared/js/util.js';
import { S, rect, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { HALF, RICH2, at, sheet, cutBox, wall } from '../dims.js';

const tiltX = (y, z, a) => new THREE.Matrix4().makeRotationX(a).setPosition(0, y, z), turnY = (x, z, a, y = 0) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z);
const twice = M => HALF.flatMap(h => M.map(m => h.clone().multiply(m)));

build('RICH 1', () => {
  const s = system('rich1','pid','RICH 1',0x6f8fa6,'z 0.99–2.27 m',[3.4,2.2,-.9, 0,.1,1.65],
    'Fast particles in this gas give off light in rings, and the size of a ring gives the speed. Curved mirrors in the path of the particles and flat mirrors outside it lead the light up and down to photon detectors, which sit in thick iron boxes against the field of the magnet.',
    [['Gas','C₄F₁₀'],['Momentum range','2 to 60 GeV'],['Curved mirrors','4, radius 3.65 m, carbon fibre'],['Flat mirrors','16'],['Magnetic shield','iron, 10 cm thick']]);
  const fe = makeMat(s, 0x54708a, .2, .48,'iron'), mir = makeMat(s, 0xe6ebed, .6, .2, 'none', { env: 1.5 }), cf = makeMat(s, 0x2a2c2f, .3, .5,'weave'), pm = makeMat(s, 0x4a3c26, .3, .3,'pmt'), el = makeMat(s, 0x35704f, .15, .5), al = makeMat(s, AL, .85, .34), win = makeMat(s, 0xb9b49c, .1, .5,'comb');
  put(s, S().extrude([[.55,.99],[2,.99],[2,2.61],[1.6,2.61],[1.6,2.56],[1.8,2.56],[1.8,2.165],[.83,2.165],[.83,2.065],[1.9,2.065],[1.9,1.04],[.55,1.04]],-.922,.922,'x'), fe, HALF);
  const side = [[.28,.99],[2,.99],[2,2.165],[.83,2.165],[.83,1.76],[.28,1.76]]; put(s, S().extrude(side,.925,1.025,'x').extrude(side,-1.025,-.925,'x'), fe, HALF);
  /* Curved mirrors: quarters of spheres centred at y = ±0.933 m, z = -1.50 m */
  const R = 3.65, yc = .933, zc = -1.5, z = (x, y) => zc+Math.sqrt(R*R-x*x-(y-yc)**2), n = (x, y) => [x/R, (y-yc)/R, (z(x, y)-zc)/R], hole = y => max(.0025, y < .064 ? Math.sqrt(.064**2-y*y) : 0);
  const a = S(), b = S(); for (const [o, t, u] of [[a,.004,0],[b,.004,.0045]]) { const f = (x, y) => z(x, y)+u; sheet([.0025,.6525,26],hole,() => .7425,22,f,t,n,o); sheet([.0025,.6525,26],() => -.7425,y => -hole(y),22,f,t,n,o); }
  put(s, a, mir, HALF); put(s, b, cf, HALF);
  /* Flat mirrors and the photon detectors behind them */
  const f = S(), k = S(); for (const x of [-.5595,-.1865,.1865,.5595]) for (const y of [-.2215,.2215]) f.box(x-.185,x+.185,y-.220,y+.220,-.006,0); k.box(-.60,.60,-.40,.32,-.030,-.010);
  const M = [tiltX(.764,1.217,-.25656)]; put(s, f, mir, twice(M)); put(s, k, cf, twice(M));
  const P = twice([tiltX(1.4077,1.6414,-1.0088)]), e = S(), h = S(); for (let i = 0; i < 11; i++) { const x = -.67+i*.134; e.box(x-.050,x+.050,-.19,.29,.106,.205); } h.box(-.74,.74,-.324,.324,.092,.103);
  put(s, S().box(-.739,.739,-.3235,.3235,0,.089), pm, P); put(s, h, al, P); put(s, e, el, P);
  /* Gas enclosure with its thin exit window */
  const g = S().extrude(rect(1.80,1.09),.968,.985,'z',[circle(.458,64)]).extrude(rect(1.80,1.62),2.170,2.230,'z',[rect(1.53,1.30)]); for (const q of [-1,1]) g.box(Math.min(q*.900,q*.918),Math.max(q*.900,q*.918),-.545,.545,.988,2.166); put(s, g, al);
  put(s, S().extrude(rect(1.555,1.321),2.234,2.252,'z',[circle(.0635,40)]), win);
});

build('RICH 2', () => {
  const s = system('rich2','pid','RICH 2',0x8fa9bd,'z 9.5–11.8 m',[9.5,5.5,4.2, 0,0,10.6],
    'The second RICH covers the faster particles that fly closest to the beam. Its light goes sideways: 56 hexagonal curved mirrors and 40 flat ones send it to photon detectors at the left and right, out of the way of the particles.',
    [['Gas','CF₄, about 100 m³'],['Momentum range','15 to 100 GeV'],['Curved mirrors','56 hexagons, radius 8.6 m'],['Flat mirrors','40'],['Height','7.2 m']]);
  const al = makeMat(s, 0xb4babd, .85, .34), pan = makeMat(s, 0x8ea3b2, .35, .45), win = makeMat(s, 0xc9c5b2, .1, .55,'comb'), mir = makeMat(s, 0xe6ebed, .6, .2, 'none', { env: 1.5 }), hc = makeMat(s, 0xb7b9b4, .4, .45,'comb'), fe = makeMat(s, 0x54708a, .2, .48,'iron'), pm = makeMat(s, 0x4a3c26, .3, .3,'pmt'), el = makeMat(s, 0x35704f, .15, .5), cf = makeMat(s, 0x2a2c2f, .3, .5,'weave'), qz = makeMat(s, 0xcfe0e6, .1, .08);
  const O = [at(0,0,RICH2)], put2 = (g, m) => put(s, g, m, twice(O)), P = m => twice(O.map(o => o.clone().multiply(m)));
  put(s, S().extrude(rect(6.0,6.36),-1.181,-1.151,'z',[circle(.1475,48)]).extrude(rect(7.4,6.36),1.151,1.181,'z',[circle(.1815,48)]), win, O);
  /* Floor, ceiling and slanted side walls of the gas volume, with an opening towards each photon detector */
  const c = S(); for (const y of [-3.180,3.150]) c.extrude([[-2.99,-1.148],[2.99,-1.148],[3.68,1.148],[-3.68,1.148]],y,y+.030,'y');
  const w = S(), L = hypot(.69,2.296), W = twice([turnY(3.355,RICH2,Math.atan2(-2.296,.69))]); w.extrude(rect(L-.02,6.29),.0,.028,'z',[rect(1.34,1.66,.12,-.05)]);
  put(s, c, pan, O); put(s, w, pan, W);
  put(s, S().revolve([[.1445,-1.15],[.1465,-1.15],[.1795,1.15],[.1775,1.15]],64), cf, O);
  /* Superstructure of square aluminium rods */
  const f = S(), r = .0283, bar = (x0, x1, y0, y1, z0, z1) => f.box(x0-r,x1+r,y0-r,y1+r,z0-r,z1+r), z = 1.19;
  for (const q of [-1,1]) for (const v of [3.277,3.677]) for (const d of [-1,1]) bar(-4.117,4.117,q*v,q*v,d*z,d*z);
  for (const q of [-1,1]) for (const x of [-4.117,-3.125,-2.6,-1.34,0,1.34,2.6,3.125,4.117]) { for (const v of [3.277,3.677]) f.box(x-r,x+r,q*v-r,q*v+r,-z+r+.002,z-r-.002); for (const d of [-1,1]) f.box(x-r,x+r,Math.min(q*3.277,q*3.677)+r+.002,Math.max(q*3.277,q*3.677)-r-.002,d*z-r,d*z+r); }
  for (const x of [-4.117,4.117]) for (const d of [-1,1]) { f.box(x-.0425,x+.0425,-3.246,3.246,d*z-.0425,d*z+.0425); f.box(x-.06,x+.06,-3.80,-3.708,d*z-.06,d*z+.06); } for (const x of [-1.34,1.34]) for (const d of [-1,1]) f.box(x-.06,x+.06,-3.80,-3.708,d*z-.06,d*z+.06);
  put(s, f, al, O);
  /* Curved mirrors: seven rows of hexagons on each side, half ones next to the middle. Their inner edge is slanted, because the mirrors lean */
  const h = .255, w2 = .2208, hex = [[0,h],[w2,h/2],[w2,-h/2],[0,-h],[-w2,-h/2],[-w2,h/2]], half = [[-.0089,h],[w2,h/2],[w2,-h/2],[.0199,-h]], RR = 8.6, C = [3.2696,0,-7.3762], B = .182, arc = (x0, a, b, y0) => Array.from({ length: 13 }, (_, i) => { const t = a+(b-a)*i/12; return [B*cos(t)-x0, B*sin(t)-y0]; });
  const near = [[0,h],[w2,h/2],[w2,-h/2],[0,-h],...arc(.2255,-1.178,1.178,0)], low = [[.0007,h],[w2,h/2],[w2,-h/2],...arc(0,1.232,PI/2-.052,.3897)], shapes = [[hex,[]],[half,[]],[near,[]],[low,[]]];
  for (let j = -3; j <= 3; j++) for (let i = 0; i < 4; i++) { const odd = j%2 !== 0, x = odd ? .4457*i : .2255+.4457*i, y = .3897*j, k = odd ? (i ? 0 : Math.abs(j) === 1 ? 3 : 1) : (j === 0 && i === 0 ? 2 : 0), d = Math.sqrt(RR*RR-(x-C[0])**2-y*y), N = new THREE.Vector3(x-C[0], y, d).normalize();
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0).cross(N).normalize(), new THREE.Vector3().crossVectors(N, new THREE.Vector3(0,1,0).cross(N).normalize()), N).setPosition(x, y, C[2]+d); shapes[k][1].push([m, j]); }
  for (const [p, M] of shapes) for (const up of [1,-1]) { const l = M.filter(([, j]) => p === half || p === low ? j*up > 0 : up > 0).map(q => q[0]); if (l.length) put(s, S().extrude(up > 0 ? p : p.map(([x, y]) => [x, -y]),0,.006), mir, P0(l)); }
  function P0(l) { return twice(l.map(m => O[0].clone().multiply(m))); }
  const cb = cutBox(.012,1.432,-2.95,2.95,.2,40).map(([x, y]) => [(x-.721)/.961, y]); put(s, S().extrude(cb,-.020,.020), hc, P(turnY(.721,.920,-.28)));
  /* Flat mirrors */
  const t = S(); for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j++) { const x = -.6195+.413*i, y = .383*j; t.box(x-.205,x+.205,y-.190,y+.190,-.006,0); }
  put(s, t, mir, P(turnY(2.041,-.934,.185))); put(s, S().box(-.725,.725,-2.625,2.625,-.060,-.020), hc, P(turnY(2.041,-.934,.185)));
  /* Photon detectors in their iron boxes */
  const D = P(turnY(3.9914,.14874,1.065)), e = S(); for (let j = 0; j < 12; j++) e.box(-.36,.36,-.70+j*.122,-.61+j*.122,.076,.24);
  put(s, S().box(-.40,.40,-.74,.74,-.070,.060), pm, D); put(s, S().box(-.40,.40,-.745,.745,.0625,.0735), al, D); put(s, e, el, D);
  put(s, S().box(-.375,.375,-.75,.75,-.003,.003), qz, P(turnY(3.8523,.0717,1.065)));
  put(s, S().extrude(rect(1.587,2.17),-.03,.03,'z',[rect(1.347,1.62)]), fe, P(turnY(3.385,-.251,1.79769,-.05)));
  const m = S(); m.extrude(wall([3.325,-.898],[4.93,-.012],.06),-1.075,.975,'y').extrude(wall([3.635,.500],[4.553,1.008],.06),-1.075,.975,'y'); for (const y of [-1.138,.978]) m.extrude([[3.300,-.955],[4.960,-.040],[4.570,1.050],[3.625,.525]],y,y+.060,'y'); put2(m, fe);
});
