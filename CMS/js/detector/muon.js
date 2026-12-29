// Muon chambers: drift tubes, cathode strip chambers, resistive plate chambers and GEM. Also the outer hadron calorimeter
import { TAU, D2R, sin, cos, tan } from '../../../shared/js/util.js';
import { S, place, both } from '../../../shared/js/solid.js';
import { makeMat } from '../../../shared/js/material.js';
import { system, put, AL, build } from '../../../shared/js/systems.js';
import { WHEELS, SEC, trap, traps } from '../dims.js';

const HL = 1.256, CHIM = [[3,3],[1,2]]; // half length of a chamber, [wheel, sector] shortened for the chimneys
/* Barrel chambers per wheel: [sector, radial, tangential, half width, station] */
const local = (k, x, y) => [x*cos(SEC[k])+y*sin(SEC[k]), -x*sin(SEC[k])+y*cos(SEC[k])];
const MB = SEC.flatMap((_, k) => [[k,4.31175,.3912,1.063,1],[k,5.12475,-.2143,1.284,2],[k,6.17875,.2208,1.536,3]]);
for (const [k, x, y, w] of [[0,7.202,-.94895,2.082],[1,6.7116,2.7792,2.082],[2,4.4228,5.7626,2.082],[3,1.6075,7.202,1.558],[3,-1.6075,7.202,1.558],[4,-4.4228,5.7626,2.082],[5,-6.7116,2.7792,2.082],[6,-7.202,-.94895,2.082],
  [7,-5.8046,-4.3501,2.063],[8,-3.5614,-6.2882,1.046],[9,1.3677,-7.202,1.305],[9,-1.3677,-7.202,1.305],[10,3.5614,-6.2882,1.046],[11,5.8046,-4.3501,2.063]]) MB.push([k, ...local(k,x,y), w, 4]);
const slots = WHEELS.flatMap((z, w) => MB.map(([k, r, y, h, st]) => { const short = CHIM.some(([a, b]) => a === w && b === k), s = Math.sign(z); return { k, r, y, h, st, z: short ? z+s*.196 : z, l: short ? 1.06 : HL }; }));

build('Drift tubes', () => {
  const s = system('dt','mu','Drift tube chambers (DT)',0xb8bfc4,'250 chambers',[13,8,13, 2.5,2.5,1],
    'Four stations of chambers sit between the iron layers of the barrel. Each chamber has two or three packs of four tube layers. A muon frees electrons in the gas, and their drift time gives its position.',
    [['Chambers','250 in 4 stations'],['Cell','42 × 13 mm'],['Layers','12 per chamber, 8 in station 4'],['Chamber length','2.5 m'],['Coverage','|η| < 1.2']]);
  const ph = makeMat(s, 0xc3c8cb, .75, .34,'dtP'), th = makeMat(s, 0xb2b8bc, .75, .36,'dtT'), hc = makeMat(s, 0xa9afb3, .7, .4,'honey'), mc = makeMat(s, 0x6f777d, .7, .4), pc = makeMat(s, 0x2f6b4f, .15, .5);
  const groups = new Map(); for (const c of slots) { const id = `${c.st} ${c.h} ${c.l}`; if (!groups.has(id)) groups.set(id, []); groups.get(id).push(c); }
  for (const L of groups.values()) { const { st, h, l } = L[0], far = st > 2, at = x => L.map(c => place(SEC[c.k], { r: c.r+x, y: c.y, z: c.z })), t = .0255;
    put(s, S().box(-t,t,-h+.01,h-.01,-l,l), ph, [...at(far ? .0995 : .1175), ...at(far ? -.1355 : -.1175)]);
    if (st < 4) put(s, S().box(-t,t,-h+.01,h-.01,-l+.02,l-.02), th, at(st === 3 ? -.082 : -.064));
    const w = st === 4 ? .0895 : .0625; put(s, S().box(-w,w,-h,h,-l+.02,l-.02), hc, at(st === 4 ? -.018 : st === 3 ? .00875 : .02675));
    put(s, S().box(-.04,.04,h+.002,h+.047,-l+.15,l-.15), mc, at(st === 4 ? -.018 : .026)); // readout crate along one side
    const e = S(); for (const q of [1,-1]) for (let y = -h+.12; y < h-.15; y += .22) e.box(-.018,.018,y,y+.17,q*(l+.002),q*(l+.016)); put(s, e, pc, at(far ? .0995 : .1175)); }
});

build('Outer hadron calorimeter', () => {
  const s = system('ho','cal','Hadron calorimeter, outer (HO)',0xcdbb7a,'r 3.8–4.1 m',[9.5,6,9, 1.6,1.6,0],
    'Scintillator tiles just outside the solenoid catch the last part of the most energetic showers. The coil itself acts as extra absorber. The central wheel has two layers with an iron plate between them.',
    [['Scintillator','10 mm thick'],['Layers','2 in the central wheel, 1 elsewhere'],['Trays','6 per sector'],['Coverage','|η| < 1.26']]);
  const sc = makeMat(s, 0xe2e6cf, 0, .4), al = makeMat(s, AL, .85, .32), W = [.137,.1715,.166,.1635,.1635,.134], t = S(), c = S(); let y = -.9355;
  for (const w of W) { t.box(-.005,.005,y+.003,y+2*w-.003,-1.25,1.25); c.box(-.0075,-.0055,y+.001,y+2*w-.001,-1.255,1.255).box(.0055,.0075,y+.001,y+2*w-.001,-1.255,1.255); y += 2*w; }
  const M = [...SEC.flatMap(a => [3.820,4.092].map(r => place(a, { r, y: .3458 }))), ...WHEELS.filter(z => z).flatMap(z => SEC.map(a => place(a, { r: 4.070, y: .3458, z })))];
  put(s, t, sc, M, { cast: false }); put(s, c, al, M);
});

/* End-cap chamber centred on its own middle: half height d, half widths a and b, half thickness t */
const fan = (d, a, b, t, o = S()) => trap(-d, d, a, b, -t, t, o);
build('Cathode strip chambers', () => {
  const s = system('csc','mu','Cathode strip chambers (CSC)',0xc9b46a,'540 chambers',[12,7,17.5, 0,0,8.2],
    'Trapezoid chambers with six gas layers each, mounted on both sides of the end-cap iron. Wires run one way and strips the other, so a single chamber measures a point precisely even in a strong, uneven field.',
    [['Chambers','540, 270 per side'],['Gas layers','6'],['Stations','4 per side'],['Largest chamber','3.4 × 1.5 m'],['Coverage','0.9 < |η| < 2.4']]);
  const ch = makeMat(s, 0xc4c8c6, .6, .36,'csc'), fr = makeMat(s, 0x9fa6aa, .85, .32), pc = makeMat(s, 0x2f6b4f, .15, .5), cu = makeMat(s, 0xb87348, .85, .35);
  /* [radius, half height, inner and outer half width, chambers per ring, z of the two overlapping layers] */
  const R = [[1.815,.810,.1507,.3045,36,5.8615,6.1545,.0735],[3.697,.947,.3761,.5386,36,6.8386,7.1126],[5.9515,.8965,.4321,.5892,36,6.9366,6.9366],
    [2.427,1.023,.3741,.7655,18,8.1466,8.3946],[5.265,1.690,.4552,.7634,36,8.1466,8.3946],[2.527,.923,.4146,.7655,18,9.2454,9.4934],[5.265,1.690,.4552,.7634,36,9.2454,9.4934],[2.6265,.8335,.4499,.7655,18,10.145,10.393],[5.265,1.690,.4552,.7634,36,10.145,10.393]];
  for (const [r, d, a, b, n, z0, z1, t = .0889] of R) { const M = both(q => Array.from({ length: n }, (_, i) => place(TAU*(i+.5)/n, { side: q, r, z: i%2 ? z1 : z0 }))), at = x => a+(b-a)*(x+d)/2/d;
    put(s, fan(d-.032,at(-d+.03)-.032,at(d-.03)-.032,t), ch, M);
    const f = S(), k = t+.006; trap(-d,-d+.029,a,at(-d+.029),-k,k,f); trap(d-.029,d,at(d-.029),b,-k,k,f); // frame
    for (const q of [1,-1]) f.extrude([[-d+.0295,q*(at(-d+.03)-.029)],[d-.0295,q*(at(d-.03)-.029)],[d-.0295,q*at(d-.03)],[-d+.0295,q*at(-d+.03)]],-k,k);
    put(s, f, fr, M);
    const e = S(), c = S(), m = Math.max(2, Math.round(d*2/.62)); // front-end boards along the sides, trigger board and cooling pipes on the face
    for (let i = 0; i < m; i++) { const x = -d+.1+i*(2*d-.2)/m, l = (2*d-.2)/m*.72; for (const q of [1,-1]) { const y = q*(at(x)-.115); e.box(x,x+l,Math.min(y,y+q*.075),Math.max(y,y+q*.075),t+.001,t+.022); } }
    e.box(d*.35,d*.35+.24,-at(0)*.45,at(0)*.45,t+.001,t+.024); for (const q of [1,-1]) c.rod([-d+.06,q*at(-d)*.55,t+.012],[d-.06,q*at(d)*.55,t+.012],.006,6);
    put(s, e, pc, M); put(s, c, cu, M); }
  put(s, S().ring(.940,2.62,6.0,6.03,72), fr, both(q => [place(0, { side: q })]));
});

build('Resistive plate chambers', () => {
  const s = system('rpc','mu','Resistive plate chambers (RPC)',0x5f7f9a,'1,056 chambers',[12,7,15.5, 2,1.5,4],
    'Thin gas gaps between plastic plates, attached to the drift tubes and to the end-cap discs. They are less precise than the other chambers but respond within nanoseconds, which tells the trigger which bunch crossing a muon came from.',
    [['Chambers','480 barrel, 576 end cap'],['Gas gap','2 × 2 mm'],['Time resolution','about 2 ns'],['Coverage','|η| < 1.9']]);
  const b = makeMat(s, 0x9eabb4, .6, .38,'rpc'), e = makeMat(s, 0x8fa2b0, .55, .38,'rpcE'), al = makeMat(s, 0x9fa6aa, .85, .32);
  const groups = new Map(), add = (h, l, m) => { const id = h+' '+l; if (!groups.has(id)) groups.set(id, { h, l, M: [] }); groups.get(id).M.push(m); };
  for (const c of slots) for (const x of c.st < 3 ? [-.175,.175] : [.1565]) add(c.h, c.l, place(SEC[c.k], { r: c.r+x, y: c.y, z: c.z }));
  for (const { h, l, M } of groups.values()) { put(s, S().box(-.013,.013,-h+.036,h-.036,-l,l), b, M); }
  const T5 = tan(5*D2R);
  for (const [r0, r1, z0, z1] of [[2.745,4.644,6.969,7.2515],[5.05,6.87,7.121,7.121],[3.302,5.030,7.892,7.928],[5.060,6.990,7.892,7.928],[3.290,5.030,9.7205,9.7575],[5.060,6.990,9.7205,9.7575],[3.290,5.030,10.599,10.636],[5.060,6.990,10.599,10.636]]) {
    const r = (r0+r1)/2, d = (r1-r0)/2, M = both(q => Array.from({ length: 36 }, (_, i) => place(TAU*(i+.5)/36, { side: q, r, z: i%2 ? z1 : z0 }))), g = z0 === z1 ? -.012 : .02;
    put(s, fan(d-.022,r0*T5+g-.02,r1*T5+g-.02,.012), e, M); put(s, traps([-d,-d+.019,r0*T5+g,r0*T5+g,-.0135,.0135],[d-.019,d,r1*T5+g,r1*T5+g,-.0135,.0135]), al, M); }
});

build('GEM detector', () => {
  const s = system('gem','mu','GEM detector (GE1/1)',0xc77f3a,'z ±5.69 m',[4.6,2.9,8.6, 0,0,5.5],
    'Gas electron multiplier chambers added before Run 3. Three foils with millions of tiny holes amplify the signal. Together with the strip chambers behind them, they measure how much a muon bends where tracks are densest.',
    [['Super-chambers','36 per side, two detectors each'],['z position','±5.69 m'],['Radius','1.27–2.55 m'],['Coverage','1.55 < |η| < 2.18'],['Installed','2019–2020']]);
  const g = makeMat(s, 0xc98d4c, .6, .35,'gem'), pc = makeMat(s, 0x2f6b4f, .15, .5), al = makeMat(s, AL, .85, .32);
  [[1.9065,.6415,.141,.255,.5],[1.8325,.5675,.141,.242,1.5]].forEach(([r, d, a, b, o]) => { const M = both(q => Array.from({ length: 18 }, (_, i) => place(TAU*(2*i+o)/36, { side: q, r, z: 5.686+(o > 1 ? .017 : -.017) })));
    put(s, traps([-d,d,a,b,-.0145,-.0085],[-d,d,a,b,.0025,.0085]), g, M);
    const e = S(), f = S(); trap(-d+.03,d-.03,a-.015,b-.015,-.0080,-.0055,e); trap(-d+.03,d-.03,a-.015,b-.015,.0090,.0115,e); f.box(-d,-d+.02,-a,a,-.0083,.0022).box(d-.02,d,-b,b,-.0083,.0022).box(-d+.1,d-.1,-.05,.05,.0118,.0155);
    put(s, e, pc, M); put(s, f, al, M); });
});
