// Muon chambers and iron filters
import { PI, sin, cos } from '../../../shared/js/util.js';
import { S, rect } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, build } from '../../../shared/js/systems.js';
import { MUON, FILTER, FLOOR, at } from '../dims.js';

/* Per station: height of row 0 and row distance for the layers at z = -142.5, -58.5, +142.5 and +58.5 mm */
const ROWS = [[[.374,.5002],[.377,.503],[.128,.5097],[.127,.507]],[[.404,.540],[.407,.5425],[.138,.5495],[.137,.5465]],[[.434,.580],[.436,.582],[.148,.589],[.147,.586]],[[.463,.6195],[.466,.622],[.158,.629],[.157,.626]]];
const COLS = [[[.15,.455],[.30,.91],[.60,1.81,3.03,4.25]],[[.165,.49],[.325,.98],[.65,1.96,3.27,4.58]],[[.176,.525],[.35,1.055],[.70,2.11,3.50,4.92]],[[.19,.565],[.375,1.125],[.745,2.24,3.74,5.24]]];
const WIDE = [[.39,.694,1.306],[.414,.742,1.402],[.438,.79,1.498],[.462,.838,1.594]], TALL = [.335,.355,.375,.395];

/** Chambers of one station as [region 0..2 by width, x, y, z] */
export function chambers(k) {
  const L = [], add = (reg, x, near, from, to) => { // rows counted from the middle: from <= n < to on both sides
    const f = near ? [1,3] : [0,2], z = near ? .0585 : .1425, r = f.flatMap((i, s) => Array.from({ length: 16 }, (_, n) => [ROWS[k][i][0]+ROWS[k][i][1]*(n-8), s ? z : -z])).sort((a, b) => a[0]-b[0]);
    r.forEach(([y, d], i) => { const n = i < 16 ? 15-i : i-16; if (n >= from && n < to) L.push([reg, x, y, d]); });
  };
  for (const q of [1,-1]) { const [a, b, c] = COLS[k], p = q > 0;
    add(2,q*c[0],p,4,16); add(2,q*c[1],!p,0,16); add(2,q*c[2],p,0,16); add(2,q*c[3],!p,0,16);
    add(1,q*b[0],!p,2,4); add(1,q*b[1],p,0,4); add(0,q*a[0],p,1,2); add(0,q*a[1],!p,0,2); }
  return L;
}

build('Muon chambers', () => {
  const s = system('muon','muo','Muon chambers',0xc7a24a,'z 15.1–19.1 m',[10,6.4,9, 0,0,17],
    'Four walls of gas chambers behind the calorimeters. Only muons get this far, because almost everything else has stopped in the iron. Many of the rare decays that LHCb looks for end in two muons.',
    [['Chambers','1,104 in 4 stations'],['Type','multiwire, four gas gaps each'],['Stations','M2 to M5'],['Chamber size','smaller towards the beam']]);
  const ch = makeMat(s, 0xc2b07c, .35, .45,'mwpc'), al = makeMat(s, 0x9aa1a4, .75, .4);
  MUON.forEach((z, k) => { const L = chambers(k);
    WIDE[k].forEach((w, r) => put(s, S().box(-w/2,w/2,-TALL[k]/2,TALL[k]/2,-.0335,.0335), ch, L.filter(c => c[0] === r).map(([, x, y, d]) => at(x,y,z+d))));
    const W = [4.9,5.3,5.3,6.15][k], H = [8.2,8.9,9.5,10][k]/2, hx = [.253,.275,.297,.32][k], hy = [.405,.445,.485,.524][k], p = S();
    for (const q of [1,-1]) for (const e of [1,-1]) { const P = [[.003,hy],[hx,hy],[hx,-hy],[.003,-hy],[.003,-H],[W,-H],[W,H],[.003,H]].map(([x, y]) => [q*x, y]); p.extrude(q > 0 ? P : P.reverse(),...[z+e*.005, z+e*.020].sort((a, b) => a-b)); }
    put(s, p, al); });
});

build('Muon filters', () => {
  const s = system('mfil','muo','Iron filters',0x6b7077,'z 15.5–19.9 m',[11,6.6,9.4, 0,-.4,17.4],
    'Walls of iron blocks between the muon stations. Together with the calorimeters they stop everything but muons. A muon needs at least about 6 GeV to pass all of them.',
    [['Walls','three of 11.4 × 10 m, each 80 cm thick'],['Last wall','7.2 × 4.1 m, behind M5'],['Blocks','up to 1.6 × 0.8 × 0.8 m']]);
  const fe = makeMat(s, 0x7a7f86, .3, .5,'blocks'), st = makeMat(s, 0x4e555c, .55, .5), w = S(), b = S();
  [.173,.185,.198].forEach((r, i) => { const z = FILTER[i], a = Math.asin(.002/r);
    for (const q of [1,-1]) { const P = [...Array.from({ length: 25 }, (_, n) => { const t = PI/2-a-(PI-2*a)*n/24; return [r*cos(t), r*sin(t)]; }),[.002,-5.175],[5.685,-5.175],[5.685,4.775],[.002,4.775]].map(([x, y]) => [q*x, y]); w.extrude(q > 0 ? P : P.reverse(),z-.4,z+.4); }
    b.box(-5.685,5.685,FLOOR,-5.178,z-.4,z+.4); });
  w.extrude(rect(7.2,4.06,0,-.2),FILTER[3]-.395,FILTER[3]+.395,'z',[rect(.4,.5)]);
  for (const x of [-3.2,-1.1,1.1,3.2]) b.box(x-.2,x+.2,FLOOR,-2.233,FILTER[3]-.35,FILTER[3]+.35);
  put(s, w, fe); put(s, b, st);
});
