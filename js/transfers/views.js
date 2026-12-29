// Where the view stops along the three transfer lines: at the start, in the middle and at the end. Also the names of what is seen there. No page and no 3D code
import { LINES } from './geometry.js';
import { DETAIL, JUNCTIONS, hostFrame } from './junctions.js';

export const PARTS = [['start', 'Start'], ['middle', 'Middle'], ['end', 'End']];
/* Middle: a quadrupole with its neighbours. Labels [text, out, up, on] as in the other views */
const MIDDLE = {
  tt10: [638, [['Quadrupole magnet', -.2, .25, 0], ['Beam pipe', 0, .035, 3], ['Cable trays', .55, 1.4, 3]]],
  ti2: [1300, [['Dipole magnet', -.23, .18, 5], ['Quadrupole magnet', -.22, .22, 0], ['Cable trays', .4, 1.2, 4]]],
  ti8: [1330, [['Dipole magnet', -.23, .18, 5], ['Quadrupole magnet', -.22, .22, 0], ['Cable trays', .4, 1.2, 4]]],
};
const RING = { ps: 'PS', sps: 'SPS', lhc: 'LHC' }, NAME = { tt10: 'TT10', ti2: 'TI 2', ti8: 'TI 8' };
/** Views in the form [frame, target, camera, labels], by names such as ti2.start */
export const LINE_VIEWS = {};
for (const id in LINES) if (DETAIL[id]) {
  for (const j of JUNCTIONS.filter(j => j.lineId === id)) {
    const e = j.chamber.portal ? -1 : 1, ps = j.hostId === 'ps', s = j.chamber.portal ? j.chamber.to : j.chamber.from;
    LINE_VIEWS[`${id}.${j.end ? 'end' : 'start'}`] = [{ ...hostFrame(j.hostId, s), s }, [ps ? 2.2 : 1.8, -.1, e*2], [ps ? -4.2 : -3.6, 2, e*15], [[`Tunnel of ${NAME[id]}`, j.out, j.up+1.1, 0], [`Beam pipe of ${NAME[id]}`, j.out+(j.out-1)*-.12, j.up+.03, e*3], [`Tunnel of the ${RING[j.hostId]}`, -.3, 1.2, -e*2]]];
  }
  const [s, names] = MIDDLE[id], q = LINES[id].equipment.filter(p => /^(Q|MQI)/.test(p.name)).reduce((b, p) => Math.abs(p.s-s) < Math.abs(b.s-s) ? p : b); LINE_VIEWS[`${id}.middle`] = [LINES[id].at(q.s), [-.2, -.05, 1.6], [-1.75, .55, -5.2], names];
}
