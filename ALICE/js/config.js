// What the shared code needs to know about ALICE: groups, cuts, views, labels and where one can walk
import { PI, abs } from '../../shared/js/util.js';
import { SYS } from '../../shared/js/systems.js';
import { FLOOR, PITZ, DECKS, GAL } from './dims.js';

const Z0 = -19.6, full = { mode: 'wedge', a: 10, w: 80, z0: Z0 }; // 10 and 90 degrees are the middle of a sector
/* name, orbit camera (position, target), cut, eye-level stop (x, level, z, target, field of view) */
const views = [
  ['Overview', [23,18.5,8.5, 0,-1.6,-4.4], full, [8.5,3,8.6, 0,-1.2,-2]], ['Exterior', [31,12,-25, 0,-1,-4], { mode: 'none' }, [8.8,0,-17.2, -1,-2.2,-8]], ['Beam view', [0,0,27, 0,0,0], { mode: 'z', z: .5 }, [0,0,13.6, 0,-.9,0]],
  ['Side section', [38,1.2,-5.4, 0,-.7,-5.4], { mode: 'x', x: 0 }, [8.5,1,-3.4, 0,0,-3.4]], ['Muon arm', [14,8,-20, 0,-.5,-10.2], full, [8.5,2,-16.6, 0,-.3,-10]], ['Central detectors', [9.4,6.2,8.4, 0,.5,.3], full, [8.5,2,5.4, 0,.3,.4]],
  ['Inner tracker', [1.25,.85,1.35, 0,.02,-.12], full, [8.5,2,2.4, 0,.1,0, 14]], ['Calorimeters', [12.5,3.4,7.5, 0,-.3,.3], { mode: 'x', x: 0 }, [8.5,2,3.6, 0,-.2,.2]],
];
/* [system, radius, z, size (m), fixed azimuth, cuts in which it is shown] */
const labels = [
  ['its',.392,.45,1.0],['mft',.13,-.531,.4],['tpc',1.7,1.35,5],['fit',.55,3.2,1.6],['trd',3.3,1.9,7],['tof',3.85,-1.7,7],['frame',4.12,3.4,7],['hmpid',4.9,.4,5,9,['wedge','z']],['emcal',4.42,1.4,8],['phos',4.7,.2,6,-91,['x','z']],
  ['l3',7.4,3.0,16],['abs',.45,-3.2,5],['sab',.32,-15.3,8],['dip',3.2,-9.6,11],['mch',1.45,-13.1,9],['filter',2.2,-15.2,8],['mid',2.4,-17.0,8],['conc',2.6,11,10],['comp',.42,10.4,4],['beam',.019,.38,.3],['support',7.3,-14,9,-100],
];
const dims = [ // [end A, end B, text]
  [[6.2,FLOOR+.05,-18.8],[6.2,FLOOR+.05,7.3],'Length 26 m'], [[4.2,-8.2,-7.42],[4.2,7.6,-7.42],'Height 15.8 m'], [[-5.7,8.3,-7.1],[-5.7,8.3,7.1],'Magnet 14.3 m'],
];
/* Label positions on the outside, when nothing is cut: [radius, azimuth, z] */
const outer = { l3: [7.7,PI/4,1.5], dip: [3.9,.55,-10], filter: [3.6,.8,-15.3], mid: [3.4,.75,-17.25], mch: [3.0,.95,-13.6], sab: [1.4,.7,-18.5], conc: [4.6,.6,11] };
/* z range of each part and label azimuth, for cross cuts */
const extent = { its: [-.73,.73], mft: [-.78,-.46], tpc: [-2.5,2.5], fit: [3.18,3.4], trd: [-3.5,3.5], tof: [-3.7,3.7], frame: [-3.76,3.76], hmpid: [-2.2,2.2], emcal: [-3.4,3.4], phos: [-.63,.63], l3: [-7.1,7.1], abs: [-4.98,-.92], sab: [-18.8,-5.06], dip: [-12.4,-7.5], mch: [-14.5,-5.2], filter: [-15.85,-14.66], mid: [-17.2,-16.03], conc: [7.46,17.8], comp: [9.2,12.2] };
const phiZ = { emcal: 2.2, hmpid: .17, phos: -PI/2, frame: 1.4, tof: .95, trd: .7, its: 2.4, dip: .7 };

/* The floor plan repeats in -x */
const walk = {
  mirror: 'x', floor: FLOOR, decks: DECKS, floorArea: [-10.5, 10.5, -18.8, 16.6], deckArea: [GAL.x0, GAL.x1, GAL.z0, GAL.z1],
  solids: [['cavern',0,5.2,-PITZ,PITZ], ['l3',0,6.3,-7.15,7.15], ['support',0,3.70,-12.86,-PITZ], ['support',2.3,3.3,-16.02,-12.86], ['mid',2.85,3.15,-16.2,-16.04], ['mid',2.85,3.15,-17.2,-17.04], ['sab',0,1.2,-18.8,-18.01],
    ['conc',2.35,3.95,7.45,16.9], ['comp',.25,.45,9.44,11.94]],
  block: (x, z, r) => { const i = Math.round((z-GAL.z0)/GAL.bay), p = GAL.z0+i*GAL.bay; return i >= 0 && p < GAL.z1+.1 && abs(z-p) < .06+r && [GAL.x1+.06, GAL.x2-.06].some(q => abs(abs(x)-q) < .06+r); }, // walkway posts
  bay: z => GAL.z0+GAL.bay*(Math.floor((z-GAL.z0)/GAL.bay)+.5),
};

/* Seen from outside, hide the walkway or the tunnel between the camera and the detector */
function frame(camera, walking) {
  for (const [sx, A] of SYS.support.gal) { const v = walking || camera.position.x*sx < GAL.x0-.3; A.forEach(m => m.visible = v); }
  for (const m of SYS.cavern.tunnel) m.visible = walking || camera.position.z > -12;
}

export const config = {
  id: 'ALICE', views, labels, dims, outer, extent, phiZ, walk, frame, oneSided: true,
  groups: [['trk','Tracking and trigger'],['pid','Particle identification'],['cal','Calorimeters'],['mu','Muon arm'],['mag','Magnets'],['inf','Beam line and structure']],
  cut: { mode: 'wedge', a: 10, w: 80, z0: Z0, x: 0, z: 0 }, bounds: { x: [-8, 8], z: [Z0, 18] },
};
