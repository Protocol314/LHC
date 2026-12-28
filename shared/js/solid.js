import * as THREE from 'three';
import { PI, TAU, sin, cos, abs, hypot } from './util.js';

/* Closed-solid builder.
   Section caps can only be filled if every part is a closed solid, so parts are built here.
   Triangle winding is matched to the normals automatically. */
export class Solid {
  constructor() { this.p = []; this.n = []; }
  tri(a, b, c, na, nb, nc) {
    const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2], vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
    const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx;
    if (x*x + y*y + z*z < 1e-22) return;
    const s = x*(na[0]+nb[0]+nc[0]) + y*(na[1]+nb[1]+nc[1]) + z*(na[2]+nb[2]+nc[2]);
    if (s < 0) { this.p.push(...a, ...c, ...b); this.n.push(...na, ...nc, ...nb); }
    else { this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); }
  }
  quad(a, b, c, d, na, nb = na, nc = na, nd = na) { this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); }

  /** Extrude an (a,b) polygon along c. axis: 'z' → (a,b,c)=(x,y,z), 'y' → (x,z,y), 'x' → (y,z,x) */
  extrude(poly, c0, c1, axis = 'z', holes = []) {
    const m = axis === 'z' ? (a, b, c) => [a, b, c] : axis === 'y' ? (a, b, c) => [a, c, b] : (a, b, c) => [c, a, b];
    const V = q => q.map(p => new THREE.Vector2(p[0], p[1]));
    const orient = (q, ccw) => (THREE.ShapeUtils.area(V(q)) > 0) === ccw ? q : q.slice().reverse();
    const outer = orient(poly, true), hs = holes.map(h => orient(h, false));
    for (const lp of [outer, ...hs]) for (let i = 0; i < lp.length; i++) {
      const p = lp[i], q = lp[(i+1) % lp.length], dx = q[0]-p[0], dy = q[1]-p[1], l = hypot(dx, dy) || 1;
      this.quad(m(p[0],p[1],c0), m(q[0],q[1],c0), m(q[0],q[1],c1), m(p[0],p[1],c1), m(dy/l, -dx/l, 0));
    }
    const all = [outer, ...hs].flat();
    for (const f of THREE.ShapeUtils.triangulateShape(V(outer), hs.map(V))) {
      const [a, b, c] = f.map(i => all[i]);
      for (const [cc, s] of [[c0, -1], [c1, 1]]) { const n = m(0, 0, s); this.tri(m(a[0],a[1],cc), m(b[0],b[1],cc), m(c[0],c[1],cc), n, n, n); }
    }
    return this;
  }
  box(x0, x1, y0, y1, z0, z1) { return this.extrude([[x0,y0],[x1,y0],[x1,y1],[x0,y1]], z0, z1); }

  /** Revolve an (r,z) polygon around z */
  revolve(poly, seg = 96, a0 = 0, a1 = TAU, smooth = false) {
    let ar = 0; const N = poly.length;
    for (let i = 0; i < N; i++) { const p = poly[i], q = poly[(i+1)%N]; ar += p[0]*q[1]-q[0]*p[1]; }
    const P = ar > 0 ? poly : poly.slice().reverse(), en = [];
    for (let i = 0; i < N; i++) { const p = P[i], q = P[(i+1)%N], dr = q[0]-p[0], dz = q[1]-p[1], l = hypot(dr,dz)||1; en.push([dz/l, -dr/l]); }
    const at = (p, a) => [p[0]*cos(a), p[0]*sin(a), p[1]], nr = (n, a) => [n[0]*cos(a), n[0]*sin(a), n[1]];
    for (let i = 0; i < N; i++) {
      const p = P[i], q = P[(i+1)%N]; if (p[0] < 1e-9 && q[0] < 1e-9) continue;
      let n0 = en[i], n1 = en[i];
      if (smooth) { const A = en[(i+N-1)%N], B = en[(i+1)%N]; n0 = [A[0]+en[i][0], A[1]+en[i][1]]; n1 = [B[0]+en[i][0], B[1]+en[i][1]]; }
      for (let j = 0; j < seg; j++) {
        const a = a0+(a1-a0)*j/seg, b = a0+(a1-a0)*(j+1)/seg;
        this.quad(at(p,a), at(q,a), at(q,b), at(p,b), nr(n0,a), nr(n1,a), nr(n1,b), nr(n0,b));
      }
    }
    if (abs(a1-a0-TAU) > 1e-6) {
      const V = P.map(p => new THREE.Vector2(p[0], p[1]));
      for (const f of THREE.ShapeUtils.triangulateShape(V, [])) for (const [a, s] of [[a0,-1],[a1,1]]) {
        const n = [-sin(a)*s, cos(a)*s, 0]; this.tri(at(P[f[0]],a), at(P[f[1]],a), at(P[f[2]],a), n, n, n);
      }
    }
    return this;
  }
  ring(r0, r1, z0, z1, seg, a0, a1) { return this.revolve([[r0,z0],[r1,z0],[r1,z1],[r0,z1]], seg, a0, a1); }
  disc(r, z0, z1, seg = 24) { return this.revolve([[0,z0],[r,z0],[r,z1],[0,z1]], seg); }

  add(s, m) {
    const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < s.p.length; i += 3) {
      v.set(s.p[i], s.p[i+1], s.p[i+2]).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.set(s.n[i], s.n[i+1], s.n[i+2]).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
    }
    return this;
  }
  /** Round bar between two points */
  rod(a, b, r, seg = 10) {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1), d.normalize());
    return this.add(new Solid().disc(r, 0, L, seg), new THREE.Matrix4().compose(A, q, new THREE.Vector3(1,1,1)));
  }
  /** Racetrack: sweep a section [[u,v]...] along a rounded rectangle in the (x,z) plane. u = outward, v = y */
  race(xc, zc, H, L, R, sec, { round = false, cs = 10 } = {}) {
    const path = [];
    const arc = (cx, cz, s) => { for (let i = 0; i <= cs; i++) { const a = s + PI/2*i/cs; path.push([cx+R*cos(a), cz+R*sin(a), cos(a), sin(a)]); } };
    const hx = H/2-R, hz = L/2-R;
    arc(xc+hx, zc+hz, 0); arc(xc-hx, zc+hz, PI/2); arc(xc-hx, zc-hz, PI); arc(xc+hx, zc-hz, 3*PI/2);
    let ar = 0; const M = sec.length;
    for (let i = 0; i < M; i++) { const p = sec[i], q = sec[(i+1)%M]; ar += p[0]*q[1]-q[0]*p[1]; }
    const S = ar > 0 ? sec : sec.slice().reverse(), inv = round === 'in' ? -1 : 1;
    let cu = 0, cv = 0; S.forEach(p => { cu += p[0]/M; cv += p[1]/M; });
    for (let j = 0; j < path.length; j++) {
      const A = path[j], B = path[(j+1)%path.length];
      const pt = (P, s) => [P[0]+P[2]*s[0], s[1], P[1]+P[3]*s[0]], nn = (P, n) => [P[2]*n[0], n[1], P[3]*n[0]];
      for (let i = 0; i < M; i++) {
        const p = S[i], q = S[(i+1)%M]; let n0, n1;
        if (round) { const f = s => { const u = s[0]-cu, v = s[1]-cv, l = hypot(u,v); return [inv*u/l, inv*v/l]; }; n0 = f(p); n1 = f(q); }
        else { const du = q[0]-p[0], dv = q[1]-p[1], l = hypot(du,dv); n0 = n1 = [dv/l, -du/l]; }
        this.quad(pt(A,p), pt(A,q), pt(B,q), pt(B,p), nn(A,n0), nn(A,n1), nn(B,n1), nn(B,n0));
      }
    }
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    this.p = this.n = null; return g;
  }
}
export const S = () => new Solid();
export const circle = (r, n, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx+r*cos(TAU*i/n), cy+r*sin(TAU*i/n)]);
export const rect = (w, h, cx = 0, cy = 0) => [[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]];

/** Rigid transform from side (±1 end-cap), azimuth, radial and z offsets, and own tilt */
const mA = new THREE.Matrix4();
export function place(phi, { side = 1, r = 0, y = 0, z = 0, tilt = 0 } = {}) {
  const m = new THREE.Matrix4().makeRotationZ(phi);
  if (side < 0) m.multiply(mA.makeRotationX(PI));
  m.multiply(mA.makeTranslation(r, y, z));
  if (tilt) m.multiply(mA.makeRotationZ(tilt));
  return m;
}
export const around = (n, o = {}, off = 0) => Array.from({ length: n }, (_, i) => place(TAU*(i+off)/n, o));
export const both = f => [...f(1), ...f(-1)];
