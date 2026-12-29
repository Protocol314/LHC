// Lines that keep a minimum width on screen, with moving bunches drawn on them
import * as THREE from 'three';
import { unit } from './view.js';

const res = { value: new THREE.Vector2(1, 1) };
const dpr = { value: 1 };
export const setLineSize = (w, h, ratio) => { res.value.set(w, h); dpr.value = ratio; };
export const SLOT = 26658.883/3564;               // 25 ns between bunches is 7.48 m
export const density = { coarse: { value: 36 }, fine: { value: 12 }, mix: { value: 0 } }; // bunch slots per dot, so that dots never run together

const vertexShader = `
  attribute vec3 way; attribute float side, along, lane, half_; uniform vec2 res; uniform float unit, gap, width; varying float vS, vA, vD;
  void main(){
    vec3 p = position; float d = max(-(viewMatrix*vec4(p,1.)).z, .01); vD = d;
    p += vec3(way.z,0.,-way.x)*(abs(half_) > abs(lane)*gap*unit*d ? half_ : lane*gap*unit*d); // the real distance, or enough to tell the beams apart
    vec4 a = projectionMatrix*viewMatrix*vec4(p,1.), b = projectionMatrix*viewMatrix*vec4(p+way*d*.01,1.);
    vec2 t = (b.xy/b.w-a.xy/a.w)*res; t = normalize(t+vec2(1e-9,0.));
    a.xy += vec2(-t.y,t.x)*side*(width*.5+1.)/res*2.*a.w; vS = along; vA = side*(width*.5+1.); gl_Position = a;
  }`;
const fragmentShader = `
  uniform vec3 color; uniform float width, alpha, dash, dots, way1, phase, fill, coarse, fine, blend, cutAt, cutBy, from, line, dpr, reach; varying float vS, vA, vD;
  const float C = 26658.883, SLOT = C/3564.;
  float dot_(float f, float perPx){
    float gapS = SLOT*f, x = (way1*vS-phase)/gapS, n = floor(x+.5), px = (x-n)*gapS/perPx, u = fract(n*gapS/C);
    if (u > fill*.966 || fract(u/.966*17.) > .95) return 0.;      // 17 trains and the gap left for the dump magnets
    return 1.-smoothstep(width*.5-.5, width*.5+.5, length(vec2(px, vA)));
  }
  void main(){
    float perPx = max(length(vec2(dFdx(vS), dFdy(vS)))*dpr, 1e-5), a = 0.;
    if (dash > 0. && fract(vS/dash) > .5) discard;
    a = line*(1.-smoothstep(.5*max(1., width*(1.-dots))-.5, .5*max(1., width*(1.-dots))+.5, abs(vA)));
    if (dots > 0.) {
      float gone = mod(way1*(vS-cutAt), C), k = max(dot_(coarse, perPx), blend*dot_(fine, perPx));
      if (from >= 0.) { float run = way1*(vS-from); if (run > cutBy || cutBy-run > C) k = 0.; } // dump line: only what has left the ring
      else if (gone < cutBy) k = 0.;
      a = max(a, k);
    }
    if (reach > 0.) a *= 1.-smoothstep(reach*.4, reach, vD);
    if (a*alpha < .004) discard; gl_FragColor = vec4(color, a*alpha);
    #include <colorspace_fragment>
  }`;

/** points: [{ x, y, z, hx, hz, s, lane: side and share of the gap, half: metres outward }] */
export function strip(points) {
  const P = [], W = [], S = [], A = [], L = [], H = [], I = [];
  points.forEach((p, i) => { for (const e of [-1, 1]) { P.push(p.x, p.y ?? 0, p.z); W.push(p.hx, 0, p.hz); S.push(e); A.push(p.s); L.push(p.lane ?? 0); H.push(p.half ?? 0); } if (i) { const k = 2*i; I.push(k-2, k-1, k, k, k-1, k+1); } });
  const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  f('position', P, 3); f('way', W, 3); f('side', S, 1); f('along', A, 1); f('lane', L, 1); f('half_', H, 1); g.setIndex(I); return g;
}
export function line(geometry, { color = 0xffffff, width = 2, alpha = 1, gap = 0, dash = 0, dots = 0, dir = 1, over = false, order = 1, from = -1, line = 1, share, fragment = fragmentShader } = {}) {
  const u = v => ({ value: v }), uniforms = { res, dpr, unit, color: u(new THREE.Color(color)), width: u(width), alpha: u(alpha), gap: u(gap), dash: u(dash), dots: u(dots), way1: u(dir), line: u(line), from: u(from),
    phase: u(0), fill: u(0), reach: u(0), cutAt: u(0), cutBy: u(0), coarse: density.coarse, fine: density.fine, blend: density.mix, ...share };
  const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: !over, side: THREE.DoubleSide, toneMapped: false }));
  m.frustumCulled = false; m.renderOrder = order; m.u = uniforms; return m;
}
