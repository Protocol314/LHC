// The five steps of a simulation as numbers, for the table next to the curves. Everything comes from js/physics
import { sampleChain } from './physics/chain.js';
import { sampleFill } from './physics/fill.js';

/** mode 'fill': total energy E, bunches of beam 1 and beam 2. mode 'chain': kinetic energy T, bunches of the shot, null for the long pulse in Linac4.
    An energy of null means that there is no beam, or for E that it is not given for ions */
export const tableOf = mode => [0, 1, 2, 3, 4].map(i => {
  const chain = mode === 'chain', ends = [0, 1].map(t => chain ? sampleChain(i, t) : sampleFill(i, t));
  return { stageIndex: i, energy: ends.map(o => chain ? o.kineticGeV : o.totalGeV), bunches: ends.map(o => chain ? o.bunches : o.bunchesByBeam) };
});
