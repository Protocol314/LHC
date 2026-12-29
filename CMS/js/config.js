// What the shared code needs to know about CMS: groups, cuts, views, labels and where one can walk
import { PI, abs } from '../../shared/js/util.js';
import { SYS } from '../../shared/js/systems.js';
import { FLOOR, DECKS, GAL } from './dims.js';

const full = { mode: 'wedge', a: 0, w: 90, z0: -14.4 };
/* name, orbit camera (position, target), cut, eye-level stop (x, level, z, target, field of view) */
const views = [
  ['Overview', [23,13,27, 0,-1.2,1.5], full, [8.8,4,9.4, 0,-1,0]], ['Exterior', [24,8,27, 0,-1.4,1.5], { mode: 'none' }, [8.6,0,16.5, 1.5,-3.6,6]], ['Beam view', [0,0,37, 0,0,0], { mode: 'z', z: .5 }, [0,0,21.6, 0,-1.2,0]],
  ['Side section', [37,1.6,0, 0,-.6,0], { mode: 'x', x: 0 }, [8.8,3,1.35, 0,.2,1.35]], ['Muon chambers', [14,9,20, 0,0,5], full, [8.8,4,10.2, 0,0,6]], ['Calorimeters', [6.4,4.2,8.6, 0,.2,1.9], full, [8.8,3,6.6, 0,.3,2, 40]],
  ['Tracker', [2.6,1.7,3.4, 0,.1,.75], full, [8.8,3,3.2, 0,.1,.6, 17]], ['Coil and yoke', [10,6.2,8.2, 2.2,2.2,1.5], full, [8.8,4,4.05, 1.5,2.5,1]],
];
/* [system, radius, z, size (m), fixed azimuth] */
const labels = [
  ['pixel',.13,.16,.42],['tib',.44,.45,1.1],['tob',.95,.7,2.3],['tec',.75,2.0,2.3],['eb',1.5,1.6,4.2],['ee',1.0,3.35,3.2],['hb',2.35,1.0,6],['he',1.7,4.7,5.5],['hf',1.0,12.2,7],
  ['ho',4.0,-.6,4.5],['sol',3.35,4.6,9],['yb',5.66,1.2,14],['ye',4.6,7.6,15],['dt',6.18,4.2,13],['csc',5.2,8.3,13],['rpc',4.6,7.25,8],['gem',1.85,5.69,2.6],['shield',1.0,16.5,8],['beam',.0225,1.2,.3],['support',7.6,3,9,-100],
];
const dims = [ // [end A, end B, text]
  [[7.9,FLOOR+.05,-10.8],[7.9,FLOOR+.05,10.8],'Length 21.6 m'], [[0,-7.5,14.5],[0,7.5,14.5],'Diameter 15 m'], [[-3.3,7.75,-6.25],[-3.3,7.75,6.25],'Solenoid coil 12.5 m'],
];
/* Label positions on the outside, when nothing is cut: [radius, azimuth, z] */
const outer = { yb: [7.0,PI/2-.55,2.69], ye: [6.96,PI/3,8.8], dt: [7.37,PI/6,5.3], hf: [2.2,1.2,13], shield: [1.79,1.2,20.5], csc: [5.3,.9,10.5], rpc: [6.0,.3,10.64] };
/* z range of each part and label azimuth, for cross cuts */
const extent = { pixel: [-.27,.27], tib: [-1.05,1.05], tob: [-1.1,1.1], tec: [1.31,2.68], eb: [-2.7,2.7], ee: [3.0,3.65], hb: [-3.5,3.5], he: [3.98,5.53], hf: [11.15,12.8], ho: [-6.5,6.5], sol: [-6.19,6.19], yb: [-6.6,6.6], ye: [6.35,10.8], dt: [-6.5,6.5], csc: [5.87,10.48], rpc: [-6.5,10.63], gem: [5.67,5.7], shield: [13.1,21.7] };
const phiZ = { dt: PI/6, yb: 2*PI/3, rpc: .1 };

/* One quarter of the floor plan. It repeats in -x and -z */
const POST = 2.7, near = z => POST*Math.round(z/POST);
const walk = {
  mirror: true, floor: FLOOR, decks: DECKS, floorArea: [-10.5, 10.5, -26.2, 26.2], deckArea: [GAL.x0, GAL.x1, -GAL.z, GAL.z],
  solids: [['support',2.55,5.2,0,6.63], ['dt',0,2.55,0,6.61], ['support',2.0,5.7,7.17,8.1], ['support',2.0,5.7,8.4,9.25], ['support',2.0,5.7,9.6,11.0], ['support',0,2.4,10.99,13.95],
    ['shield',0,1.5,15.05,15.75], ['shield',0,1.5,16.65,17.35], ['shield',0,1.5,18.85,19.55], ['shield',0,1.5,20.65,21.35], ['cavern',0,2.6,22.9,25.9]],
  block: (x, z, r) => abs(z) < GAL.z+.1+r && abs(z-near(z)) < .08+r && [GAL.x1+.08, GAL.x2-.08].some(p => abs(abs(x)-p) < .08+r), // gallery posts
  bay: z => POST*(Math.floor(z/POST)+.5),
};

/* Seen from outside, hide the galleries, the tunnel ends and the last shielding between the camera and the detector */
function frame(camera, walking) {
  for (const [sx, A] of SYS.support.gal) { const v = walking || camera.position.x*sx < GAL.x0-.3; A.forEach(m => m.visible = v); }
  for (const [d, m] of SYS.cavern.plug) m.visible = walking || camera.position.z*d < 12;
}

export const config = {
  id: 'CMS', views, labels, dims, outer, extent, phiZ, walk, frame,
  groups: [['trk','Tracker'],['cal','Calorimeters'],['mag','Magnet and yoke'],['mu','Muon chambers'],['inf','Beam line and structure']],
  cut: { mode: 'wedge', a: 0, w: 90, z0: -14.4, x: 0, z: 0 }, bounds: { x: [-7.5, 7.5], z: [-14.4, 14.4] },
};
