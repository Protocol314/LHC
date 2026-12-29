// The lessons "Signals by particle" as data, without any drawing. Each detector lists its lessons in js/lessons.js
//   siteId, demoId    ATLAS, CMS, ALICE or LHCb with electron, photon or muon. A pair exists once
//   viewId, pose, cut a view of the page the lesson starts from, its own camera (position, target) and its section cut
//   pathM             points of the path in metres, from the collision point. Drawn for teaching, not calculated for a real particle
//   signals           { partId, pointIndex, layers, kind, explanationKey } in the order of the path. layers: all points that cross this part
//   via, viaKey       magnets and material that matter for the path but give no signal shown here, and the text about them
//   sourceIds         where the explanation comes from
export const SITES = ['ATLAS', 'CMS', 'ALICE', 'LHCb'], DEMOS = ['electron', 'photon', 'muon'], KINDS = ['track', 'emDeposit', 'muonStation'];
/** Kinds of signal each particle must have, and the ones it must not have */
const NEEDS = { electron: [['track', 'emDeposit'], ['muonStation']], photon: [['emDeposit'], ['track', 'muonStation']], muon: [['track', 'muonStation'], ['emDeposit']] };

const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
/** Everything that is wrong with a lesson, as [field, message]. partIds: the parts of this detector, or null if they are not known */
export function problems(l, siteId, partIds = null) {
  const bad = [], part = (id, field) => { if (typeof id !== 'string' || partIds && !partIds.includes(id)) bad.push([field, `unknown part ${id}`]); };
  if (l?.siteId !== siteId || !SITES.includes(siteId)) bad.push(['siteId', `${l?.siteId} on the page ${siteId}`]);
  if (!DEMOS.includes(l?.demoId)) bad.push(['demoId', `unknown particle ${l?.demoId}`]);
  const path = l?.pathM, N = Array.isArray(path) ? path.length : 0;
  if (N < 2 || !path.every(point)) bad.push(['pathM', 'needs two or more points with three finite numbers']); else if (Math.hypot(...path[0]) > .001) bad.push(['pathM', 'does not start at the collision point']);
  if (!Array.isArray(l?.pose) || l.pose.length !== 6 || !l.pose.every(Number.isFinite)) bad.push(['pose', 'needs six finite numbers']);
  if (!['none', 'wedge', 'x', 'z'].includes(l?.cut?.mode)) bad.push(['cut', 'unknown section cut']);
  let last = -1; const signals = Array.isArray(l?.signals) ? l.signals : []; if (!signals.length) bad.push(['signals', 'has none']);
  signals.forEach((s, i) => {
    const f = `signals[${i}]`; part(s.partId, `${f}.partId`); if (!KINDS.includes(s.kind)) bad.push([`${f}.kind`, `unknown kind ${s.kind}`]); if (!s.explanationKey) bad.push([`${f}.explanationKey`, 'is missing']);
    const inside = k => Number.isInteger(k) && k >= 0 && k < N, L = s.layers ?? [s.pointIndex];
    if (!inside(s.pointIndex)) bad.push([`${f}.pointIndex`, `${s.pointIndex} is not a point of the path`]); else if (s.pointIndex <= last) bad.push([`${f}.pointIndex`, 'is out of order']);
    if (!L.every(inside) || !L.includes(s.pointIndex) || L.some((k, j) => j && k <= L[j-1]) || L[0] <= last) bad.push([`${f}.layers`, 'must be rising points of the path, after the part before']); last = Math.max(last, ...L.filter(inside));
  });
  const [must, never] = NEEDS[l?.demoId] ?? [[], []]; for (const k of must) if (!signals.some(s => s.kind === k)) bad.push(['signals', `needs ${k}`]); for (const k of never) if (signals.some(s => s.kind === k)) bad.push(['signals', `must not have ${k}`]);
  (l?.via ?? []).forEach((id, i) => { part(id, `via[${i}]`); if (signals.some(s => s.partId === id)) bad.push([`via[${i}]`, 'is listed as a signal, too']); });
  return bad;
}
/** The lessons that can be shown, by particle. A lesson with a mistake is left out and reported. The others stay */
export function lessonsOf(siteId, list, partIds = null, report = console.warn) {
  const good = new Map();
  for (const l of list ?? []) { const bad = problems(l, siteId, partIds); if (good.has(l?.demoId)) bad.push(['demoId', 'appears twice']); if (bad.length) report(`Lesson ${siteId}/${l?.demoId} is not shown: ${bad.map(b => b.join(' ')).join('; ')}`); else good.set(l.demoId, l); }
  return good;
}
/** Distance along the path at every point, in metres */
export const lengths = path => path.reduce((L, p, i) => [...L, i ? L[i-1]+Math.hypot(...p.map((v, k) => v-path[i-1][k])) : 0], []);
