// Shape of the ring, built element by element from the published lattice
// LHC Machine, JINST 3 (2008) S08001: circumference, cell length, straight sections, dipole length and spacing
export const C = 26658.883;                       // circumference (m)
const { PI, sin, cos, atan2, hypot, min, max } = Math;
const CELL = 106.9, CELLS = 23, STRAIGHT = 528;   // arc cell (m), cells per arc, straight section (m)
const DIPOLES = 1232, DIPOLE = 14.3, PITCH = 15.66, BEND = 2*PI/DIPOLES; // magnetic length and spacing (m), bend per dipole
const SUPPRESSOR = (C/8-CELLS*CELL-STRAIGHT)/2;   // the rest of each octant: four shorter half-cells of two dipoles
const TURN = 168.735*PI/180;                      // compass direction, fitted to the positions of the four experiments (they agree within 45 m)

export const POINT = k => (k-1)*C/8;              // path position of Points 1 to 8, clockwise from ATLAS
export const LHCB = POINT(8)-11.25;               // the LHCb collision point is shifted towards Point 7
export const magnets = { dipole: [], quad: [] };  // [path position of the centre, length]

/* Walk around the ring in the direction of beam 1. East is +x, south is +z */
const path = [];
{
  let s = 0, x = 0, y = 0, a = TURN;
  const add = () => path.push({ s, x, z: -y, a });
  const go = (len, bend = 0) => { const r = bend ? 2*len/bend*sin(bend/2) : len; a -= bend/2; x += r*cos(a); y += r*sin(a); a -= bend/2; s += len; add(); };
  const run = (len, step) => { const n = Math.ceil(len/step); for (let i = 0; i < n; i++) go(len/n); };
  const half = (dipoles, len) => {
    for (let i = 0; i < dipoles; i++) { magnets.dipole.push([s+PITCH/2, DIPOLE]); go((PITCH-DIPOLE)/2); go(DIPOLE, BEND); go((PITCH-DIPOLE)/2); }
    const rest = len-dipoles*PITCH; magnets.quad.push([s+rest/2, min(6.63, rest-.3)]); go(rest);
  };
  add();
  for (let k = 0; k < 8; k++) {
    run(STRAIGHT/2, 6);
    for (let i = 0; i < 4; i++) half(2, SUPPRESSOR/4);
    for (let i = 0; i < 2*CELLS; i++) half(3, CELL/2);
    for (let i = 0; i < 4; i++) half(2, SUPPRESSOR/4);
    run(STRAIGHT/2, 6);
  }
  const mid = k => { const v = path.map(p => p[k]); return (max(...v)+min(...v))/2; }, cx = mid('x'), cz = mid('z');
  for (const p of path) { p.x -= cx; p.z -= cz; }
}
export const ring = path;
const radii = path.map(p => hypot(p.x, p.z));
export const RADIUS = { min: min(...radii), max: max(...radii), circle: C/2/PI };

/** Point at path position s: x, z, heading of beam 1 (hx, hz) and outward direction (ox, oz) */
export function at(s) {
  s = ((s % C)+C) % C; let lo = 0, hi = path.length-1;
  while (hi-lo > 1) { const m = (lo+hi) >> 1; if (path[m].s <= s) lo = m; else hi = m; }
  const p = path[lo], q = path[hi], f = (s-p.s)/(q.s-p.s || 1), a = p.a+(q.a-p.a)*f, hx = cos(a), hz = -sin(a);
  return { s, x: p.x+(q.x-p.x)*f, z: p.z+(q.z-p.z)*f, hx, hz, ox: hz, oz: -hx, turn: atan2(hx, hz) };
}
/** Side of beam 1: +1 outside, -1 inside. The beams swap sides at the four collision points */
export function lane(s) {
  s = ((s % C)+C) % C; const swaps = [[0, 1], [POINT(2), -1], [POINT(5), 1], [LHCB, -1], [C, 1]]; let side = -1;
  for (const [p, to] of swaps) { const t = max(0, min(1, (s-p+150)/300)); if (t > 0) side = -to+2*to*t*t*(3-2*t); }
  return side;
}
