// Mass and directions from the energies and momenta of two particles, with c = 1. No page elements and no Three.js here, so the tests use the same functions
/** Sums of energy and momentum, the square of the mass and the mass itself. a, b: { energyGeV, pGeVc: [x, y, z] } */
export function pairSums(a, b) {
  const all = [a.energyGeV, ...a.pGeVc, b.energyGeV, ...b.pGeVc]; if (all.length !== 8 || !all.every(Number.isFinite)) throw new RangeError('energy and momentum have to be finite numbers');
  const energy = a.energyGeV+b.energyGeV, momentum = a.pGeVc.map((v, i) => v+b.pGeVc[i]), square = energy*energy-momentum.reduce((s, v) => s+v*v, 0);
  if (!(square >= 0)) throw new RangeError(`the square of the mass is negative: ${square}`); return { energy, momentum, square, mass: Math.sqrt(square) };
}
/** Invariant mass in GeV */
export const pairMass = (a, b) => pairSums(a, b).mass;
/** Unit vector along a momentum */
export function direction(p) { const n = Math.hypot(...p); if (p.length !== 3 || !Number.isFinite(n) || !n) throw new RangeError('a momentum of zero has no direction'); return p.map(v => v/n); }
