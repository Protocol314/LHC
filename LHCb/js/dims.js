// Dimensions used by several parts of the LHCb model (m).
// Source: the LHCb collaboration's own Run 3 geometry, gitlab.cern.ch/lhcb/Detector, compact/components
// Axes as in LHCb: z = beam, from the collision point towards the muon chambers. The beam is at x = y = 0.
// The real beam slopes by 3.6 mrad against the hall floor. The model leaves that out
import * as THREE from 'three';
import { PI, max, abs, hypot } from '../../shared/js/util.js';
import { S } from '../../shared/js/solid.js';

export const FLOOR = -6.30;
export const DECKS = [-3.7, -1.2, 1.6];                // walkways along both sides (simplified)
export const GAL = { x0: 8.55, x1: 9.55, x2: 10.35, z0: 3.2, z1: 19.1, bay: 2.65 }; // railing, front and back of the racks, ends, distance of the posts
export const HALL = { x0: -15, x1: 25, z: 11.2, y: 1.57, r: 10.7, foot: 10.36, base: 8.25, knee: -1.10 }; // the vault runs across the beam
export const ALCOVE = { x0: -6.33, x1: 3.97, y1: 4.0, z0: .14, z1: 3.2 }; // recess in the hall wall around the collision point
export const TUNNEL = { x: -.704, y: .3, r: 2.2, wide: 3, z: -1.75, floor: -1.1 };
export const SHAFT = { x: 20, y: -1.3, z: -15.8, r: 5.05 };

export const MAG = 5.146;                              // centre of the dipole
export const RICH1 = 1.5775, RICH2 = 10.664;
export const UTZ = [2.3175, 2.3725, 2.5975, 2.6525];   // four layers of the upstream tracker
export const SCIFI = [7.931, 8.613, 9.298];
export const ECALZ = [12.52, 13.345], HCALZ = [13.385, 15.05];
export const MUON = [15.27, 16.47, 17.67, 18.87], FILTER = [15.869, 17.069, 18.269, 19.468];
export const TILT = PI/36;                             // 5 degree stereo angle

export const at = (x = 0, y = 0, z = 0, a = 0) => new THREE.Matrix4().makeRotationZ(a).setPosition(x, y, z);
export const HALF = [at(), at(0,0,0,PI)];
export const mirrorX = [new THREE.Matrix4(), new THREE.Matrix4().makeScale(-1,1,1)];

/** Radius of the beam pipe outside at z: [z, inner radius, wall] */
export const PIPE = [[2.10,.0524,.001],[2.21,.0552,.001],[2.25,.0250,.001],[2.50,.0250,.001],[2.70,.0270,.001],[2.806,.0282,.001],[2.96,.0290,.001],[3.105,.0324,.001],[3.89,.0401,.0011],[4.66,.0482,.0011],[5.46,.0562,.0012],[6.71,.0687,.0013],
  [6.93,.0707,.0014],[7.28,.0750,.0015],[7.62,.0762,.0016],[8.70,.0870,.0019],[10.30,.1030,.0020],[11.90,.1190,.0024],[13.095,.1310,.003],[13.60,.1349,.003],[14.12,.1402,.003],[14.40,.1440,.004],[19.079,.1905,.004]];
export const pipe = z => { let i = 1; while (i < PIPE.length-1 && z > PIPE[i][0]) i++; const [a, r, t] = PIPE[i-1], [b, q] = PIPE[i]; return r+(q-r)*(z-a)/(b-a)+t; };

/** Closed solid from triangles that all wind the same way. The outside is found from the enclosed volume */
export function solid(tris, s = S()) {
  let v = 0; for (const [a, b, c] of tris) v += a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);
  const q = v < 0 ? -1 : 1;
  for (const [a, b, c] of tris) { const u = b.map((p, i) => p-a[i]), w = c.map((p, i) => p-a[i]), n = [q*(u[1]*w[2]-u[2]*w[1]), q*(u[2]*w[0]-u[0]*w[2]), q*(u[0]*w[1]-u[1]*w[0])], l = hypot(...n); if (l > 1e-12) { const m = n.map(p => p/l); s.tri(a, b, c, m, m, m); } }
  return s;
}
/** Solid between two polygons with the same number of points, each placed in space by a function of (u, v) */
export function loft(A, B, atA, atB, s) {
  const N = A.length, P = A.map(p => atA(...p)), Q = B.map(p => atB(...p)), T = [], V = q => q.map(p => new THREE.Vector2(...p)), ccw = THREE.ShapeUtils.area(V(A)) > 0;
  for (let i = 0; i < N; i++) { const j = (i+1)%N; T.push([P[i], P[j], Q[j]], [P[i], Q[j], Q[i]]); }
  for (const [poly, R, end] of [[A, P, 0], [B, Q, 1]]) for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V(poly), [])) { const up = THREE.ShapeUtils.area([poly[a], poly[b], poly[c]].map(p => new THREE.Vector2(...p))) > 0; T.push(up === ccw === !!end ? [R[a], R[b], R[c]] : [R[a], R[c], R[b]]); }
  return solid(T, s);
}
/** Curved plate of thickness t along z over y0..y1 and x0(y)..x1(y). z(x, y) is the front surface, normal(x, y) its direction */
export function sheet([y0, y1, ny], x0, x1, nx, z, t, normal, s = S()) {
  const g = (i, j) => { const y = y0+(y1-y0)*i/ny, a = x0(y), b = x1(y), x = a+(b-a)*j/nx; return [x, y]; }, f = ([x, y]) => [x, y, z(x, y)], b = ([x, y]) => [x, y, z(x, y)+t], n = p => normal(...p), m = p => normal(...p).map(v => -v);
  for (let i = 0; i < ny; i++) for (let j = 0; j < nx; j++) { const q = [g(i,j), g(i,j+1), g(i+1,j+1), g(i+1,j)]; s.quad(...q.map(f), ...q.map(m)); s.quad(...q.map(b), ...q.map(n)); }
  const side = (p, q, o) => s.quad(f(p), f(q), b(q), b(p), o), out = (p, q, k) => { const dx = q[0]-p[0], dy = q[1]-p[1], l = hypot(dx, dy) || 1; return [k*dy/l, -k*dx/l, 0]; };
  for (let j = 0; j < nx; j++) { side(g(0,j), g(0,j+1), [0,-1,0]); side(g(ny,j), g(ny,j+1), [0,1,0]); }
  for (let i = 0; i < ny; i++) { side(g(i,0), g(i+1,0), out(g(i,0), g(i+1,0), -1)); side(g(i,nx), g(i+1,nx), out(g(i,nx), g(i+1,nx), 1)); }
  return s;
}
/** Corner points of a box whose side towards the beam pipe follows a circle of radius R around the axis */
export const cutBox = (x0, x1, y0, y1, R, n = 10) => { const P = [[x1,y0],[x1,y1]]; for (let i = n; i >= 0; i--) { const y = y0+(y1-y0)*i/n; P.push([max(x0, abs(y) < R ? Math.sqrt(R*R-y*y) : x0), y]); } return P; };
/** Upright plate between two points in plan, [x, z] each, as a polygon for extrude(..., 'y') */
export const wall = ([ax, az], [bx, bz], t) => { const l = hypot(bx-ax, bz-az), u = (az-bz)/l*t/2, v = (bx-ax)/l*t/2; return [[ax+u,az+v],[bx+u,bz+v],[bx-u,bz-v],[ax-u,az-v]]; };
