// What the shared code needs to know about LHCb: groups, cuts, views, labels and where one can walk
import { PI, abs } from '../../shared/js/util.js';
import { SYS } from '../../shared/js/systems.js';
import { FLOOR, DECKS, GAL } from './dims.js';

const full = { mode: 'wedge', a: 0, w: 90, z0: -1 };
/* name, orbit camera (position, target), cut, eye-level stop (x, level, z, target, field of view) */
const views = [
  ['Overview', [21,13,-5.5, 0,-1.2,9.4], full, [9.05,3,4.2, 0,-.4,10.5]], ['Exterior', [25,11,25, 0,-1,9.5], { mode: 'none' }, [9.05,3,17.8, 0,-.6,9]], ['Beam view', [0,0,34, 0,0,0], { mode: 'z', z: 13 }, [0,0,18.6, 0,-.9,0]],
  ['Side section', [29,1,9.7, 0,-.4,9.7], { mode: 'x', x: 0 }, [9.05,2,9.8, 0,0,9.8]], ['Vertex locator', [1.55,1.0,-1.15, 0,0,.22], full, [9.05,2,3.6, 0,0,.3, 14]], ['Magnet and trackers', [11.5,7.2,-1.2, 0,-.2,5.6], full, [9.05,3,3.9, 0,0,5.6]],
  ['RICH 2', [6.2,5.0,4.6, .5,-.3,10.7], full, [9.05,2,9.2, 0,0,10.6]], ['Calorimeters and muons', [13.5,7.6,7.6, 0,-.4,15.8], { ...full, z0: 11.9 }, [9.05,3,12.0, 0,-.4,16.4]],
];
/* [system, radius, z, size (m), fixed azimuth, cuts in which it is shown] */
const labels = [
  ['velo',.09,.45,.8],['tank',.52,-.2,2],['rich1',1.9,1.5,5],['ut',.9,2.485,3],['dip',3.4,5.2,11],['scifi',2.3,8.6,7],['rich2',3.0,10.7,8],['nsh',2.4,12.1,5],['ecal',2.9,12.9,8],['hcal',3.2,14.3,8],
  ['muon',4.3,17.67,10],['mfil',4.6,16.9,10],['comp',.3,20.8,3],['beam',.14,14.9,5],['conc',3.2,.7,8,PI/2,['wedge','x']],['support',6.9,16,14,PI/2,['wedge','x']],
];
const dims = [ // [end A, end B, text]
  [[6.4,FLOOR+.05,-.9],[6.4,FLOOR+.05,19.9],'Length 21 m'], [[6.35,-5,20],[6.35,5,20],'Height 10 m'], [[-5.5,4.35,3.0],[5.5,4.35,3.0],'Magnet 11 m'],
];
/* Label positions on the outside, when nothing is cut: [radius, azimuth, z] */
const outer = { dip: [4.6,PI/4,5], scifi: [4.2,.65,8.6], rich2: [4.6,.7,10.6], nsh: [4.6,.6,12.1], ecal: [4.3,.6,12.9], hcal: [4.6,.6,14.3], muon: [6.2,.6,18.87], mfil: [5.9,.5,17.07] };
/* z range of each part and label azimuth, for cross cuts */
const extent = { velo: [-.35,.78], tank: [-.87,.96], rich1: [.97,2.61], ut: [2.27,2.7], dip: [2.8,7.8], scifi: [7.7,9.5], rich2: [9.4,11.92], nsh: [11.93,12.29], ecal: [12.52,13.34], hcal: [13.39,15.05], muon: [15.1,19.05], mfil: [15.47,19.86], comp: [20.3,21.3] };
const phiZ = { ecal: .9, hcal: .9, muon: .8, mfil: .6, dip: .6, scifi: .8, rich2: .7 };

/* The floor plan repeats in -x */
const walk = {
  mirror: 'x', floor: FLOOR, decks: DECKS, floorArea: [-13, 13, 3.4, 19.3], deckArea: [GAL.x0, GAL.x1, GAL.z0, GAL.z1],
  solids: [['dip',0,5.5,3.1,7.0], ['conc',0,5,7.14,11.87], ['support',3.85,4.15,12.02,12.2], ['hcal',0,4.25,12.52,15.05], ['mfil',0,5.7,15.469,16.269], ['mfil',0,5.7,16.669,17.469], ['mfil',0,5.7,17.869,18.669], ['mfil',0,3.6,19.07,19.86],
    ...[15.27,16.47,17.67,18.87].map(z => ['support',0,3.7,z-.09,z+.09]), ['support',6.57,7.17,11.9,12.5], ['support',7.8,8.4,14.1,14.7], ['support',6.57,7.17,18.8,19.4]],
  block: (x, z, r) => { const i = Math.round((z-GAL.z0)/GAL.bay), p = GAL.z0+i*GAL.bay; return i >= 0 && p < GAL.z1+.1 && abs(z-p) < .06+r && [GAL.x1+.06, GAL.x2-.06].some(q => abs(abs(x)-q) < .06+r); }, // walkway posts
  bay: z => GAL.z0+GAL.bay*(Math.floor((z-GAL.z0)/GAL.bay)+.5),
};

/* Seen from outside, hide the walkway, tunnel or shaft between the camera and the detector */
function frame(camera, walking) {
  for (const [sx, A] of SYS.support.gal) { const v = walking || camera.position.x*sx < GAL.x0-.3; A.forEach(m => m.visible = v); }
  for (const m of SYS.cavern.tunnel) m.visible = walking || camera.position.z > 6;
  for (const m of SYS.cavern.exit) m.visible = walking || camera.position.z < 20;
  for (const m of SYS.cavern.shaft) m.visible = walking || camera.position.x < 14;
}

export const config = {
  id: 'LHCb', views, labels, dims, outer, extent, phiZ, walk, frame, oneSided: true,
  groups: [['trk','Tracking'],['pid','Particle identification'],['cal','Calorimeters'],['muo','Muon system'],['mag','Magnets'],['inf','Beam line and structure']],
  cut: { mode: 'wedge', a: 0, w: 90, z0: -1, x: 0, z: 0 }, bounds: { x: [-6, 6], z: [-1, 20] },
};
