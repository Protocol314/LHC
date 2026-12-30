// Where the values on the pages come from. The notes are in the locale files under noteKey, the records themselves are not translated
import { el } from './util.js';
import { t, say } from './i18n.js';

/** published: compared with the place named by locator. calculated: worked out here, the note gives the formula.
    estimated: no source that settles it was found, the note says what is missing. illustrative: drawn or chosen so that something can be seen */
export const KINDS = ['published', 'calculated', 'estimated', 'illustrative'];
export const SOURCES = {
  'cern-2020-010': { title: 'HL-LHC Technical Design Report, CERN-2020-010', url: 'https://e-publishing.cern.ch/index.php/CYRM/article/download/1188/986/4985#page=2' },
  'jinst-3-s08003': { title: 'The ATLAS Experiment at the CERN LHC, JINST 3 (2008) S08003', url: 'https://jinst.sissa.it/LHC/ATLAS/ch01.pdf' },
  'cern-2018-003': { title: 'P. Kramer and C. Vollinger, CERN-2018-003-CP', url: 'https://github.com/Protocol314/LHC/blob/main/docs/geometry/ps-sps.md#sps-rf' },
  'cern-lhc': { title: 'CERN, The Large Hadron Collider', url: 'https://home.cern/science/accelerators/large-hadron-collider' },
  'model-kinematics': { title: 'js/physics/kinematics.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/physics/kinematics.js' },
  'model-beams': { title: 'js/beams.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/beams.js' },
  'model-sites': { title: 'js/sites.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/sites.js' },
  'model-terrain': { title: 'js/terrain.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/terrain.js' },
  'model-previews': { title: 'js/previews.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/previews.js' },
  'model-rooms': { title: 'docs/geometry/ps-sps.md', url: 'https://github.com/Protocol314/LHC/blob/main/docs/geometry/ps-sps.md' },
  'cern-detector': { title: 'CERN, How a detector works', url: 'https://home.cern/science/experiments/how-detector-works/' },
  'cms-egamma': { title: 'CMS, Finding electrons and photons', url: 'https://cms.cern/news/finding-electrons-and-photons-cms-detector/' },
  'cms-jinst': { title: 'The CMS experiment at the CERN LHC, JINST 3 (2008) S08004, chapter 7', url: 'https://jinst.sissa.it/LHC/CMS/ch07.pdf' },
  'atlas-magnets': { title: 'ATLAS, Magnet system', url: 'https://atlas.cern/Discover/Detector/Magnet-System' },
  'alice-jinst': { title: 'The ALICE experiment at the CERN LHC, JINST 3 (2008) S08002, chapter 1', url: 'https://jinst.sissa.it/LHC/ALICE/ch01.pdf' },
  'alice-tpc': { title: 'JINST 3 (2008) S08002, chapter 3', url: 'https://jinst.sissa.it/LHC/ALICE/ch03.pdf' },
  'lhcb-cern': { title: 'CERN, LHCb', url: 'https://home.cern/science/experiments/LHCb/' },
  'lhcb-rich': { title: 'LHCb, RICH detectors', url: 'https://lhcb-outreach.web.cern.ch/detector/ring-imaging-cherenkov-rich-detectors/' },
  'cern-lhcf': { title: 'CERN, LHCf', url: 'https://home.cern/science/experiments/lhcf' },
  'cern-awake': { title: 'CERN, AWAKE', url: 'https://home.cern/science/accelerators/awake/' },
  'model-experiments': { title: 'js/experiments/catalog.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/experiments/catalog.js' },
  'cern-elena': { title: 'CERN, A new ring to slow down antimatter', url: 'https://home.cern/news/news/physics/new-ring-slow-down-antimatter-0' },
  'ntof-2021': { title: 'R. Esposito et al., Design of the third-generation neutron spallation target for n_TOF, arXiv:2106.11242', url: 'https://arxiv.org/abs/2106.11242' },
  'cern-hiradmat': { title: 'CERN, The HiRadMat facility', url: 'https://hiradmat.web.cern.ch/hiradmat-facility' },
  'model-lines': { title: 'docs/geometry/areas.md', url: 'https://github.com/Protocol314/LHC/blob/main/docs/geometry/areas.md' },
  'model-areas': { title: 'js/area-data.js', url: 'https://github.com/Protocol314/LHC/blob/main/js/area-data.js' },
  'cern-lhcf-news': { title: 'CERN, LHCf continues to investigate cosmic rays', url: 'https://home.cern/lhcf-continues-investigate-cosmic-rays' },
  'atlas-readme': { title: 'ATLAS/README.md, Accuracy', url: 'https://github.com/Protocol314/LHC/blob/main/ATLAS/README.md#accuracy' },
};
const A1 = { sourceKind: 'published', sourceRef: 'cern-2020-010', revision: '2020', locator: 'Table A-1, p. 345' }, own = (sourceKind, sourceRef, more) => ({ sourceKind, sourceRef, revision: 'M4', locator: '', ...more });
/** referencePlane: from where to where a height or a depth is measured. null: not known. derivedFrom: ids of other records or names of constants */
export const EVIDENCE = [
  { id: 'lhc.circumference', ...A1, noteKey: 'evidence.ringLength', value: 26658.883, unit: 'm' },
  { id: 'lhc.dipoles', ...A1, noteKey: 'evidence.dipoles', value: 1232, unit: '' },
  { id: 'lhc.dipoleLength', ...A1, noteKey: 'evidence.dipoleLength', value: 14.3, unit: 'm' },
  { id: 'lhc.designEnergy', ...A1, noteKey: 'evidence.designEnergy', value: 7000, unit: 'GeV' },
  { id: 'run3.beamEnergy', sourceKind: 'published', sourceRef: 'cern-lhc', revision: '2026-12', locator: 'key figures of the LHC', noteKey: 'evidence.runEnergy', value: 6800, unit: 'GeV' },
  { id: 'run3.collisionEnergy', ...own('calculated', 'model-kinematics'), noteKey: 'evidence.collision', value: 13600, unit: 'GeV', derivedFrom: ['run3.beamEnergy'] },
  { id: 'beam.speed', ...own('calculated', 'model-kinematics', { locator: 'fromKinetic()' }), noteKey: 'evidence.speed', unit: '%', derivedFrom: ['MASS'] },
  { id: 'beam.turns', ...own('calculated', 'model-kinematics', { locator: 'ringReadings()' }), noteKey: 'evidence.turns', unit: 'Hz', derivedFrom: ['beam.speed', 'lhc.circumference'] },
  { id: 'beam.field', ...own('calculated', 'model-kinematics', { locator: 'ringReadings()' }), noteKey: 'evidence.field', unit: 'T', derivedFrom: ['RINGS'] },
  { id: 'beam.slow', ...own('illustrative', 'model-beams'), noteKey: 'evidence.slow' },
  { id: 'beam.dot', ...own('illustrative', 'model-beams'), noteKey: 'evidence.dot' },
  { id: 'tracks.preview', ...own('illustrative', 'model-previews'), noteKey: 'sketch.tracks' },
  { id: 'atlas.depth', ...own('estimated', 'atlas-readme'), noteKey: 'evidence.depth', value: 92.5, unit: 'm', referencePlane: null },
  { id: 'site1.ground', ...own('calculated', 'model-sites', { locator: 'site 1' }), noteKey: 'evidence.ground', value: 75.3, unit: 'm', referencePlane: 'beam axis to surface', derivedFrom: ['shaft depths'] },
  { id: 'sps.sectionLength', sourceKind: 'published', sourceRef: 'cern-2018-003', revision: '2018', locator: 'sps-rf', noteKey: 'evidence.cavityLength', value: 4.114, unit: 'm' },
  { id: 'sps.frequency', sourceKind: 'published', sourceRef: 'cern-2018-003', revision: '2018', locator: 'sps-rf', noteKey: 'evidence.cavityField', value: 200, unit: 'MHz' },
  { id: 'ps.tunnelWidth', ...own('estimated', 'model-rooms'), noteKey: 'evidence.tunnelWidth', value: 5.8, unit: 'm' },
  { id: 'booster.tunnelWidth', ...own('estimated', 'model-rooms'), noteKey: 'evidence.tunnelWidthBooster', value: 4.9, unit: 'm' },
  { id: 'lhcf.distance', sourceKind: 'published', sourceRef: 'cern-lhcf', revision: '2026-12', locator: 'text', noteKey: 'evidence.lhcfDistance', value: 140, unit: 'm', referencePlane: 'ATLAS collision point' },
  { id: 'lhcf.place', ...own('calculated', 'model-experiments', { revision: 'M8', locator: 'resolveLhcf()' }), noteKey: 'evidence.lhcfPlace', derivedFrom: ['lhcf.distance', 'lhc.circumference'] },
  { id: 'lhcf.height', ...own('estimated', 'model-experiments', { revision: 'M8' }), noteKey: 'evidence.lhcfHeight', referencePlane: null },
  { id: 'lhcf.drawing', ...own('illustrative', 'cern-lhcf-news', { revision: '2022-09-28' }), noteKey: 'evidence.lhcfDrawing' },
  { id: 'awake.cell', sourceKind: 'published', sourceRef: 'cern-awake', revision: '2026-12', locator: 'text', noteKey: 'evidence.awakeCell', value: 10, unit: 'm' },
  { id: 'awake.line', ...own('calculated', 'model-areas', { revision: 'M8', locator: 'LINES.awake' }), noteKey: 'evidence.awakeLine', value: 840, unit: 'm', derivedFrom: ['LINES'] },
  { id: 'awake.hall', ...own('estimated', 'model-areas', { revision: 'M8', locator: 'HALLS' }), noteKey: 'evidence.awakeHall', referencePlane: null },
  { id: 'ad.ring', ...own('calculated', 'model-lines', { revision: '2026-12', locator: 'TABLE.ad' }), noteKey: 'evidence.adRing', value: 182.4, unit: 'm', derivedFrom: ['TABLE'] },
  { id: 'elena.ring', ...own('calculated', 'model-lines', { revision: '2026-12', locator: 'TABLE.elena' }), noteKey: 'evidence.elenaRing', value: 30.4, unit: 'm', derivedFrom: ['TABLE'] },
  { id: 'elena.energy', sourceKind: 'published', sourceRef: 'cern-elena', revision: '2026-12', locator: 'text', noteKey: 'evidence.elenaEnergy', value: .1, unit: 'MeV' },
  { id: 'section.ground', ...own('estimated', 'model-terrain', { revision: '2026-12', locator: 'KNOWN' }), noteKey: 'evidence.sectionGround', unit: 'm', referencePlane: 'ground to beam axis', derivedFrom: ['site1.ground'] },
  { id: 'isolde.line', ...own('calculated', 'model-lines', { revision: '2026-12', locator: 'TABLE.gps' }), noteKey: 'evidence.isoldeLine', value: 147, unit: 'm', derivedFrom: ['TABLE'] },
  { id: 'ntof.first', sourceKind: 'published', sourceRef: 'ntof-2021', revision: '2021', locator: 'introduction', noteKey: 'evidence.ntofFirst', value: 185, unit: 'm' },
  { id: 'ntof.second', sourceKind: 'published', sourceRef: 'ntof-2021', revision: '2021', locator: 'introduction', noteKey: 'evidence.ntofSecond', value: 20, unit: 'm' },
  { id: 'ntof.side', ...own('estimated', 'model-lines', { revision: '2026-12', locator: 'rooms' }), noteKey: 'evidence.ntofSide', referencePlane: null },
  { id: 'east.hall', ...own('calculated', 'model-areas', { revision: 'M8', locator: 'HALLS' }), noteKey: 'evidence.hallOutline', derivedFrom: ['HALLS'] },
  { id: 'ehn1.hall', ...own('calculated', 'model-areas', { revision: 'M8', locator: 'HALLS' }), noteKey: 'evidence.hallOutline', value: 330, unit: 'm', derivedFrom: ['HALLS'] },
  { id: 'm2.line', ...own('calculated', 'model-lines', { revision: '2026-12', locator: 'TABLE.m2' }), noteKey: 'evidence.m2Line', value: 1155, unit: 'm', derivedFrom: ['TABLE'] },
  { id: 'hiradmat.energy', sourceKind: 'published', sourceRef: 'cern-hiradmat', revision: '2026-12', locator: 'beam parameters', noteKey: 'evidence.hiradmatEnergy', value: 440, unit: 'GeV' },
  { id: 'hiradmat.line', ...own('calculated', 'model-areas', { revision: 'M8', locator: 'LINES.hiradmat' }), noteKey: 'evidence.hiradmatLine', value: 414, unit: 'm', derivedFrom: ['LINES'] },
  { id: 'halls.inside', ...own('illustrative', 'model-lines', { revision: '2026-12', locator: 'halls' }), noteKey: 'evidence.hallsInside' },
  { id: 'plasma.place', ...own('illustrative', 'model-lines', { revision: '2026-12', locator: 'halls' }), noteKey: 'evidence.plasmaPlace' },
  { id: 'awake.drawing', ...own('illustrative', 'cern-awake', { revision: '2026-12' }), noteKey: 'evidence.awakeDrawing' },
  { id: 'atlas.pixel.disc1', sourceKind: 'published', sourceRef: 'jinst-3-s08003', revision: '2008', locator: 'Table 1.2, p. 7', noteKey: 'evidence.disc1', value: 495, unit: 'mm' },
  { id: 'atlas.pixel.disc2', ...own('estimated', 'atlas-readme'), noteKey: 'evidence.disc2', value: 580, unit: 'mm' },
  { id: 'atlas.pixel.disc3', sourceKind: 'published', sourceRef: 'jinst-3-s08003', revision: '2008', locator: 'Table 1.2, p. 7', noteKey: 'evidence.disc3', value: 650, unit: 'mm' },
];
const byId = new Map(EVIDENCE.map(r => [r.id, r]));
export const evidence = id => byId.get(id);

/** A small button with the kind of evidence, and the note it opens. Both keep their keys, so a change of language reaches them. named: show the value, too */
export function proof(id, tag = 'dd', named = false) {
  const r = evidence(id), s = SOURCES[r.sourceRef], button = el('button', { type: 'button', className: `chip ${r.sourceKind}`, ariaExpanded: 'false' }), note = el(tag, { className: 'why', hidden: true }, say(el('span'), r.noteKey), ' ');
  if (named) button.append(`${r.value} ${r.unit}: `); button.append(say(el('span'), `source.${r.sourceKind}`)); say(button, 'source.more', undefined, 'tTitle');
  note.append(el('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: s.title }), r.locator ? `, ${r.locator}` : ''); button.dataset.evidence = id;
  button.onclick = () => { note.hidden = !note.hidden; button.ariaExpanded = String(!note.hidden); }; return [button, note];
}
/** Name and value pairs with their evidence. ids: { row: id or list of ids } */
export function facts(rows, ids = {}) {
  const dl = el('dl'); rows.forEach(([name, value], i) => {
    const list = [ids[i] ?? []].flat().map((id, _, all) => proof(id, 'dd', all.length > 1)), dd = el('dd', {}, value); dl.append(el('dt', {}, name), dd);
    if (list.length > 1) dl.append(el('dd', { className: 'chips' }, ...list.map(p => p[0]))); else if (list.length) dd.append(' ', list[0][0]); dl.append(...list.map(p => p[1]));
  });
  return dl;
}
