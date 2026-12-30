// Smaller experiments that have a scene of their own on the map. No page elements and no 3D here, so that the tests can read it
import { POINT, at } from '../ring.js';
import { LINES, HALLS } from '../area-data.js';

/** id: name in addresses. experiment: the two sides of LHCf are one experiment. parent: the place it is reached from, and the one shown instead when it is switched off
    anchor: 'straight' is a distance along the straight section at a point, measured the way the ring model counts (clockwise from ATLAS). 'hall' is a hall of js/area-data.js and the line that leads to it
    entry: text of the button in the parent. links: other buttons. page: a detector page that belongs to it. sources: { row of place.<id>.facts: evidence }, drawing: evidence of the enlarged picture
    plus and minus belong to the model only. They are not the names Arm1 and Arm2 */
const lhcf = (id, sign, other) => ({
  id, experiment: 'lhcf', enabled: true, parent: 'atlas', anchor: { type: 'straight', point: 1, sign, distanceM: 140 }, titleKey: `place.${id}.name`, lessonKey: 'experiment.lhcf.title', entry: sign > 0 ? 'lhcfPlus' : 'lhcfMinus',
  links: [[other, 'lhcfOther'], ['atlas', 'backToAtlas'], ['site1', 'shafts']], page: 'atlas', sources: { 0: 'lhcf.distance', 1: 'lhcf.place', 2: 'lhcf.height' }, drawing: 'lhcf.drawing' });
export const CATALOG = [
  lhcf('lhcf-plus', 1, 'lhcf-minus'), lhcf('lhcf-minus', -1, 'lhcf-plus'),
  { id: 'awake', experiment: 'awake', enabled: true, parent: 'areas', anchor: { type: 'hall', hall: 'awake', line: 'awake' }, titleKey: 'place.awake.name', lessonKey: 'experiment.awake.title', entry: 'awake',
    links: [['plasma', 'plasma'], ['areas', 'back']], sources: { 0: 'awake.cell', 1: 'awake.line', 2: 'awake.hall' }, drawing: 'awake.drawing' },
];

const HALF = 264; // half of a straight section (m). Beyond it the ring bends, and a distance along it is no longer a distance straight ahead
const ANCHORS = {
  straight: a => [[Number.isInteger(a.point) && a.point >= 1 && a.point <= 8, 'anchor.point'], [a.sign === 1 || a.sign === -1, 'anchor.sign'], [Number.isFinite(a.distanceM) && a.distanceM > 0 && a.distanceM < HALF, 'anchor.distanceM']],
  hall: a => [[HALLS.some(h => h[0] === a.hall), 'anchor.hall'], [Object.hasOwn(LINES, a.line ?? ''), 'anchor.line']],
};
/** Everything that is wrong with a catalog: [{ id, field }]. parents: known places, evidence: does this record exist?, has: does this text exist? */
export function validateCatalog(list, { parents, evidence, has }) {
  const bad = [], seen = new Set(), ids = list.map(e => e.id);
  for (const e of list) {
    const check = (ok, field) => { if (!ok) bad.push({ id: e.id, field }); }, sources = Object.values(e.sources ?? {});
    check(/^[a-z][a-z0-9-]*$/.test(e.id ?? '') && !seen.has(e.id) && !parents.includes(e.id), 'id'); seen.add(e.id); check(parents.includes(e.parent), 'parent');
    if (!Object.hasOwn(ANCHORS, e.anchor?.type ?? '')) check(false, 'anchor.type'); else for (const [ok, field] of ANCHORS[e.anchor.type](e.anchor)) check(ok, field);
    check(has(e.titleKey), 'titleKey'); check(has(e.lessonKey), 'lessonKey'); check(has(`go.${e.entry}`), 'entry'); check(e.links.every(([to, key]) => (parents.includes(to) || ids.includes(to)) && has(`go.${key}`)), 'links');
    check(sources.length > 0 && sources.every(evidence), 'sources'); check(evidence(e.drawing), 'drawing');
  }
  return bad;
}
/** The scenes that can be shown. One with a mistake, or switched off, goes together with all buttons that lead to it. moved: { its id: the place shown instead } */
export function register(list, known) {
  const bad = validateCatalog(list, known), scenes = list.filter(e => e.enabled && !bad.some(b => b.id === e.id)), out = list.filter(e => !scenes.includes(e)).map(e => e.id).filter(id => !scenes.some(e => e.id === id));
  return { bad, scenes: scenes.map(e => ({ ...e, links: e.links.filter(([to]) => !out.includes(to)) })), moved: Object.fromEntries(list.filter(e => out.includes(e.id) && !known.parents.includes(e.id)).map(e => [e.id, known.parents.includes(e.parent) ? e.parent : 'ring'])) };
}
/** Where LHCf stands on one side of ATLAS, as a point of the ring. Only for this straight section: a place further on needs the direction of the collision axis instead */
export function resolveLhcf(sign) { if (sign !== 1 && sign !== -1) throw new RangeError('The side is 1 or -1'); return at(POINT(1)+sign*140); }
