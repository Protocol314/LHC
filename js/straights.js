// The equipment of the straight sections: cavities, collimators, the magnets that bring the beams in and out, and the tunnels to the dump blocks.
// layout.js knows where everything stands. Here is one shape for each kind. In every shape z runs along the beam and x = 0, y = 0 is its own beam pipe or the middle between the two pipes
import * as THREE from 'three';
import { PI, D2R, sin, cos, abs, min, hypot } from '../shared/js/util.js';
import { S, circle } from '../shared/js/solid.js';
import { C, POINT, DUMP, at, dumpAt } from './ring.js';
import { COLD, GEAR, girthAt, middle } from './layout.js';
import { DETAIL } from './transfers/junctions.js';
import { FLOOR, BORE, VESSEL, LAMP, STEP, paint, Kit, putAt, instanced } from './surface.js';
import { tunnel, P, along, turned, moved, band, bolts, folds, jack, saddle, jointKit } from './tunnel.js';

export const Q = {
  teal: paint(0x3d6b5c, .05, .5), ochre: paint(0xb58a34, .05, .5), coil: paint(0x8a4a2c, .1, .55), copper: paint(0xb8734a, .9, .35), graphite: paint(0x2e3033, .2, .55), sheets: paint(0x474a4e, .15, .7), dump: paint(0x3b6a4b, .05, .6),
  concrete: paint(0xa5a197, 0, .92), slab: paint(0x8d8c86, 0, .75), ceramic: paint(0xe4dfd2, 0, .4), foil: paint(0xcfd2d4, .8, .38), plate: paint(0xb9bdbf, .75, .5), tube: paint(0xc9953a, .1, .45), lineBlue: paint(0x2c6b96, .05, .45),
};
const kits = {}, kit = name => kits[name] ??= new Kit();
/* Box with cut corners (c), and a stand of two posts with a cross-beam at height y */
export const chamfer = (w, h, c, dx = 0, dy = 0) => [[-w+c, -h], [w-c, -h], [w, -h+c], [w, h-c], [w-c, h], [-w+c, h], [-w, h-c], [-w, -h+c]].map(([x, y]) => [x+dx, y+dy]);
export const flange = (r, z, x = 0, y = 0, w = .024) => S().add(S().ring(r*.6, r, z-w/2, z+w/2, 24), moved(x, y, 0));
export const ends = (L, f) => { const o = S(); for (const e of [-1, 1]) f(o, e, z => e*(L/2+z)); return o; };
const span = (a, b) => [min(a, b), Math.max(a, b)];
/* Ion pump: a grey box under the pipe with a neck */
const ionPump = (k, x, y, z) => k.add(S().rod([x, -.03, z], [x, y+.16, z], .05, 16).rod([x, y+.15, z], [x, y+.175, z], .078, 18), P.steel).add(S().box(x-.15, x+.15, y-.16, y+.15, z-.13, z+.13), P.steel).add(S().box(x-.19, x-.15, y-.13, y+.12, z-.1, z+.1).box(x+.15, x+.19, y-.13, y+.12, z-.1, z+.1), P.black);

/* ---------- vessels of the superconducting magnets ---------- */
{ // rounded end with the two beam pipes, for z > 0
  const k = kit('head'); k.add(S().revolve([[.1, .05], [VESSEL-.002, .02], [VESSEL-.002, .05], [VESSEL-.03, .13], [.36, .2], [.25, .25], [.1, .27]], 40), P.steel).add(band(.44, .505, .012, .035), P.steel);
  for (const x of [-.097, .097]) k.add(flange(.075, .3, x), P.bright).add(S().add(S().ring(.03, .055, .2, .32, 18), moved(x, 0, 0)), P.steel);
  k.add(S().disc(.1, .1, .26, 24), P.steel);
}
kit('foot').add(saddle(0), P.grey).add(jack(-.28, 0), P.iron).add(jack(.28, 0), P.iron);
{ // feed box: brings the current and the helium from warm to cold
  const k = kit('feed'); k.add(S().extrude(chamfer(.46, .5, .1, 0, .06), -1.2, 1.2), P.steel).add(S().extrude(chamfer(.485, .525, .1, 0, .06), -1.2, -1.16).extrude(chamfer(.485, .525, .1, 0, .06), 1.16, 1.2).extrude(chamfer(.48, .52, .1, 0, .06), -.02, .02), P.zinc);
  for (let i = 0; i < 4; i++) for (const x of [-.26, .1]) { const z = -.9+i*.6; k.add(S().rod([x, .5, z], [x, 1, z], .085, 20).rod([x, .8, z], [x, .82, z], .12, 20), P.steel).add(S().rod([x, 1, z], [x, 1.1, z], .06, 16), Q.ceramic).add(S().box(x-.03, x+.03, 1.1, 1.2, z-.05, z+.05), Q.copper).add(S().rod([x, 1.17, z], [x-.12, 1.24, z+.1], .022, 8).rod([x-.12, 1.24, z+.1], [x-.12, 1.24, z+.6], .022, 8), P.black); }
  k.add(S().box(-.4, .4, FLOOR, -.86, -1, 1).box(-.36, -.28, -.88, -.42, -1, -.9).box(.28, .36, -.88, -.42, -1, -.9).box(-.36, -.28, -.88, -.42, .9, 1).box(.28, .36, -.88, -.42, .9, 1), P.iron);
  for (const z of [-.55, .55]) k.add(S().rod([-.5, .02, z], [-.455, .02, z], .2, 28), P.zinc).add(S().rod([-.515, .02, z], [-.49, .02, z], .17, 28), P.steel);
}

/* ---------- warm magnets ---------- */
/* Bending magnet: a steel yoke of half size w × h with coils that stick out at both ends */
function bend(name, w, h, L, color) {
  const k = kit(name), cx = w*.45; k.add(S().extrude(chamfer(w, h, .07), -L/2, L/2), color).add(S().extrude(chamfer(w+.004, h+.004, .07), -L/2-.03, -L/2).extrude(chamfer(w+.004, h+.004, .07), L/2, L/2+.03), P.zinc);
  k.add(ends(L, (o, e, z) => { for (const u of [-1, 1]) { const [a, b] = span(z(.03), z(.17)); o.box(-cx-.07, -cx+.06, ...span(u*.03, u*.17), a, b).box(cx-.06, cx+.07, ...span(u*.03, u*.17), a, b).box(-cx-.07, cx+.07, ...span(u*.075, u*.19), ...span(z(.11), z(.2))); } }), Q.coil);
  for (const e of [-1, 1]) { const z = e*(L/2+.06); k.add(S().rod([-w+.05, -h+.05, z], [-w+.05, h-.05, z], .022, 10).rod([w-.05, -h+.05, z], [w-.05, h-.05, z], .022, 10), Q.copper); for (const y of [-.14, -.07, .07, .14]) k.add(S().rod([-w+.05, y, z], [-cx-.05, y, z], .011, 6), P.black); }
  for (const z of [-L/2+.5, L/2-.5]) { k.add(S().box(-.05, .05, h, h+.03, z-.12, z+.12).box(-.012, .012, h, h+.09, z-.06, z+.06), color).add(S().box(-w*.8, w*.8, -.7, -h, z-.09, z+.09), P.iron); for (const x of [-w*.62, w*.62]) k.add(jack(x, z, -.7), P.iron); }
  k.add(S().box(-w-.12, -w, -.06, .14, -.22, .22), P.box).add(S().box(-w-.126, -w-.12, 0, .1, -.12, .02), P.sign).add(S().box(-w-.008, -w, .16, .24, L/2-.7, L/2-.35), P.sign);
  for (const y of [-.02, .06]) k.add(S().rod([-w-.06, y, -.22], [-w-.06, y, -L/2+.1], .02, 8).rod([-w-.06, y, -L/2+.1], [-w-.01, y, -L/2-.06], .02, 8), P.black);
}
bend('bendW', .54, .365, 3.4, Q.teal); bend('bendD', .435, .3, 3.4, Q.teal);
{ // twin quadrupole for the cleaning sections: 795 × 680 mm, with side bars and tie rods
  const k = kit('quadW'), L = 2.98; k.add(S().extrude(chamfer(.398, .34, .13), -L/2, L/2), Q.ochre);
  for (let i = 0; i <= 6; i++) k.add(S().extrude(chamfer(.408, .35, .13), -L/2+i*(L-.03)/6, -L/2+.03+i*(L-.03)/6), P.zinc);
  for (const x of [-1, 1]) { k.add(S().box(...span(x*.4, x*.485), .03, .1, -L/2, L/2).box(...span(x*.4, x*.485), -.1, -.03, -L/2, L/2), Q.ochre); for (let z = -1.3; z < 1.4; z += .37) k.add(S().rod([x*.455, -.13, z], [x*.455, .13, z], .013, 8).rod([x*.455, .1, z], [x*.455, .125, z], .024, 6), P.iron); }
  k.add(ends(L, (o, e, z) => { for (const x of [-.112, .112]) for (let i = 0; i < 4; i++) o.add(S().box(-.032, .032, .055, .2, ...span(z(.01), z(.11))), moved(x, 0, 0, (i*90+45)*D2R)); }), Q.coil);
  for (const e of [-1, 1]) { const z = e*(L/2+.05); k.add(S().rod([-.33, -.3, z], [-.33, .3, z], .018, 8).rod([.33, -.3, z], [.33, .3, z], .018, 8), Q.copper); for (const y of [-.12, .12]) k.add(S().rod([-.33, y, z], [-.2, y*.8, z], .01, 6).rod([.33, y, z], [.2, y*.8, z], .01, 6), P.black); }
  for (const z of [-1, 1]) { k.add(S().box(-.36, .36, -.7, -.34, z-.08, z+.08), P.iron).add(jack(-.26, z, -.7), P.iron).add(jack(.26, z, -.7), P.iron).add(S().box(-.012, .012, .34, .43, z-.06, z+.06), Q.ochre); }
  k.add(S().box(-.56, -.485, -.06, .12, -.16, .16), P.box).add(S().rod([-.52, .02, .16], [-.52, .02, 1.45], .018, 8), P.black);
}
{ // injection septum: 734 × 529 mm yoke under both beams, the coil and its water pipes at one end
  const k = kit('septumI'), L = 3.95, y0 = -.403, y1 = .126, x0 = -.551, x1 = .183;
  k.add(S().extrude([[x0+.04, y0], [x1-.04, y0], [x1, y0+.04], [x1, y1-.06], [x1-.06, y1], [x0+.06, y1], [x0, y1-.06], [x0, y0+.04]], -L/2, L/2), Q.teal);
  for (const y of [-.03, -.21]) k.add(S().box(x0-.012, x0, y-.015, y+.015, -L/2, L/2).box(x1, x1+.012, y-.015, y+.015, -L/2, L/2), P.zinc);
  for (let i = 0; i < 7; i++) k.add(S().rod([x0-.018, .05, -1.65+i*.55], [x0, .05, -1.65+i*.55], .028, 12).rod([x0-.018, -.32, -1.65+i*.55], [x0, -.32, -1.65+i*.55], .028, 12), P.iron);
  k.add(ends(L, (o, e, z) => o.box(-.36, .1, -.2, -.055, ...span(z(0), z(.1)))), Q.coil);
  for (const e of [-1, 1]) { for (const x of [-.097, .097]) k.add(flange(.07, e*(L/2+.1), x), P.bright); for (let i = 0; i < 5; i++) k.add(S().rod([-.28+i*.05, -.2, e*(L/2+.05)], [-.32+i*.05, -.52, e*(L/2+.05)], .012, 6), Q.copper); k.add(S().rod([-.42, -.52, e*(L/2+.05)], [-.02, -.52, e*(L/2+.05)], .028, 12), Q.copper); }
  for (const z of [-1.5, 0, 1.5]) k.add(S().box(-.52, -.44, FLOOR, y0, z-.05, z+.05).box(.07, .15, FLOOR, y0, z-.05, z+.05).box(-.52, .15, -.62, -.56, z-.04, z+.04), P.iron); k.add(S().box(-.54, .17, y0-.05, y0, -1.8, 1.8), P.iron);
  k.add(S().box(-.2, -.17, y1, y1+.07, -1.2, -1.05).box(-.2, -.17, y1, y1+.07, 1.05, 1.2), Q.teal);
}
{ // two extraction septa side by side, one for each beam, 447 × 854 mm each
  const k = kit('septumD'), L = 4.4;
  for (const e of [-1, 1]) {
    k.add(S().extrude(chamfer(.2235, .427, .03, e*.2275, -.03), -L/2, L/2), Q.teal);
    for (const y of [-.3, -.02, .24]) k.add(S().box(...span(e*.451, e*.466), y-.02, y+.02, -L/2, L/2), P.zinc);
    k.add(ends(L, (o, f, z) => o.box(...span(e*.03, e*.36), .08, .3, ...span(z(0), z(.13)))), Q.coil).add(ends(L, (o, f, z) => o.rod([e*.4, -.35, z(.06)], [e*.4, .33, z(.06)], .024, 10)), Q.copper);
    for (const f of [-1, 1]) for (const y of [.12, .19, .26]) k.add(S().rod([e*.4, y, f*(L/2+.06)], [e*.35, y, f*(L/2+.06)], .01, 6), P.black);
    k.add(S().box(...span(e*.17, e*.29), .397, .43, -1.4, -1.1).box(...span(e*.17, e*.29), .397, .43, 1.1, 1.4), Q.teal);
  }
  for (const z of [-1.6, 1.6]) { k.add(S().box(-.46, .46, -.62, -.457, z-.1, z+.1), P.iron); for (const x of [-.34, .34]) k.add(jack(x, z, -.62), P.iron); }
  k.add(S().box(-.56, -.466, .02, .2, -.25, .25), P.box).add(S().rod([-.52, .1, .25], [-.52, .1, 2.1], .02, 8), P.black);
}

/* ---------- cavities and dampers ---------- */
{ // four superconducting cavities in one vessel, after the drawings in LHC Machine, figures 4.1 and 4.2. z = 0 is the middle of the module
  const k = kit('cavity'), R = .565, A = .1886, mid = i => (i-1.5)*1.496;
  k.add(S().revolve([[.12, -3.25], [R, -3.25+.06], [R, 3.25-.06], [.12, 3.25]], 44), Q.foil);
  for (const e of [-1, 1]) { k.add(S().revolve([[.12, e*3.2], [R-.004, e*3.18], [R-.03, e*3.32], [.45, e*3.42], [.3, e*3.47], [.12, e*3.48]], 40), P.steel).add(S().revolve([[.05, e*3.46], [.21, e*3.46], [.075, e*3.72], [.05, e*3.72]], 28), P.steel).add(flange(.1, e*3.74), P.bright); k.add(S().box(-.05, .05, .03, .3, ...span(e*3.78, e*3.86)).rod([0, .3, e*3.82], [0, .46, e*3.82], .035, 14), P.zinc).add(S().rod([0, .46, e*3.82], [0, .56, e*3.82], .05, 14), P.black); }
  for (let i = 0; i <= 4; i++) { const z = (i-2)*1.496; k.add(band(R-.01, R+.035, z-.028, .03), P.steel).add(band(R-.01, R+.035, z+.028, .03), P.steel).add(bolts(R+.018, 30, z, .1, .009), P.iron); if (i < 4) k.add(band(R-.005, R+.012, z+.5, .02), P.zinc).add(band(R-.005, R+.012, z+1, .02), P.zinc); }
  for (let i = 0; i < 4; i++) { const z = mid(i), c = z+.12, v = z-.3;
    // power coupler with the waveguide on top. It leads over the edge of the floor to the klystrons, 6 m further down
    k.add(S().rod([0, .54, c], [0, .67, c], .125, 28), P.steel).add(S().add(folds(.115, .022, 0, .09, 5), new THREE.Matrix4().makeRotationX(-PI/2).setPosition(0, .67, c)), P.black).add(S().rod([0, .76, c], [0, .8, c], .13, 28), P.steel);
    k.add(S().box(-.3, .9, .8, .946, c-.292, c+.292).box(.9, 1.046, FLOOR-.4, .8, c-.292, c+.292).extrude([[.9, .8], [1.046, .8], [.9, .946]], c-.292, c+.292), P.zinc).add(S().box(.4, .425, .77, .976, c-.322, c+.322).box(.87, 1.076, -.02, .005, c-.322, c+.322).box(.87, 1.076, -.6, -.575, c-.322, c+.322), P.steel);
    k.add(S().rod([0, .946, c], [0, 1.4, c], .17, 32), P.zinc).add(S().rod([0, .946, c], [0, .975, c], .2, 32).rod([0, 1.385, c], [0, 1.41, c], .178, 32), P.steel);
    // helium safety valve and its pipe
    k.add(S().rod([0, .54, v], [0, .98, v], .1, 22).rod([0, .98, v], [0, 1, v], .125, 22).rod([0, 1, v], [0, 1.2, v], .03, 12), P.steel).add(S().rod([-.07, 1.2, v], [.07, 1.2, v], .075, 20), P.black).add(S().rod([0, 1.27, v], [0, 1.42, v], .025, 10), P.bright);
    // coupler of the unwanted modes, tuner motor and vacuum pump below
    k.add(S().rod([-.36, .36, z-.1], [-.5, .5, z-.1], .055, 16).rod([-.36, .36, z+.28], [-.5, .5, z+.28], .055, 16), P.steel).add(S().rod([-.5, .5, z-.1], [-.515, .515, z-.1], .075, 16).rod([-.5, .5, z+.28], [-.515, .515, z+.28], .075, 16), P.bright);
    k.add(S().rod([-.02, -.54, z-.42], [-.02, -.62, z-.42], .1, 18), P.steel).add(S().box(-.12, .08, -.82, -.62, z-.52, z-.32), P.zinc).add(S().rod([-.02, -.72, z-.32], [-.02, -.72, z+.02], .08, 18), P.iron).add(S().rod([-.2, -.84, z+.1], [-.2, -.84, z+.4], .09, 18), P.black).add(S().box(-.34, -.06, FLOOR, -.91, z+.06, z+.44), P.iron);
  }
  for (const i of [0, 2]) k.add(S().rod([-.24, .48, mid(i)-.5], [-.24, .98, mid(i)-.5], .085, 20), P.steel).add(S().rod([-.24, .98, mid(i)-.5], [-.24, 1.02, mid(i)-.5], .11, 20).rod([-.24, 1.02, mid(i)-.5], [-.24, 1.15, mid(i)-.5], .022, 10), P.bright);
  for (let i = 0; i <= 4; i++) { const z = (i-2)*1.496; for (const x of [-.3, .3]) k.add(S().extrude([[x-.07, FLOOR], [x+.07, FLOOR], [x+.035, -.45], [x-.035, -.45]], z-.05, z+.05), P.iron); k.add(S().box(-.4, .4, FLOOR, FLOOR+.025, z-.1, z+.1), P.iron); }
  k.add(S().rod([-.45, -.38, -3.1], [-.45, -.38, 3.1], .016, 8).rod([-.47, -.35, -3.1], [-.47, -.35, 3.1], .011, 8), P.black);
}
{ // transverse damper: electrodes in a tank, with the two power tubes right below
  const k = kit('damper'); k.add(S().ring(.05, .15, -.8, .8, 30), P.steel).add(S().revolve([[.05, .8], [.15, .8], [.06, .88], [.05, .88]], 24).revolve([[.05, -.8], [.15, -.8], [.06, -.88], [.05, -.88]], 24), P.bright); for (const z of [-.8, 0, .8]) k.add(band(.145, .185, z, .03, 30), P.bright);
  k.add(S().rod([0, .14, .4], [0, .26, .4], .05, 16).rod([0, .14, -.4], [0, .26, -.4], .05, 16), P.steel).add(S().box(-.06, .06, .26, .36, -.47, -.33).box(-.06, .06, .26, .36, .33, .47), P.zinc);
  k.add(S().box(-.17, .19, -.82, -.24, -.72, .72), P.box).add(S().box(-.176, -.17, -.78, -.28, -.68, -.02).box(-.176, -.17, -.78, -.28, .02, .68), P.zinc); for (const z of [-.35, .35]) k.add(S().rod([0, -.24, z], [0, -.14, z], .07, 18), Q.copper).add([0, 1, 2, 3, 4].reduce((o, i) => o.box(-.18, -.176, -.7+i*.05, -.68+i*.05, z-.2, z+.2), S()), P.black);
  k.add(S().box(-.16, .18, FLOOR, -.82, -.68, -.6).box(-.16, .18, FLOOR, -.82, .6, .68), P.iron).add(S().rod([-.12, -.24, -.62], [-.12, -.05, -.62], .014, 6).rod([-.05, -.24, .62], [-.05, -.12, .62], .014, 6), Q.copper);
}

/* ---------- collimators ---------- */
/* The tank is turned to the angle of its jaws. A window shows the two jaws and the gap for the beam */
function jaws(name, angle, stone) {
  const k = kit(name), m = turned(angle*D2R), put = (o, p) => k.add(S().add(o, m), p), L = .62, W = .118, H = .1;
  put(S().box(-W, W, -H, -H+.012, -L, L).box(-W, -W+.012, -H, H, -L, L).box(W-.012, W, -H, H, -L, L).box(-W, W, H-.012, H, -L, -.44).box(-W, W, H-.012, H, .44, L).box(-W, W, -H, H, -L-.015, -L).box(-W, W, -H, H, L, L+.015), Q.plate);
  put(S().box(-W-.012, -W+.02, H, H+.012, -.47, .47).box(W-.02, W+.012, H, H+.012, -.47, .47).box(-W, W, H, H+.012, -.47, -.44).box(-W, W, H, H+.012, .44, .47), P.bright);
  for (const e of [-1, 1]) { const w = (a, b) => span(e*a, e*b); put(S().extrude([[e*.012, -.42], [e*.012, .42], [e*.034, .5], [e*.034, -.5]], -.035, .035, 'y'), stone); put(S().box(...w(.034, .062), -.04, .04, -.42, .42), Q.copper); put(S().rod([e*.062, -.02, -.4], [e*.062, -.02, .4], .008, 8).rod([e*.062, .02, -.4], [e*.062, .02, .4], .008, 8), Q.copper); for (const z of [-.33, .33]) put(S().rod([e*.06, 0, z], [e*W, 0, z], .014, 10), P.bright); }
  for (const z of [-.33, .33]) put(S().rod([W, 0, z], [W+.09, 0, z], .032, 14).rod([W+.09, 0, z], [W+.1, 0, z], .045, 14), P.bright);
  for (const e of [-1, 1]) k.add(S().revolve([[.034, e*.63], [.075, e*.63], [.045, e*.7], [.034, e*.7]], 20), P.steel).add(flange(.07, e*.71), P.bright).add(flange(.07, e*.735), P.bright);
  // table with the stepping motors, base and feet
  k.add(S().box(-.15, .17, -.2, -.17, -.6, .6), P.zinc).add(S().box(-.15, .17, -.42, -.39, -.62, .62), P.grey); for (const x of [-.13, .15]) for (const z of [-.55, .55]) k.add(S().rod([x, -.4, z], [x, -.17, z], .016, 10), P.steel);
  for (const x of [-.07, .09]) for (const z of [-.33, .33]) k.add(S().rod([x, -.38, z], [x, -.27, z], .042, 16), P.black).add(S().rod([x, -.27, z], [x, -.17, z], .02, 12), P.bright);
  k.add(S().box(-.17, .19, -.52, -.42, -.55, .55), P.yellow); for (const z of [-.42, .42]) k.add(S().box(-.1, .12, FLOOR+.03, -.52, z-.06, z+.06), P.grey).add(S().box(-.16, .18, FLOOR, FLOOR+.03, z-.12, z+.12), P.iron);
  k.add(S().box(.17, .21, -.38, -.2, -.25, .25), P.box); for (const x of [-.155, .175]) k.add(S().rod([x, -.185, -.62], [x, -.185, .62], .009, 6), Q.copper);
}
jaws('jawH', 0, Q.graphite); jaws('jawV', -90, Q.graphite); jaws('jawS', -45, Q.graphite); jaws('jawT', 45, Q.graphite);
{ const k = kit('screen'); k.add(S().extrude(chamfer(.13, .2, .02, .03), -.48, .48), P.iron).add(S().extrude(chamfer(.14, .21, .02, .03), -.5, -.48).extrude(chamfer(.14, .21, .02, .03), .48, .5), P.zinc).add(S().box(-.08, .14, FLOOR, -.2, -.35, .35), P.grey); } // fixed absorber in front of a warm magnet
{ // absorber for both beams, in a yellow frame
  const k = kit('absorber'); k.add(S().extrude(chamfer(.2, .17, .03), -.5, .5), P.steel).add(S().extrude(chamfer(.23, .2, .03), -.52, -.49).extrude(chamfer(.23, .2, .03), .49, .52), P.zinc).add(S().box(-.2, .2, -.34, -.17, -.45, .45), P.yellow); for (const z of [-.35, .35]) k.add(S().box(-.12, .12, FLOOR, -.34, z-.06, z+.06), P.grey);
}
{ // neutral absorber, where one wide pipe divides into two
  const k = kit('neutral'); k.add(S().box(-.52, .52, -.5, .5, -1.75, 1.75), P.iron); for (const z of [-1.76, -.6, .6, 1.76]) k.add(S().box(-.535, .535, -.515, .515, z-.02, z+.02), P.zinc); k.add(S().box(-.46, .46, FLOOR, -.5, -1.6, -1.1).box(-.46, .46, FLOOR, -.5, 1.1, 1.6), P.grey).add(S().box(-.05, .05, .5, .6, -.8, -.6).box(-.05, .05, .5, .6, .6, .8), P.zinc);
}
{ // injection absorber: three tanks in a row with their jaws above and below the beam
  const k = kit('stopper'); for (const c of [-1.58, 0, 1.58]) { k.add(S().extrude(chamfer(.24, .2, .04), c-.74, c+.74), P.steel); for (const z of [c-.75, c+.75]) k.add(S().extrude(chamfer(.27, .23, .04), z-.02, z+.02), P.bright); for (const z of [c-.42, c+.42]) for (const u of [-1, 1]) k.add(S().rod([0, u*.2, z], [0, u*.3, z], .055, 18), P.bright).add(S().rod([0, u*.3, z], [0, u*.33, z], .085, 18), P.steel).add(S().box(-.07, .07, ...span(u*.33, u*.52), z-.07, z+.07), u > 0 ? P.black : P.zinc); for (const x of [-.18, .18]) k.add(S().box(x-.03, x+.03, FLOOR, -.2, c-.66, c-.6).box(x-.03, x+.03, FLOOR, -.2, c+.6, c+.66), P.grey); k.add(S().box(-.22, .22, -.62, -.58, c-.66, c+.66), P.grey); }
}
{ // long absorber that protects the magnets behind the kickers
  const k = kit('diluter'); k.add(S().extrude(chamfer(.12, .16, .03, .025), -1.5, 1.5), P.steel); for (const z of [-1.5, -.5, .5, 1.5]) k.add(S().extrude(chamfer(.14, .18, .03, .025), z-.015, z+.015), P.zinc); k.add(S().box(-.1, .16, -.32, -.16, -1.45, 1.45), P.yellow); for (const z of [-1.1, 1.1]) k.add(S().box(-.08, .14, FLOOR, -.32, z-.07, z+.07), P.grey);
}

/* ---------- fast magnets ---------- */
{ // extraction kicker: the core opens at its side and stands on a common girder. The pulse comes in through thick cables
  const k = kit('kickerD'), L = 1.42; k.add(S().box(-.092, .125, -.11, .11, -L/2, L/2), P.grey); for (const z of [-L/2, -.24, .24, L/2]) k.add(S().box(-.096, .135, -.12, .12, z-.02, z+.02), P.zinc);
  k.add(S().box(.135, .3, -.1, .16, -.42, .42), P.box).add(S().box(.13, .305, .16, .172, -.43, .43), P.zinc); for (const z of [-.24, -.08, .08, .24]) k.add(S().rod([.22, .17, z], [.22, .25, z], .03, 12), Q.ceramic);
  for (const e of [-1, 1]) k.add(S().ring(.03, .05, ...span(e*.71, e*.83), 18), Q.ceramic).add(flange(.07, e*.84), P.bright);
  k.add(S().box(-.09, .26, -.34, -.12, -.88, .88), P.blue).add(S().box(-.06, .2, FLOOR, -.34, -.5, -.4).box(-.06, .2, FLOOR, -.34, .4, .5), P.iron);
}
/* Cables from the extraction kickers to the trays on the wall, from the outer (1) or the inner (-1) beam */
for (const [name, e] of [['cable1', 1], ['cable2', -1]]) for (const z of [-.24, -.08, .08, .24]) kit(name).add(S().rod([e*.317, .25, z], [e*.317, .5, z], .022, 10).rod([e*.317, .5, z], [e*.317+.2, .75, z], .022, 10).rod([e*.317+.2, .75, z], [.95+z*.3, 1.27, z], .022, 10), P.black);
{ // injection kicker: tank of 540 mm around both pipes, taken over from the earlier collider LEP
  const k = kit('kickerI'), L = 3.2; k.add(S().ring(.06, .27, -L/2, L/2, 40), Q.foil).add(ends(L, (o, e, z) => o.revolve([[.06, z(0)], [.268, z(0)], [.25, z(.07)], [.15, z(.12)], [.06, z(.13)]], 36)), P.steel); for (const z of [-L/2, -.55, .55, L/2]) k.add(band(.265, .305, z, .04), P.bright).add(bolts(.288, 24, z, .06, .008), P.iron);
  for (const z of [-1.25, 1.25]) k.add(S().rod([0, .26, z], [0, .42, z], .085, 22).rod([0, .42, z], [0, .45, z], .115, 22), P.steel).add(S().box(-.13, .13, .45, .68, z-.16, z+.16), P.zinc).add([-.07, 0, .07].reduce((o, x) => o.rod([x, .68, z], [x, .74, z], .022, 10).rod([x, .74, z], [x+.2, .95, z], .022, 10).rod([x+.2, .95, z], [.84+x*.4, 1.26, z+.05], .022, 10), S()), P.black);
  ionPump(k, 0, -.62, -.3); ionPump(k, 0, -.62, .3);
  for (const z of [-1.1, 1.1]) k.add(S().extrude([[-.3, FLOOR], [.3, FLOOR], [.22, -.2], [-.22, -.2]], z-.04, z+.04), P.grey).add(S().box(-.32, .32, FLOOR, FLOOR+.03, z-.12, z+.12), P.iron);
}
{ // stands under the pipes, one with a vacuum pump and a valve
  const clamp = (k, x) => k.add(S().add(S().ring(.038, .05, -.03, .03, 18), moved(x, 0, 0)).box(x-.012, x+.012, -.2, -.05, -.02, .02), P.zinc), post = k => k.add(S().box(-.27, .27, -.24, -.2, -.03, .03).box(-.045, .045, FLOOR+.02, -.24, -.045, .045), P.grey).add(S().box(-.15, .15, FLOOR, FLOOR+.02, -.13, .13), P.iron);
  for (const name of ['stand', 'pump']) { const k = kit(name); post(k); for (const x of [-.107, .107]) clamp(k, x); }
  const k = kits.pump, v = .42; for (const x of [-.107, .107]) { k.add(flange(.068, v-.09, x), P.bright).add(flange(.068, v+.09, x), P.bright).add(S().add(folds(.045, .014, -.07, .07, 6), moved(x, 0, v)), P.bright); } ionPump(k, -.11, -.5, .75);
  const one = kit('standOne'); post(one); one.add(S().ring(.1, .125, -.03, .03, 24).box(-.02, .02, -.2, -.11, -.025, .025), P.zinc);
}

/* ---------- placing ---------- */
const shape = {}, geo = name => shape[name] ??= kits[name].geo(), far = [], sites = Array.from({ length: 8 }, (_, i) => { const p = at(POINT(i+1)), g = new THREE.Group(); g.position.set(p.x, 0, p.z); tunnel.add(g); return { p, g }; });
const lineAt = s => !(abs(s-POINT(3)) < 196 || abs(s-POINT(4)) < 17 || abs(s-POINT(7)) < 224);
/* list: [path position or frame, options of putAt]. Vessels are always there, everything else only when the viewer is not too far away */
function set(k, name, list, always) {
  if (!list.length) return; const { p, g } = sites[k-1], m = instanced(geo(name), list.length); list.forEach(([where, o], i) => putAt(m, i, where, p.x, p.z, o)); m.computeBoundingSphere(); g.add(m); if (!always) far.push(m);
}
for (const color of ['red', 'blue', 'pale']) kit(color).add(S().ring(.12, VESSEL, -1, 1, 40), P[color]);
kits.joint = jointKit;
for (let k = 1; k <= 8; k++) {
  const cold = COLD.filter(c => c[3] === k).sort((a, b) => ((a[0]-POINT(k)+1.5*C)%C)-((b[0]-POINT(k)+1.5*C)%C)), heads = [], feet = [], joints = [], o = s => ({ line: lineAt(s) });
  for (const color of ['red', 'blue', 'pale']) set(k, color, cold.filter(c => c[2] === color).map(([s, l]) => [s, { k: l/2, ...o(s) }]), true);
  cold.forEach(([s, l], i) => {
    const next = cold[i+1], prev = cold[i-1], gap = (a, b) => ((b[0]-a[0]+C)%C)-a[1]/2-b[1]/2;
    if (next && gap(cold[i], next) < 2.6) { const g = gap(cold[i], next); joints.push([s+l/2+g/2, { k: g/.96, ...o(s) }]); } else heads.push([s+l/2, o(s)]);
    if (!prev || gap(prev, cold[i]) >= 2.6) heads.push([s-l/2, { flip: -1, ...o(s) }]);
    const n = l > 7 ? 3 : 2; for (let j = 0; j < n; j++) feet.push([s-l/2+l*(j+.5)/n, o(s)]);
  });
  set(k, 'head', heads); set(k, 'foot', feet); set(k, 'joint', joints);
  if (k === 6) for (const e of [1, -1]) set(k, e > 0 ? 'cable1' : 'cable2', GEAR.filter(g => g.kind === 'kickerD' && g.side === e).map(g => [g.s, { r: -.2 }]));
  for (const name in kits) { const list = GEAR.filter(g => g.kind === name && g.k === k); set(k, name, list.map(g => [g.s, { out: g.out, flip: name === 'cavity' ? 1 : g.side, k: g.long, r: g.kind === 'stand' ? girthAt(g.s) : -.2, line: lineAt(g.s) }])); }
}

/* ---------- the way into the ring ---------- */
/* The end of the injection lines, only for a line without its own tunnel (see transfers/meshes.js), from the wall of the tunnel to the first septum. The beam arrives from outside, 12 mrad from the direction of the ring */
for (const [k, e, start] of [...(DETAIL.ti2 ? [] : [[2, -1, 192.9]]), ...(DETAIL.ti8 ? [] : [[8, 1, 192.9]])]) {
  const list = []; for (let d = start+5; d < 320; d += 3) list.push({ ...at(middle(k)+e*d), r: -.2, line: true }); const from = middle(k);
  const out = s => { const d = abs(s-from), a = Math.max(0, d-264-(k === 8 ? -11.25 : 0)); return .23+.012*(d-215)+a*a/8472; }; if (e < 0) list.reverse();
  along([{ line: circle(.035, 12), paint: P.bright, round: [0, 0, 1], when: s => abs(s-from) > 215 && out(s) < 1.7, shift: s => [out(s), -.055] }], list, tunnel);
}

/* ---------- the way out: beam dump ---------- */
const TD = 440, HALL = DUMP-14;   // where the side tunnel and the hall of the block begin, metres from Point 6
{ // dilution magnets that spread the beam over the block
  const k = kit('kickerB'), L = 3.9; k.add(S().ring(.09, .22, -L/2, L/2, 32), Q.foil).add(ends(L, (o, e, z) => o.revolve([[.09, z(0)], [.218, z(0)], [.12, z(.08)], [.09, z(.08)]], 28)), P.steel); for (const z of [-L/2, 0, L/2]) k.add(band(.215, .25, z, .035), P.bright);
  for (const z of [-1, 1]) k.add(S().rod([0, .2, z], [0, .34, z], .06, 18), P.steel).add(S().box(-.1, .1, .34, .52, z-.14, z+.14), P.zinc).add(S().rod([.05, .52, z], [.72, .88, z], .022, 8).rod([-.03, .52, z], [.68, .92, z], .022, 8), P.black).add(S().box(.23, .27, FLOOR-.36, .06, z-.03, z+.03).box(-.27, -.23, FLOOR-.36, .06, z-.03, z+.03).box(-.27, .27, -.26, -.22, z-.03, z+.03), P.grey);
}
kit('lamp').add(S().extrude([[LAMP.x-.095, LAMP.y+.03], [LAMP.x-.06, LAMP.y+.1], [LAMP.x+.06, LAMP.y+.1], [LAMP.x+.095, LAMP.y+.03]], -.78, .78), P.pale).add(S().box(LAMP.x-.083, LAMP.x+.083, LAMP.y+.01, LAMP.y+.029, -.77, .77), P.lamp).add(S().box(LAMP.x-.012, LAMP.x+.012, LAMP.y+.1, 1.93, -.5, -.46).box(LAMP.x-.012, LAMP.x+.012, LAMP.y+.1, 1.93, .46, .5), P.zinc);
kit('post').add(S().extrude([[-.34, FLOOR], [.34, FLOOR], [.24, -.2], [-.24, -.2]], -.03, .03).box(-.36, .36, FLOOR, FLOOR+.025, -.1, .1), P.grey).add(S().ring(.29, .33, -.04, .04, 30), P.zinc);
/* The block in its shielding, drawn cut open. z = 0 is the front of the block, the beam comes from z < 0 */
function block(name, flip) {
  const k = new Kit(), quarter = [PI, 2.5*PI], low = -1.9, W = 1.55, T = 1.5, H = .55; // the quarter towards the ring and up is left out
  const cut = [[-W, low], [W, low], [W, T], [0, T], [0, H], [H, H], [H, -H], [-H, -H], [-H, 0], [-W, 0]]; for (let i = 0; i < 20; i++) k.add(S().extrude(cut, -1.4+i*.58, -1.4+i*.58+.54), i % 5 ? Q.dump : P.green);
  for (const z of [1, 4.2, 7.4]) k.add(S().extrude([[-.3, -H], [.3, -H], [.3, -.42], [.22, -.28], [-.22, -.28], [-.3, -.42]], z-.12, z+.12), P.zinc);
  k.add(S().revolve([[.349, 0], [.361, 0], [.361, 8.52], [.349, 8.52]], 40, ...quarter), P.steel); for (const z of [.03, 8.49]) k.add(S().revolve([[.361, z-.03], [.43, z-.03], [.43, z+.03], [.361, z+.03]], 40, ...quarter), P.bright);
  const core = (a, b, p) => k.add(S().revolve([[0, a], [.347, a], [.347, b], [0, b]], 36, ...quarter), p); core(.02, .7, Q.graphite); core(.72, .8, P.black); for (let i = 0; i < 12; i++) core(.82+i*.283, .82+i*.283+.27, Q.sheets); core(4.23, 4.31, P.black); for (let i = 0; i < 6; i++) core(4.33+i*.69, 4.33+i*.69+.675, Q.graphite);
  // hall: floor, far wall and end wall, a rail for the crane
  k.add(S().box(-3.6, 5, low-.35, low, -14, 12.5), Q.slab).add(S().box(4.6, 5, low, 4.6, -14, 12.5).box(-3.6, 5, low-.35, 4.6, 12.5, 12.95).box(1.6, 5, low, 4.6, -14.4, -14), Q.concrete).add(S().box(4.25, 4.6, 3.3, 3.42, -14, 12.5).box(4.3, 4.42, 3.42, 3.58, -14, 12.5), P.green); for (let z = -12; z < 12; z += 4) k.add(S().extrude([[4.6, 2.6], [4.6, 3.3], [4.2, 3.3]], z-.08, z+.08), P.green);
  // end of the vacuum line with its window. The pipe that used to join it to the block rests on trolleys beside it since 2021
  k.add(S().ring(.28, .3, -15, -9.6, 36).ring(.28, .3, -9.4, -9.2, 36), Q.tube).add(S().ring(.28, .39, -9.6, -9.54, 36).ring(.28, .39, -9.46, -9.4, 36), P.bright).add(S().disc(.29, -9.53, -9.47, 36), P.zinc); for (const z of [-13, -10.4]) k.add(S().extrude([[-.34, low], [.34, low], [.2, -.2], [-.2, -.2]], z-.05, z+.05), P.green);
  k.add(S().add(S().ring(.28, .3, -8.6, -2.4, 36), moved(1.15, -.85, 0)), Q.lineBlue); for (const z of [-8.6, -5.5, -2.4]) k.add(S().add(S().ring(.28, .38, z-.035, z+.035, 36), moved(1.15, -.85, 0)), P.bright); for (const z of [-7.4, -3.6]) k.add(S().box(.75, 1.55, -1.5, -1.17, z-.25, z+.25), P.yellow).add(S().rod([.85, -1.82, z-.18], [.95, -1.82, z-.18], .08, 14).rod([.85, -1.82, z+.18], [.95, -1.82, z+.18], .08, 14).rod([1.4, -1.82, z-.18], [1.5, -1.82, z-.18], .08, 14).rod([1.4, -1.82, z+.18], [1.5, -1.82, z+.18], .08, 14).box(.8, 1.52, -1.8, -1.5, z-.2, z+.2), P.black);
  // spare block beside the shielding, and the ventilation that cools the space around the block
  k.add(S().add(S().ring(.3, .361, 1, 9.5, 40), moved(2.9, -1.15, 0)), P.steel).add(S().add(S().ring(.3, .43, .98, 1.04, 40).ring(.3, .43, 9.46, 9.52, 40).disc(.3, 1.02, 1.05, 30), moved(2.9, -1.15, 0)), P.bright); for (const z of [2.4, 8]) k.add(S().box(2.5, 3.3, low, -1.45, z-.15, z+.15), P.yellow);
  k.add(S().box(2.6, 3.9, low, -.6, -5.6, -3.8), P.box).add(S().rod([3.2, -.6, -4.4], [3.2, 1.2, -4.4], .2, 24).rod([3.2, 1.2, -4.4], [2.2, 1.2, -2.2], .2, 24).rod([2.2, 1.2, -2.2], [1.1, 1.2, -1.5], .2, 24), P.zinc);
  if (flip) for (const a of [k.p, k.n]) for (let i = 0; i < a.length; i += 9) { a[i+2] *= -1; a[i+5] *= -1; a[i+8] *= -1; for (let j = 0; j < 3; j++) [a[i+3+j], a[i+6+j]] = [a[i+6+j], a[i+3+j]]; }
  kits[name] = k;
}
block('block1', false); block('block2', true);
const ringArc = (r, from, to, n) => Array.from({ length: n+1 }, (_, i) => { const a = (from+(to-from)*i/n)*D2R; return [BORE.x+r*cos(a), BORE.y+r*sin(a)]; });
for (const dir of [1, -1]) {
  const frames = (from, to, step, r = -.2) => { const l = []; for (let d = from; d < to+step*.5; d += step) l.push({ ...dumpAt(dir, min(d, to)), r, line: false }); return dir > 0 ? l : l.reverse(); }, on = d => ({ ...dumpAt(dir, d) }), LOW = Math.asin((FLOOR-BORE.y)/BORE.r)/D2R;
  const wall = [...ringArc(BORE.r, 84, -180-LOW, 34), ...ringArc(BORE.r+.28, -180-LOW, 84, 24)];
  along([{ line: circle(.05, 14), paint: P.bright, round: [0, 0, 1] }], frames(38, 170, 6), tunnel); along([{ line: circle(.1, 18), paint: P.bright, round: [0, 0, 1] }], frames(170, TD-60, 10), tunnel);
  along([{ line: circle(.3, 28), paint: Q.tube, round: [0, 0, 1] }], frames(TD-60, HALL, 12), tunnel);
  along([{ line: ringArc(BORE.r-.004, 84, LOW, 34), paint: P.lining, open: true, round: [BORE.x, BORE.y, -1] }, { line: wall, paint: P.cut }, { line: [[BORE.x-BORE.r*cos(LOW*D2R), FLOOR], [BORE.x+BORE.r*cos(LOW*D2R), FLOOR], ...ringArc(BORE.r, LOW, -180-LOW, 14).slice(1, -1)], paint: Q.slab }], frames(TD, HALL, 12, .3), tunnel);
  const lamps = [], posts = []; for (let d = TD+2; d < HALL-1; d += STEP/2) { const f = on(d); f.s = Math.round(f.s/(STEP/2))*STEP/2; lamps.push([f, { r: -.2, line: false }]); } for (let d = TD-20; d < HALL-2; d += 9) posts.push([on(d), { r: -.2, line: false }]);
  set(6, 'lamp', lamps); set(6, 'post', posts.filter(([f]) => hypot(f.x-sites[5].p.x, f.z-sites[5].p.z) > TD)); set(6, 'kickerB', [118, 122.6, 127.2, 131.8, 136.4].map(d => [on(d), { r: -.2 }])); set(6, dir > 0 ? 'block1' : 'block2', [[on(DUMP), { r: -.2, line: false, lit: 3.4 }]]);
}

const TOO_FAR = 420;
/** Small equipment is drawn only for viewers who can make it out */
export function stepStraights(target, distance) {
  const on = distance < TOO_FAR; for (const m of far) m.visible = on;
}
