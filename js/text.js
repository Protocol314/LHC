// Everything the visitor can select: the eight points and the views. Their names and descriptions are in shared/locales, place.<key>
import { flatten } from '../shared/js/i18n.js';
import { evidence } from '../shared/js/evidence.js';
import en from '../shared/locales/en/ring.js';
import { CATALOG, register } from './experiments/catalog.js';

export const PAGES = { atlas: 'ATLAS/', alice: 'ALICE/', cms: 'CMS/', lhcb: 'LHCb/' };
/** Second places of interest at a point, without a label of their own on the ring */
export const EXTRA = ['inject2', 'dump', 'inject8'];
/** The machines before the LHC, in the order the protons pass them */
export const INJECTORS = ['linac4', 'booster', 'ps', 'sps'];
/** Shafts, caverns and buildings of each point, and the place in the list they belong to */
export const SITE_OF = { site1: 'atlas', site2: 'alice', site3: 'point3', site4: 'point4', site5: 'cms', site6: 'point6', site7: 'point7', site8: 'lhcb' };
/** Other views of the same place, offered below its description: [place, key of the text go.<key>] */
export const ALSO = { sps: [['cavities', 'cavities']], cavities: [['sps', 'magnets']], injectors: [['tt10', 'tt10'], ['ti2', 'ti2'], ['ti8', 'ti8'], ['ions', 'ions'], ['areas', 'areas']], tt10: [['injectors', 'injectors']], ti2: [['inject2', 'onToLhc'], ['injectors', 'injectors']], ti8: [['inject8', 'onToLhc'], ['injectors', 'injectors']],
  inject2: [['ti2', 'seeTi2']], inject8: [['ti8', 'seeTi8']], ions: [['injectors', 'injectors']], areas: [['meyrin', 'aroundPs'], ['injectors', 'back']], meyrin: [['areas', 'aroundSps'], ['injectors', 'back']], detectors: [['ring', 'ring']] };
for (const [site, key] of Object.entries(SITE_OF)) { ALSO[key] = [[site, 'shafts']]; ALSO[site] = [[key, 'beams']]; }
export const DETECTORS = ['atlas', 'alice', 'cms', 'lhcb'];
/** Where the facts of a place come from: { row: record in shared/js/evidence.js } */
export const PROOF = {
  ring: { 0: 'lhc.circumference', 2: 'lhc.dipoles', 3: 'lhc.designEnergy', 4: 'run3.beamEnergy', 5: 'run3.collisionEnergy' }, tunnel: { 0: 'lhc.dipoleLength' }, atlas: { 2: 'atlas.depth' }, site1: { 2: 'site1.ground' },
  cavities: { 0: 'sps.frequency', 2: 'sps.sectionLength' }, ps: { 3: 'ps.tunnelWidth' }, booster: { 3: 'booster.tunnelWidth' },
};
/** Key and point number (0: not a point) */
export const PLACES = Object.entries({
  atlas: 1, alice: 2, inject2: 2, point3: 3, point4: 4, cms: 5, point6: 6, dump: 6, point7: 7, lhcb: 8, inject8: 8,
  injectors: 0, linac4: 0, booster: 0, ps: 0, sps: 0, cavities: 0, tt10: 0, ti2: 0, ti8: 0,
  site1: 0, site2: 0, site3: 0, site4: 0, site5: 0, site6: 0, site7: 0, site8: 0, ions: 0, areas: 0, meyrin: 0, detectors: 0, ring: 0, tunnel: 0,
});
/* Smaller experiments with a scene of their own. They are reached from their parent, not from the lists */
const texts = flatten(en), known = register(CATALOG, { parents: PLACES.map(p => p[0]), evidence, has: key => key in texts });
export const { scenes: SCENES, moved: MOVED } = known; if (known.bad.length) console.warn('Left out:', known.bad.map(b => `${b.id} (${b.field})`).join(', '));
for (const e of SCENES) { PLACES.push([e.id, 0]); ALSO[e.parent] = [...ALSO[e.parent] ?? [], [e.id, e.entry]]; ALSO[e.id] = e.links; PROOF[e.id] = e.sources; }
