// One fill of the LHC, as numbers: which slots of the two beams hold a bunch, and the energy, speed and field that belong to it
import { C, POINT } from '../ring.js';
import { RINGS, fromTotal, ringReadings, smooth, checkStep } from './kinematics.js';
import { SLOTS, SLOT, mod, occupancy, count } from './slots.js';

/** A pattern made up for teaching: 17 trains of 144 bunches and a short one of 12 per beam, 2,460 in all. The LHC reached this number in 2025 with 20 injections in another pattern.
    Slots are numbered in the direction the beam moves. dumpPhase: path position of slot 0 when the dump begins */
export const PROFILE = { id: 'teaching-2460-v1', bunches: 2460, injections: 18, dumpPhase: 0,
  trains: [...Array.from({ length: 17 }, (_, r) => Array.from({ length: 144 }, (_, n) => 190*r+43*Math.floor(n/36)+n%36)), Array.from({ length: 12 }, (_, n) => 3230+n)] };
export const E0 = 450, E1 = 6800, EVENTS = 2*PROFILE.trains.length, AFTER = 900;   // total energy (GeV) at injection and in collision, injections of both beams, metres of dump line shown after the last bunch
occupancy(PROFILE.trains.flat());                     // throws if two bunches share a slot

/** Metres a slot still has to go until the exit at Point 6 */
export const toExit = (s, dir, exit = POINT(6)) => mod(dir*(exit-s), C);
/* The beams after k injections, beam 1 first */
const filled = Array.from({ length: EVENTS+1 }, (_, k) => [Math.ceil(k/2), Math.floor(k/2)].map(n => occupancy(PROFILE.trains.slice(0, n).flat())));
const none = [new Uint8Array(SLOTS), new Uint8Array(SLOTS)], left = [1, -1].map(dir => Float64Array.from({ length: SLOTS }, (_, n) => toExit(dir*(PROFILE.dumpPhase+n*SLOT), dir)));
export const FULL = filled[EVENTS];

/** Injections done at time t of the first stage. The k-th one comes at k/37 */
export const injected = t => { let k = Math.min(EVENTS, Math.floor(t*(EVENTS+1))); while (k < EVENTS && t >= (k+1)/(EVENTS+1)) k++; while (k > 0 && t < k/(EVENTS+1)) k--; return k; };
/** Metres of beam that have passed the exit at time t of the dump */
export const gone = t => t*(C+AFTER);
/** Slots of both beams, for the pictures. Shared arrays: read only. key changes whenever a slot does */
export function slotsAt(stageIndex, t) {
  if (stageIndex === 0) { const k = injected(t); return { key: `i${k}`, slots: filled[k] }; }
  if (stageIndex < 3) return { key: `i${EVENTS}`, slots: FULL };
  const g = gone(t); if (stageIndex === 4 || g >= C) return { key: 'i0', slots: none }; if (!g) return { key: `i${EVENTS}`, slots: FULL };
  return { key: `d${t}`, slots: FULL.map((full, b) => full.map((v, n) => v && left[b][n] >= g ? 1 : 0)) };
}
const nothing = { kineticGeV: null, totalGeV: null, momentumGeVc: null, beta: null, turnsHz: null }, field = E => ringReadings(fromTotal(E), RINGS.lhc).fieldT;
/** State in stage 0 to 4 (injection, ramp, collisions, dump, ramp down), t = 0..1 of the way through. With an empty ring the values are settings of the machine */
export function sampleFill(stageIndex, t) {
  checkStep(stageIndex, t); const slotsByBeam = slotsAt(stageIndex, t).slots.map(s => s.slice()), bunchesByBeam = slotsByBeam.map(count), empty = !bunchesByBeam[0] && !bunchesByBeam[1];
  const o = { mode: 'fill', stageIndex, t, segmentId: 'lhc', species: 'p', betaApproximate: false, profileId: PROFILE.id, bunchesByBeam, slotsByBeam, quantityContext: empty ? 'setpoint' : 'beam' };
  if (stageIndex === 4) return { ...o, ...nothing, fieldT: field(E1)+(field(E0)-field(E1))*smooth(t) };
  if (stageIndex === 3 && empty) return { ...o, ...nothing, fieldT: field(E1) };
  const k = fromTotal(stageIndex === 0 ? E0 : stageIndex === 1 ? E0+(E1-E0)*smooth(t) : E1); return { ...o, ...k, ...ringReadings(k, RINGS.lhc) };
}
