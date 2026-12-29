// The guided tour: six steps with places, moments and texts. No page and no 3D code. The moments are looked up in the simulation, no times are typed in
import { stops, middleOf } from './injectors/stops.js';

const once = make => { let v; return () => v ??= make(); };
/* A moment of the injector chain, found by what is going on there */
const shot = (stageIndex, test) => once(() => ({ mode: 'chain', stageIndex, t: middleOf(stageIndex, 0, test), shot: 0 }));
const stop = id => once(() => { const s = stops(0).find(x => x.id === id); return { mode: 'chain', stageIndex: s.stageIndex, t: s.t, shot: 0 }; });
const fill = (stageIndex, t) => () => ({ mode: 'fill', stageIndex, t });
const LINE = ['linac4', 'lt', 'booster'];
/** at: key and number for the name of the moment. seek: gives the moment. The view is a place (key), a stop on a line (key, stop), or a map with these machines and lines.
    A step with one moment shows no buttons for moments. circle: compare the ring with a circle.
    values: readings shown in the card. 0 and 1 are the two energies (T and E in the chain), 2 bunches, 3 turns per second, 4 dipole field, 5 speed */
export const GUIDE = [
  { id: 'shape', circle: true, moments: [{ seek: fill(0, 0), key: 'above' }] },
  { id: 'source', values: [0, 2], moments: [
    { at: 'linac4', seek: shot(0, o => o.segmentId === 'linac4'), map: LINE, key: 'linac4' },
    { at: 'foil', seek: shot(0, o => o.segmentId === 'lt'), map: LINE, key: 'booster' },
    { at: 'booster', seek: shot(1, o => o.segmentId === 'booster' && o.kineticGeV > 1.9999), map: LINE, key: 'booster' }] },
  { id: 'bunches', values: [0, 2], moments: [3, 9, 18, 36].map(n => ({ at: 'ps', n, seek: stop(`ps-${n}`), map: ['ps'], key: 'ps' })).concat([36, 72, 108, 144].map(n => ({ at: 'batches', n, seek: stop(`sps-${n}`), map: ['sps'], key: 'sps' }))) },
  { id: 'transfer', values: [1, 3], moments: [
    { at: 'sps', seek: stop('sps-450'), map: ['sps'], key: 'sps' },
    { at: 'line', seek: shot(4, o => o.segmentId === 'ti2'), map: ['ti2', 'sps'], key: 'ti2' },
    { at: 'lhc', seek: shot(4, o => o.arrival === 'complete'), key: 'ring' }] },
  { id: 'ramp', values: [0, 5, 4], moments: [{ at: 'low', seek: fill(1, 0), key: 'point4' }, { at: 'high', seek: fill(1, 1), key: 'point4' }] },
  { id: 'last', moments: [{ at: 'atlas', seek: fill(2, .5), key: 'atlas' }, { at: 'lhcb', seek: fill(2, .5), key: 'lhcb' }, { at: 'dump', seek: fill(3, .5), key: 'point6' }] },
];
/** Progress in the tour. It is independent of playing and of following the beam. show(step, moment) is called exactly once per command */
export function progress(show) {
  const o = { step: -1, moment: 0, get open() { return o.step >= 0; } }, put = (step, moment) => { o.step = step; o.moment = moment; show(GUIDE[step], GUIDE[step].moments[moment]); };
  return Object.assign(o, {
    start: () => put(0, 0), next: () => { if (o.open && o.step < GUIDE.length-1) put(o.step+1, 0); }, back: () => { if (o.step > 0) put(o.step-1, 0); }, again: () => { if (o.open) put(o.step, o.moment); },
    go: moment => { if (o.open && GUIDE[o.step].moments[moment]) put(o.step, moment); }, end: () => { o.step = -1; o.moment = 0; },
  });
}
