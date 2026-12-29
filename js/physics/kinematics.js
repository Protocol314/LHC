// Energy, momentum and speed of one proton, and what a ring makes of them. Units: GeV, GeV/c, T, Hz, m. No page and no 3D code in js/physics
import { C } from '../ring.js';
import { SPS, PS, BOOSTER } from '../survey.js';

export const MASS = .9382720813, LIGHT = 299792458;   // rest energy of the proton (GeV), speed of light (m/s)
/** Circumference and bending radius of the main dipoles (m). The radius is that of the bend itself, not of the whole ring */
export const RINGS = {
  booster: { circumferenceM: BOOSTER.L, bendingRadiusM: 8.239 }, ps: { circumferenceM: PS.L, bendingRadiusM: 70.08 },
  sps: { circumferenceM: SPS.L, bendingRadiusM: 741.3 }, lhc: { circumferenceM: C, bendingRadiusM: 2803.98 },
};

export function fromKinetic(T) {
  if (!Number.isFinite(T) || T < 0) throw new RangeError(`kineticGeV: ${T}`);
  const E = T+MASS, p = Math.sqrt(T*(T+2*MASS)); return { kineticGeV: T, totalGeV: E, momentumGeVc: p, beta: p/E };
}
export function fromTotal(E) {
  if (!Number.isFinite(E) || E < MASS) throw new RangeError(`totalGeV: ${E}`);
  return fromKinetic(E-MASS);
}
/** Turns per second and dipole field. Outside a ring neither exists, which is not the same as zero */
export function ringReadings(k, ring) {
  if (!ring) return { turnsHz: null, fieldT: null };
  const { circumferenceM: L, bendingRadiusM: rho } = ring;
  if (!(Number.isFinite(L) && L > 0 && Number.isFinite(rho) && rho > 0)) throw new RangeError('ring geometry');
  return { turnsHz: k.beta*LIGHT/L, fieldT: k.momentumGeVc/(.299792458*rho) };
}
/** Smooth step from a to b */
export const smooth = (x, a = 0, b = 1) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
export function checkStep(stageIndex, t) {
  if (!Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex > 4) throw new RangeError(`stageIndex: ${stageIndex}`);
  if (!Number.isFinite(t) || t < 0 || t > 1) throw new RangeError(`t: ${t}`);
}
