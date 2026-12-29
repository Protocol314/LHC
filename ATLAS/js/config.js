// What the shared code needs to know about ATLAS: groups, cuts, views, labels and where one can walk
import { PI, OCT, abs } from '../../shared/js/util.js';
import { SYS } from '../../shared/js/systems.js';
import { FLOOR, DECKS } from './dims.js';
import { lessons } from './lessons.js';

const full = { mode: 'wedge', a: 0, w: 90, z0: -23 };
/* name, orbit camera (position, target), cut, eye-level stop (x, level, z, target, field of view) */
const views = [
  ['overview', [40,22,50, 0,-.8,0], full, [13.35,5,14, 0,-1,1]], ['exterior', [40,16,48, 0,-.8,0], { mode: 'none' }, [11.5,0,20, 7.5,-7,0]], ['beamView', [0,0,62, 0,0,0], { mode: 'z', z: .6 }, [0,0,17, 0,-1.5,0]],
  ['sideSection', [66,3,0, 0,0,0], { mode: 'x', x: 0 }, [13.35,3,2, 0,.4,2]], ['toroids', [21,14,24, 2,.5,3], { ...full, a: -22.5 }, [13.35,4,10, 0,0,2]], ['calorimeters', [10.5,7,11.5, 0,.4,2.2], full, [13.35,4,6, 0,.4,2, 40]],
  ['innerDetector', [2.7,1.9,3.0, 0,.15,.55], full, [13.35,3,2, 0,.15,.4, 14]], ['muonWheels', [20,11,36, 0,0,15], full, [11,0,19.5, 0,-3,15]],
];
/* [system, radius, z, size (m), fixed azimuth] */
const labels = [
  ['pixel',.1225,.18,.35],['sct',.45,.45,.9],['trt',.82,.5,1.6],['sol',1.25,1.7,3.6],['emb',1.72,2.3,4.6],['tileb',3.0,1.4,7.5],['tilee',3.2,4.9,7.5],
  ['emec',1.3,3.95,3.6],['hec',1.5,5.3,4.2],['fcal',.3,5.4,1.6],['bt',10.05,5.5,20,112.5],['ect',3.0,12.2,11],['mdtb',9.5,8.0,14],['rpc',6.8,3.2,9],
  ['nsw',3.4,7.6,8],['tgc',9.6,13.44,17],['mdte',7.5,21.424,20],['shield',1.42,16.5,6],['beam',.026,1.1,.25],['support',12.6,3,8,-67],
];
const dims = [ // [end A, end B, text]
  [[12.9,FLOOR+.05,-23],[12.9,FLOOR+.05,23],'length'], [[0,-12.5,23.6],[0,12.5,23.6],'diameter'], [[-11.4,11.4,-12.65],[-11.4,11.4,12.65],'barrelToroid'],
];
/* Label positions on the outside, when nothing is cut: [radius, azimuth, z] */
const outer = { mdtb: [10.85,PI/8,3], rpc: [9.87,OCT,-1.2], tgc: [11.2,1.25,15.3], mdte: [7.5,1.2,22.1], shield: [1.46,1.2,20] };
/* z range of each part and label azimuth, for cross cuts */
const extent = { pixel: [-.4,.4], sct: [-.75,.75], trt: [-.71,.71], sol: [-2.65,2.65], emb: [-3.2,3.2], tileb: [-2.9,2.9], mdtb: [-12.4,12.4], tilee: [3.53,6.13], emec: [3.66,4.29], hec: [4.3,6.106], fcal: [4.7,6.4], ect: [7.95,12.85] };
const phiZ = { mdtb: OCT, tileb: .5, tilee: .5 };

/* One quarter of the floor plan. It repeats in -x and -z */
const walk = {
  mirror: true, floor: FLOOR, decks: DECKS, floorArea: [-15, 15, -26.4, 26.4], deckArea: [13, 14.7, -16, 16],
  solids: [['support',0,5.95,0,14.1], ['tgc',0,4.6,13.3,15.25], ['mdte',0,4.6,13.7,14.5], ['mdte',0,4.6,21.25,22.05], ['support',4.4,5.7,13.2,15.35], ['support',4.4,5.7,21.25,22]],
  block: (x, z, r) => abs(z) < 16.2 && abs(z-4*Math.round(z/4)) < .08+r && (abs(abs(x)-13.1) < .08+r || abs(abs(x)-14.6) < .08+r), // walkway posts
  bay: z => Math.round((z-2)/4)*4+2,
};

/* Seen from outside, hide the walkways and tunnel plugs between the camera and the detector */
function frame(camera, walking) {
  for (const [sx, A] of SYS.support.gal) { const v = walking || camera.position.x*sx < 12.8; A.forEach(m => m.visible = v); }
  for (const [d, m] of SYS.cavern.plug) m.visible = walking || camera.position.z*d < 23;
}

export const config = {
  proof: { pixel: { 2: ['atlas.pixel.disc1', 'atlas.pixel.disc2', 'atlas.pixel.disc3'] } }, // rows of the specifications with evidence
  id: 'ATLAS', views, lessons, labels, dims, outer, extent, phiZ, walk, frame,
  groups: ['id', 'mag', 'cal', 'mu', 'inf'],
  cut: { mode: 'wedge', a: 0, w: 90, z0: -23, x: 0, z: 0 }, bounds: { x: [-12.5, 12.5], z: [-23, 23] },
};
