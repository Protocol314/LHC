// One shot of protons on its way through the injectors, as numbers. Everything follows from the distance the first bunch has covered
import { MASS, RINGS, fromKinetic, ringReadings, smooth, checkStep } from './kinematics.js';
import { TRAIN } from './slots.js';
import { LINAC4, SPS } from '../survey.js';
import { legs, distance, late, BATCH, LT_LENGTH } from './paths.js';

export const PER_SHOT = 144;
export const TOP = 450-MASS;                          // kinetic energy at the end of the SPS (GeV): 450 GeV in total
const route = shot => ['booster', 'btp', 'ps', 'tt10', 'sps', shot ? 'ti8' : 'ti2', 'lhc'];
/** Kinetic energy z metres into Linac4 (GeV): source, radio-frequency quadrupole, chopper line, and the three kinds of tanks */
export const linac = z => z < 3 ? .000045 : z < 6 ? .000045+(.003-.000045)*(z-3)/3 : z < 9.9 ? .003 : z < 28.8 ? .003+.047*(z-9.9)/18.9 : z < 54 ? .05+.053*(z-28.8)/25.2 : .103+.057*Math.min(1, (z-54)/22.33);
/** Machine or line at a distance (m, from the entrance of the Booster). A border belongs to what comes next */
export const segmentAt = (d, shot) => route(shot).findLast(id => d >= legs[shot][id].start) ?? 'booster';
/** How many of the 144 bunches are in the LHC when the first one has covered d metres */
export const enteredAt = (d, shot) => { const start = legs[shot].lhc.start; let n = 0; for (const off of TRAIN) if (d >= start+off) n++; else break; return n; };
/** Head and tail of the pulse in Linac4 and the line behind it, metres from the source */
export const pulse = t => { const long = LINAC4.L+LT_LENGTH; return { head: Math.min(long, long*smooth(t, 0, .56)*1.0001), tail: long*smooth(t, .93, 1), long }; };

const splitAt = t => [smooth(t, .3, .44), smooth(t, .72, .8), smooth(t, .84, .92)];
function kinetic(i, t, d, g) {
  if (i === 1) return .16+1.84*smooth(t, .2, .86);
  if (i === 2) return 2+.5*smooth(t, .16, .28)+22.58*smooth(t, .46, .7);
  if (i === 4) return TOP;
  const ready = g.sps.start+late(3)+BATCH, leave = g.sps.start+g.sps.long, q = Math.min(1, Math.max(0, (d-ready)/(leave-ready-600)));
  return q === 1 ? TOP : 25.08+(TOP-25.08)*.5*(1-Math.cos(Math.PI*q));
}
/** State in step 0 to 4, t = 0..1 of the way through. shot: 0 for beam 1 through TI 2, 1 for beam 2 through TI 8. What does not apply is null */
export function sampleChain(stageIndex, t, shot = 0) {
  checkStep(stageIndex, t); if (shot !== 0 && shot !== 1) throw new RangeError(`shot: ${shot}`);
  const g = legs[shot], base = { mode: 'chain', stageIndex, t, shot, quantityContext: 'beam', arrival: 'before', enteredLhc: 0 };
  if (stageIndex === 0) {
    // H- ions, two electrons on every proton. Their total energy and momentum are not given, the speed uses the mass of the proton
    const { head, long } = pulse(t), T = linac(Math.min(LINAC4.L, head));
    return { ...base, segmentId: head < LINAC4.L ? 'linac4' : 'lt', headDistanceM: head-long, split: [0, 0, 0], bunches: null, species: 'H-', betaApproximate: true, kineticGeV: T, totalGeV: null, momentumGeVc: null, beta: fromKinetic(T).beta, turnsHz: null, fieldT: null };
  }
  const d = distance(stageIndex, t, shot), segmentId = segmentAt(d, shot), split = stageIndex > 2 ? [1, 1, 1] : stageIndex === 2 ? splitAt(t) : [0, 0, 0], k = fromKinetic(kinetic(stageIndex, t, d, g));
  let bunches = 3; if (stageIndex === 2) bunches = 3*(split[0] > .5 ? 3 : 1)*(split[1] > .5 ? 2 : 1)*(split[2] > .5 ? 2 : 1);
  if (stageIndex > 2) { bunches = 36; for (let j = 1; j < 4; j++) if (stageIndex === 4 || d-late(j) > g.sps.start+20) bunches += 36; }  // 20 m into the ring a batch counts as arrived
  const enteredLhc = stageIndex === 4 ? enteredAt(d, shot) : 0;
  return { ...base, segmentId, headDistanceM: d, split, bunches, enteredLhc, arrival: !enteredLhc ? 'before' : enteredLhc === PER_SHOT ? 'complete' : 'partial', species: 'p', betaApproximate: false, ...k, ...ringReadings(k, RINGS[segmentId]) };
}
