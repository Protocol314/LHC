// Moments worth stopping at: the splitting of bunches in the PS, and the arrival of batches in the SPS. Worked out from js/physics/chain.js, no times are typed in
import { sampleChain } from '../physics/chain.js';

const N = 1000, steady = o => o.split.every(v => v < .001 || v > .999);
/* First moment in (a, b] at which test holds, when it does not hold at a */
function edge(i, shot, a, b, test) { for (let k = 0; k < 40; k++) { const m = (a+b)/2; if (test(sampleChain(i, m, shot))) b = m; else a = m; } return b; }
/* Longest stretch of a step in which test holds: [begin, end] */
function stretch(i, shot, test) {
  let from = null, best = null; const close = to => { if (from !== null && (!best || to-from > best[1]-best[0])) best = [from, to]; from = null; };
  for (let k = 0, was = false; k < N; k++) { const t = k/N, is = test(sampleChain(i, t, shot)); if (is && !was) from = k ? edge(i, shot, t-1/N, t, test) : 0; if (!is && was) close(edge(i, shot, t-1/N, t, o => !test(o))); was = is; if (k === N-1 && is) close(t); }
  return best;
}
/** Middle of the longest stretch of a step in which test holds, as t */
export const middleOf = (i, shot, test) => { const [a, b] = stretch(i, shot, test); return (a+b)/2; };
function find(shot) {
  const o = [];
  for (const n of [3, 9, 18, 36]) { const [a, b] = stretch(2, shot, s => s.segmentId === 'ps' && s.bunches === n && steady(s)); o.push({ id: `ps-${n}`, machineId: 'ps', stageIndex: 2, t: (a+b)/2, bunches: n, core: true }); }
  // right after a batch has arrived, before the next one comes or the energy rises
  for (const n of [36, 72, 108, 144]) { const low = s => s.segmentId === 'sps' && s.bunches === n && s.kineticGeV < 25.081, [a, b] = stretch(3, shot, low); o.push({ id: `sps-${n}`, machineId: 'sps', stageIndex: 3, t: (a+b)/2, bunches: n, core: true }); }
  const [a, b] = stretch(3, shot, s => s.segmentId === 'sps' && s.totalGeV > 449.9999); o.push({ id: 'sps-450', machineId: 'sps', stageIndex: 3, t: (a+b)/2, bunches: 144, core: false }); return o;
}
const found = [];
/** Stops for shot 0 or 1 in the order of time */
export const stops = shot => found[shot] ??= find(shot).map(Object.freeze);
/** Is a splitting going on? */
export const splitting = o => o.stageIndex === 2 && o.segmentId === 'ps' && !steady(o);
/** Index of the last stop that is not later than this state, or -1 */
export const stopAt = (o, list) => list.findLastIndex(s => o.stageIndex > s.stageIndex || o.stageIndex === s.stageIndex && o.t >= s.t-1e-9);
