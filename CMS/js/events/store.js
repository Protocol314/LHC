// The twelve events: fetches the file next to this page and checks it. Nothing from the address of the page is used here
import { pairMass, direction } from './kinematics.js';

const FILE = new URL('../../data/dimuons-v1/events.json', import.meta.url), WHOLE = /^[1-9]\d{0,18}$/;
/** Returns the events in the order of ids. Throws if anything is missing or different */
export function parseSample(data, ids) {
  const fail = why => { throw new Error(`The events cannot be used: ${why}`); }, list = data?.events; if (data?.sample !== 'dimuons-v1' || !Array.isArray(list)) fail('not this sample');
  if (list.length !== ids.length || list.some((e, i) => e?.id !== ids[i])) fail('other events than the page knows');
  for (const e of list) {
    if (!WHOLE.test(e.run) || !WHOLE.test(e.event) || e.id !== `cms700-${e.run}-${e.event}` || !Number.isInteger(e.sourceRow) || !Number.isFinite(e.massPublishedGeV) || e.muons?.length !== 2) fail(e.id);
    for (const m of e.muons) { if (!['T', 'G'].includes(m.type) || ![1, -1].includes(m.charge) || ![m.energyGeV, m.ptGeVc, m.eta, m.phiRad].every(Number.isFinite) || !(m.energyGeV > 0) || !(m.ptGeVc >= 0) || !Array.isArray(m.pGeVc)) fail(e.id); direction(m.pGeVc); }
    pairMass(...e.muons);
  }
  return list;
}
export async function loadSample(ids, signal) { const r = await fetch(FILE, { signal, cache: 'no-cache' }); if (!r.ok) throw new Error(`events.json: ${r.status}`); return parseSample(await r.json(), ids); }
