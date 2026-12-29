// Muon arm: front absorber, beam shield, tracking chambers, iron wall and muon identifier
import * as THREE from 'three';
import { PI, sin, cos } from '../../../shared/js/util.js';
import { S, rect, circle } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { muon, oct, FLOOR } from '../dims.js';

const move = (x, y, z, a = 0) => new THREE.Matrix4().makeRotationZ(a).setPosition(x, y, z);
/* Value on a polyline [[distance, value], ...] */
const line = P => d => { let i = 1; while (i < P.length-1 && d > P[i][0]) i++; const [a, u] = P[i-1], [b, v] = P[i]; return u+(v-u)*(d-a)/(b-a); };

build('Front absorber', () => {
  const s = system('abs','mu','Front absorber',0x7d858a,'z −0.9 to −5.0 m',[5.4,3.4,-1.4, 0,0,-3.1],
    'A cone of graphite, concrete and steel, 4 m long, that stops almost every particle except muons. Lead, tungsten and plastic around it keep stray particles out of the central detectors.',
    [['Length','4.1 m'],['Opening','2° to 10° around the beam'],['Core','graphite, concrete, steel'],['Weight','about 35 t']]);
  const gr = makeMat(s, 0x3d4043, .15, .6,'graph'), cc = makeMat(s, 0x9a958a, 0, .85,'conc'), fe = makeMat(s, 0x858d92, .75, .4), w = makeMat(s, 0x5d6166, .7, .4,'lead'), pb = makeMat(s, 0x777d86, .5, .55,'lead'), ch = makeMat(s, 0xd8d2bc, 0, .6), sk = makeMat(s, 0x9aa1a4, .7, .4), st = makeMat(s, 0x667079, .65, .45);
  const lo = d => .045+.0289*(d-.92), hi = d => .162+.17645*(d-.92), band = (a, b) => [[lo(a),a],[hi(a),a],[hi(b),b],[lo(b),b]];
  put(s, muon(band(.92,3.168)), gr); put(s, muon(band(3.171,4.428)), cc); put(s, muon(band(4.431,4.678)).revolve(band(4.681,4.986).map(([r, d]) => [r,-d]),72), fe);
  put(s, muon([[.1655,.90],[.440,.90],[.440,1.018],[hi(1.018)+.003,1.018],[.1655,.921]]), w);
  put(s, muon([[.0465,1.2],[lo(1.2)-.002,1.2],[lo(4.986)-.002,4.986],[.0660,4.986]]), w);
  put(s, muon([[hi(1.05)+.003,1.05],[.428,1.05],[.576,2.72],[.622,2.998],[hi(2.998)+.003,2.998]]), pb);
  put(s, muon([[hi(3.001)+.003,3.001],[.6235,3.001],[.965,4.94],[.965,4.986],[hi(4.986)+.003,4.986]]), ch);
  put(s, muon([[.433,1.021],[.448,1.021],[.596,2.739],[.990,4.969],[1.060,4.969],[1.060,4.987],[.968,4.987],[.968,4.955],[.581,2.739]]), sk);
  put(s, S().extrude(rect(2.2,2.2),-5.05,-4.990,'z',[circle(.2625,48)]), st);
  /* Octagonal support inside the opening of the magnet door */
  const f = S(); f.extrude(oct(1.80),-4.835,-4.785,'z',[circle(1.005,64)]).extrude(oct(1.80),-7.14,-7.09,'z',[oct(1.36)]).extrude(oct(1.80),-6.02,-5.97,'z',[oct(1.50)]);
  for (let i = 0; i < 8; i++) for (const [a, b] of [[-7.087,-6.023],[-5.967,-4.838]]) f.add(S().box(1.60,1.788,-.022,.022,a,b).box(1.60,1.625,-.10,-.024,a,b).box(1.60,1.625,.024,.10,a,b), move(0,0,0,i*PI/4));
  put(s, f, st);
});

build('Beam shield', () => {
  const s = system('sab','mu','Beam shield',0x6b7780,'z −5.1 to −18.8 m',[5,2.6,-11, 0,0,-13],
    'Tungsten and lead around the beam pipe along the whole muon arm. Without it, particles that hit the pipe wall would flood the tracking chambers.',
    [['Length','13.8 m'],['Materials','tungsten, lead, steel'],['Outer radius','0.18 to 0.48 m'],['End block','2.4 × 2.4 m of iron']]);
  const w = makeMat(s, 0x5d6166, .7, .4,'lead'), pb = makeMat(s, 0x777d86, .5, .55,'lead'), sk = makeMat(s, 0x9aa1a4, .75, .36), fe = makeMat(s, 0x6f7376, .35, .55,'iron');
  const inn = line([[4.99,.0665],[5.99,.0885],[12.5,.1835],[18.0,.2585]]), W = S(), P = S(), K = S();
  /* Between two distances: a tungsten sleeve, lead around it and a steel skin that follows the outer profile */
  const part = (a, b, O, share) => { const o = line(O), D = [a, ...[5.99,...O.map(q => q[0])].filter(d => d > a+.02 && d < b-.02).sort((p, q) => p-q), b], m = d => inn(d)+(o(d)-inn(d))*share, add = (s, f, g) => s.revolve([...D.map(d => [g(d), -d]), ...D.slice().reverse().map(d => [f(d), -d])], 64);
    add(W, inn, d => m(d)-.0015); if (share < .95) add(P, d => m(d)+.0015, d => o(d)-.0095); add(K, d => o(d)-(share < .95 ? .0080 : .0035)+.0005, o); };
  part(5.053,5.697,[[5.053,.172],[5.50,.178],[5.697,.195]],.955); part(5.700,5.995,[[5.70,.205],[5.995,.205]],.9);
  part(5.998,12.520,[[5.998,.202],[7.08,.225],[7.11,.248],[10.10,.285],[10.90,.3565],[12.0,.3565],[12.52,.405]],.45); part(12.523,12.915,[[12.523,.35],[12.915,.35]],.6);
  part(12.918,18.0,[[12.918,.369],[14.53,.369],[14.56,.476],[18.0,.476]],.35);
  K.revolve([[.258,-18.0055],[.2705,-18.0055],[.2705,-18.8055],[.124,-18.8055]],64);
  put(s, W, w); put(s, P, pb); put(s, K, sk);
  put(s, S().extrude(rect(2.4,2.4),-18.8075,-18.0075,'z',[circle(.273,48)]).box(-1.2,1.2,FLOOR,-1.203,-18.80,-18.01), fe);
});

/* Corner points of a box whose side towards the beam pipe is cut out in a circle of radius R around the axis */
const cutBox = (x0, x1, y0, y1, R) => { const P = [[x1,y0],[x1,y1]], n = 10; for (let i = n; i >= 0; i--) { const y = y0+(y1-y0)*i/n; P.push([Math.max(x0, Math.abs(y) < R ? Math.sqrt(R*R-y*y) : 0), y]); } return P; };

build('Muon tracking chambers', () => {
  const s = system('mch','mu','Muon tracking chambers (MCH)',0xd0a860,'z −5.3 to −14.5 m',[11,6,-17.5, 0,0,-11],
    'Ten chambers in five stations record where each muon passes: two stations before the dipole, one inside and two behind it. The wire chambers get larger with distance, from 2 m to more than 5 m across.',
    [['Chambers','10 in 5 stations'],['Area','about 100 m²'],['Channels','about 1.1 million'],['Resolution','better than 0.1 mm'],['Stations 3–5','140 slats, up to 2.4 m long']]);
  const pad = makeMat(s, 0xc49a50, .5, .4,'quad'), fr = makeMat(s, 0xa9b0b3, .75, .38), pcb = makeMat(s, 0x35704f, .15, .5,'slat'), core = makeMat(s, 0xd9cfae, .1, .55,'comb'), cf = makeMat(s, 0x3a3d41, .25, .5,'weave'), st = makeMat(s, 0x667079, .65, .45);
  /* Stations 1 and 2: four quadrants that overlap along the axes */
  const quarter = (r0, r1, m) => { const arc = (r, n) => Array.from({ length: n+1 }, (_, i) => { const a = Math.asin(m/r), t = a+(PI/2-2*a)*i/n; return [r*cos(t), r*sin(t)]; }); return [...arc(r1, 28), ...arc(r0, 12).reverse()]; };
  for (const [r0, r1, zs] of [[.186,1.057,[-5.2616,-5.4524]],[.234,1.216,[-6.764,-6.954]]]) {
    const M = zs.flatMap(z => [0,1,2,3].map(q => move(0,0,z+(q%2 ? .0375 : -.0375),q*PI/2)));
    put(s, S().extrude(quarter(r0,r1,.004),-.030,.030,'z',[quarter(r0+.018,r1-.060,.034)]), fr, M); put(s, S().extrude(quarter(r0+.020,r1-.062,.036),-.022,.022), pad, M); }
  /* Stations 3 to 5: horizontal slats [height, centre x, number of 40 cm boards] on both sides of carbon panels. Half chambers left and right */
  const S3 = [[0,.8125,4],[.378,.8125,4],[.755,.8125,4],[1.128,.6125,3],[1.465,.4125,2]], X4 = [[1.40,5],[1.2125,6],[1.0125,5],[1.0125,5],[.8125,4],[.6125,3],[.4125,2]], X5 = [[1.40,5],[1.2125,6],[1.2125,6],[1.2125,6],[1.0125,5],[.8125,4],[.6125,3]], mix = (Y, X) => Y.map((y, i) => [y, ...X[i]]);
  const S7 = mix([0,.382,.726,1.092,1.385,1.755,2.045], X4), S8 = mix([0,.382,.7605,1.136,1.43,1.80,2.086], X4), S9 = mix([0,.382,.761,1.137,1.51,1.8805,2.248], X5);
  for (const [zi, zo, T, H, R] of [[-9.5975,-9.7525,S3,1.805,.306],[-9.9075,-10.0625,S3,1.805,.306],[-12.6875,-12.8425,S7,2.65,.386],[-12.9975,-13.1525,S8,2.65,.386],[-13.9885,-14.1435,S9,2.85,.386],[-14.2985,-14.4535,S9,2.85,.386]]) {
    const M = [move(0,0,zi), move(0,0,zo,PI)], g = S(), c = S();
    T.forEach(([y, x, n], i) => { for (const q of i ? [1,-1] : [1]) { const z = i%2 ? .0425 : -.0425, a = x-n*.2, b = x+n*.2, Y = q*y; c.extrude(cutBox(a,b,Y-.1995,Y+.1995,R),z-.014,z+.014); for (const k of [-1,1]) g.extrude(cutBox(a,b,...(k > 0 ? [Y+.2015,Y+.29] : [Y-.29,Y-.2015]),R),z-.006,z+.006); } });
    const right = y => { const near = T.flatMap(([v, x, n]) => [[Math.abs(Math.abs(y)-v), x+n*.2+.02]]), in_ = near.filter(q => q[0] <= .21); return in_.length ? Math.max(...in_.map(q => q[1])) : near.sort((a, b) => a[0]-b[0])[0][1]; };
    const P = [], n = 120, y = i => -H+2*H*i/n; for (let i = 0; i <= n; i++) P.push([right(y(i)), y(i)]); for (let i = n; i >= 0; i--) { const v = y(i); P.push([Math.max(.006, Math.abs(v) < R ? Math.sqrt(R*R-v*v) : 0), v]); }
    put(s, c, core, M); put(s, g, pcb, M); put(s, S().extrude(P,-.0085,.0085), cf, M);
    /* Beams the half chambers hang from. Inside the dipole they are short rails */
    if (H > 2) { const f = S(); f.box(.01,3.17,H+.003,H+.12,-.05,.05).box(.01,3.17,-H-.12,-H-.003,-.05,.05); put(s, f, st, M); } }
  const f = S(); for (const x of [-1,1]) for (const [z0, z1] of [[-13.25,-12.59],[-14.55,-13.89]]) { const X = [3.175*x, 3.30*x].sort((a, b) => a-b); for (const z of [z0+.05, z1-.05]) f.box(...X,-4.26,3.05,z-.05,z+.05); f.box(...X,3.053,3.17,z0,z1); }
  for (const x of [-1,1]) f.box(...[2.9*x, 3.35*x].sort((a, b) => a-b),-4.42,-4.263,-14.60,-12.55); put(s, f, st);
});

build('Muon filter', () => {
  const s = system('filter','mu','Muon filter',0x6f7376,'z −14.7 to −15.9 m',[8,4,-19, 0,0,-15.3],
    'A solid iron wall. Whatever still accompanies the muons after the front absorber stops here.',
    [['Size','5.5 × 6.2 × 1.2 m'],['Weight','about 300 t'],['Hole for the beam','1.0 m across']]);
  put(s, S().extrude(rect(5.5,6.2),-15.859,-14.659,'z',[circle(.50,64)]), makeMat(s, 0x74797c, .3, .55,'iron'));
});

build('Muon identifier', () => {
  const s = system('mid','mu','Muon identifier (MID)',0xb5764a,'z −16.0 to −17.2 m',[8.5,4.5,-23, 0,0,-16.6],
    'Four planes of flat gas chambers behind the iron wall. Only muons get this far, so a hit in at least three planes marks a track as a muon.',
    [['Chambers','72 resistive plate chambers'],['Planes','4 in 2 stations'],['Area','about 140 m²'],['Channels','20,992'],['Chamber','up to 2.7 m long']]);
  const rp = makeMat(s, 0xc08a5c, .25, .45,'rpc'), al = makeMat(s, AL, .8, .38), el = makeMat(s, 0x35704f, .15, .5), st = makeMat(s, 0x667079, .65, .45);
  for (const [z, k] of [[-16.035,1],[-16.205,1.0106],[-17.035,1.06236],[-17.205,1.07296]]) { const M = [move(0,0,z), move(0,0,z,PI)], g = S(), a = S(), e = S();
    for (let i = -4; i <= 4; i++) { const y = i*.68*k, h = .3385*k, d = i%2 ? .036 : -.036, x0 = (i ? .02 : .53)*k, x1 = 2.57*k, R = .505; g.extrude(cutBox(x0,x1,y-h,y+h,R),d-.017,d+.017); a.extrude(cutBox(x0,x1,y-h,y+h,R),d-.0215,d-.0190).extrude(cutBox(x0,x1,y-h,y+h,R),d+.0190,d+.0215); e.box(x1+.004,x1+.06,y-h*.9,y+h*.9,d-.02,d+.02); }
    put(s, g, rp, M); put(s, a, al, M); put(s, e, el, M); }
  const f = S(); for (const z of [-16.12,-17.12]) { for (const x of [.6145,1.2245,1.9295,2.3695]) for (const q of [-1,1]) f.box(q*x-.015,q*x+.015,-3.40,3.40,z-.015,z+.015); f.box(-3.15,3.15,3.403,3.55,z-.08,z+.08).box(-3.15,3.15,-3.55,-3.403,z-.08,z+.08);
    for (const q of [-1,1]) f.box(Math.min(q*2.99,q*3.15),Math.max(q*2.99,q*3.15),-3.40,3.40,z-.08,z+.08).box(Math.min(q*2.85,q*3.15),Math.max(q*2.85,q*3.15),FLOOR,-3.553,z-.08,z+.08); }
  put(s, f, st);
});
