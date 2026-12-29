// Shapes of the magnets and other equipment of the transfer lines. Lengths and places come from table.js. The cross-sections are estimates, except for the SPS magnets that are used again here.
// In every shape z runs along the beam, y = 0 is the beam and x points to the left of the beam
import { PI, D2R, cos, sin, min, max } from '../../shared/js/util.js';
import { S } from '../../shared/js/solid.js';
import { paint, Kit } from '../surface.js';
import { P, band, bolts, moved, turned } from '../tunnel.js';
import { Q, chamfer, ends } from '../straights.js';
import { K, post } from '../chain.js';

const FOOT = -1.3;                                 // stands reach into the floor, which lies a little higher near the LHC
const span = (a, b) => [min(a, b), max(a, b)];
const stands = (k, x, y, zs) => { for (const z of zs) { k.add(S().box(-x-.08, x+.08, y-.09, y, z-.07, z+.07), P.iron); for (const u of [-x, x]) { post(k, u, z, FOOT, y-.2, P.grey, .055); k.add(S().rod([u, y-.22, z], [u, y-.09, z], .032, 12), P.steel); } } return k; };
/* Bending magnet of width w and height h, turned around the beam by tilt. The coils stick out at both ends */
function bend(L, w, h, { tilt = 0, color = K.red } = {}) {
  const l = L-.24, m = turned(tilt), body = new Kit().add(S().add(S().extrude(chamfer(w/2, h/2, .022), -l/2, l/2), m), color), fine = new Kit(), low = -(Math.abs(w/2*sin(tilt))+Math.abs(h/2*cos(tilt)));
  fine.add(S().add(ends(l, (o, e, z) => { for (const y of [-1, 1]) o.box(-w*.36, w*.36, ...span(y*.035, y*h*.3), ...span(z(0), z(.1))); for (const x of [-1, 1]) o.box(...span(x*w*.2, x*w*.36), -h*.3, h*.3, ...span(z(0), z(.085))); }), m), K.resin);
  fine.add(S().add(ends(l, (o, e, z) => { o.rod([-w*.42, -h*.3, z(.05)], [-w*.42, h*.36, z(.05)], .014, 8).rod([-w*.42, h*.36, z(.05)], [-w*.3, h*.36, z(.05)], .012, 8).rod([-w*.42, -h*.3, z(.05)], [-w*.3, -h*.26, z(.05)], .012, 8); }), m), Q.copper);
  for (const z of L > 4 ? [-L*.3, L*.3] : [-L*.24, L*.24]) fine.add(S().add(S().box(-.05, .05, h/2, h/2+.03, z-.08, z+.08), m), color);
  fine.add(S().add(S().box(-w/2-.012, -w/2, -.03, .08, l*.3, l*.3+.32), m), P.sign);
  return { body, fine: stands(fine, .16, low, L > 4 ? [-L*.32, L*.32] : L > 1.2 ? [-L*.25, L*.25] : [0]) };
}
/* Quadrupole: a square block with four round coils */
function quad(L, a) {
  const l = L-.14, body = new Kit().add(S().extrude(chamfer(a, a, a*.22), -l/2, l/2), K.blue), fine = new Kit();
  fine.add(ends(l, (o, e, z) => { for (let i = 0; i < 4; i++) { const t = (45+90*i)*D2R; o.add(S().ring(a*.16, a*.4, ...span(z(.003), z(.06)), 20), moved(a*.46*cos(t), a*.46*sin(t), 0)); } }), K.resin);
  fine.add(ends(l, (o, e, z) => { const r = a*.88, p = [[-r, -r*.5], [-r, r*.5], [-r*.5, r], [r*.5, r], [r, r*.5]]; p.forEach((q, i) => { if (i) o.rod([...p[i-1], z(.045)], [...q, z(.045)], .01, 8); }); }), Q.copper).add(S().box(-a-.012, -a, -.03, .07, -.15, .15), P.sign);
  return { body, fine: stands(fine, a*.6, -a, L > 1 ? [-L*.28, L*.28] : [0]) };
}
const corrector = (L, tilt) => { const m = turned(tilt), l = L-.1; return { body: new Kit().add(S().add(S().extrude(chamfer(.19, .14, .02), -l/2, l/2), m), Q.ochre), fine: stands(new Kit().add(S().add(ends(l, (o, e, z) => o.box(-.12, .12, .04, .1, ...span(z(0), z(.05))).box(-.12, .12, -.1, -.04, ...span(z(0), z(.05)))), m), Q.coil), .1, tilt ? -.19 : -.14, [0]) }; };
/* Block of metal in a steel vessel that can be moved into the beam */
const stopper = (L, r) => { const body = new Kit().add(S().ring(.05, r, -L/2, L/2, 36), Q.dump), fine = new Kit(); for (const z of [-L/2+.03, 0, L/2-.03]) fine.add(band(r-.02, r+.035, z, .05), P.steel); fine.add(bolts(r+.01, 20, L/2, .05, .009), P.iron).add(S().rod([-r-.25, -r*.4, 0], [-r-.25, .3, 0], .07, 16).box(-r-.26, -r+.02, -.05, .05, -.05, .05), P.iron); return { body, fine: stands(fine, r*.6, -r+.03, [-L*.3, L*.3]) }; };
/* Collimator: a tank with two jaws and the motors that move them. tilt: jaws above and below the beam */
const collimator = (L, tilt) => { const l = max(.4, L-.3), m = turned(tilt), body = new Kit().add(S().add(S().extrude(chamfer(.2, .15, .03), -l/2, l/2), m), K.tank), fine = new Kit().add(ends(l, (o, e, z) => o.ring(.036, .1, ...span(z(0), z(.03)), 24).ring(.036, .06, ...span(z(.03), z(.15)), 24)), P.bright);
  for (const z of l > 1 ? [-l*.36, l*.36] : [0]) for (const e of [-1, 1]) fine.add(S().add(S().rod([e*.2, 0, z], [e*.36, 0, z], .035, 14).box(...span(e*.36, e*.5), -.045, .045, z-.045, z+.045), m), P.black); return { body, fine: stands(fine, .12, tilt ? -.52 : -.15, l > 1 ? [-l*.2, l*.2] : [0]) }; };
const monitor = L => ({ body: new Kit().add(S().ring(.034, .075, -L/2, L/2, 24), P.steel), fine: stands(new Kit().add(ends(L, (o, e, z) => o.ring(.034, .095, ...span(z(-.02), z(.005)), 24)), P.bright).add(S().rod([0, .07, 0], [0, .13, 0], .018, 10).rod([-.07, 0, 0], [-.13, 0, 0], .018, 10), Q.copper), .05, -.075, [0]) });
const valve = L => ({ body: new Kit().add(S().ring(.034, .1, -L/2, L/2, 24), P.steel).add(S().box(-.09, .09, .06, .42, -.035, .035), P.bright), fine: new Kit().add(S().rod([0, .42, 0], [0, .6, 0], .05, 16), P.black) });

const H = PI/2, SPSB = { w: .8, h: .448 };          // main magnets of the SPS, type B
/** Kind of each name: [what it is, shape]. L: length, h and v: turn to the left and up in mrad */
const KINDS = {
  MBB: ['bend', L => bend(L, SPSB.w, SPSB.h)], MBIDH: ['bend', L => bend(L, SPSB.w, SPSB.h)], MBE: ['bend', L => bend(L, SPSB.w, SPSB.h, { tilt: H })],
  MBI: ['bend', L => bend(L, .46, .36)], MBIT: ['bend', L => bend(L, .46, .36, { tilt: .33 })], MBIAV: ['bend', L => bend(L, .5, .4, { tilt: H })], MBIAH: ['bend', L => bend(L, .5, .4)], MBHA: ['bend', L => bend(L, .5, .4)], MBIBV: ['bend', L => bend(L, .5, .4, { tilt: H })], BH: ['bend', L => bend(L, L > 3 ? .9 : .7, L > 3 ? .56 : .46)], BV: ['bend', L => bend(L, .7, .46, { tilt: H })],
  QTLD: ['quad', L => quad(L, .32)], QTLF: ['quad', L => quad(L, .32)], QTRD: ['quad', L => quad(L, .32)], MQID: ['quad', L => quad(L, .22)], MQIF: ['quad', L => quad(L, .22)], Q: ['quad', L => quad(L, L > 1 ? .3 : .25)],
  MCIAV: ['steer', L => corrector(L, H)], MCIAH: ['steer', L => corrector(L, 0)], MCIBH: ['steer', L => corrector(L, 0)], MDLV: ['steer', L => corrector(L, H)], MDLH: ['steer', L => corrector(L, 0)], MDSV: ['steer', L => corrector(L, H)], COR: ['steer', L => corrector(L, 0)],
  TED: ['stop', L => stopper(L, .42)], TBSE: ['stop', L => stopper(L, .3)], TCDIV: ['guard', L => collimator(L, H)], TCDIH: ['guard', L => collimator(L, 0)], TCDIM: ['guard', L => stopper(L, .2)],
  BPMI: ['watch', monitor], BPK: ['watch', monitor], BPCK: ['watch', monitor], VVSA: ['valve', valve],
};
export const kindOf = name => KINDS[name]?.[0] ?? null;
export const shapeOf = (name, L) => KINDS[name][1](L);
