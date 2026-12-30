// Lines that keep a minimum width on screen, with moving bunches drawn on them
import * as THREE from 'three';
import { unit } from './view.js';
import { C } from './ring.js';
import { SLOTS, SLOT, FACTORS, COLS, ROWS, atlas } from './physics/slots.js';

const res = { value: new THREE.Vector2(1, 1) };
const dpr = { value: 1 };
export const setLineSize = (w, h, ratio) => { res.value.set(w, h); dpr.value = ratio; };
/* Which slots hold a bunch, as a picture for the graphics card. fill() changes it only when the slots change */
export function slotTexture(slots) {
  const t = new THREE.DataTexture(atlas(slots), COLS, ROWS*FACTORS.length, THREE.RedFormat, THREE.UnsignedByteType); let key = null; t.needsUpdate = true;
  return { value: t, fill(slots, now) { if (now === key) return; key = now; atlas(slots, t.image.data); t.needsUpdate = true; } };
}
const nothing = slotTexture(new Uint8Array(SLOTS));
/** Every slot taken: an even stream, for the lines that lead into the ring */
export const stream = slotTexture(new Uint8Array(SLOTS).fill(1));
export const density = { coarse: { value: 4 }, fine: { value: 3 }, mix: { value: 0 } }; // slots per dot, as places in FACTORS, so that dots never run together

const vertexShader = `
  attribute vec3 way; attribute float side, along, lane, half_; uniform vec2 res; uniform float unit, gap, width, slim; varying float vS, vA, vD;
  #define W (width*slim)
  void main(){
    vec3 p = position; float d = max(-(viewMatrix*vec4(p,1.)).z, .01); vD = d;
    p += vec3(way.z,0.,-way.x)*(abs(half_) > abs(lane)*gap*unit*d ? half_ : lane*gap*unit*d); // the real distance, or enough to tell the beams apart
    vec4 a = projectionMatrix*viewMatrix*vec4(p,1.), b = projectionMatrix*viewMatrix*vec4(p+way*d*.01,1.);
    vec2 t = (b.xy/b.w-a.xy/a.w)*res; t = normalize(t+vec2(1e-9,0.));
    a.xy += vec2(-t.y,t.x)*side*(W*.5+1.)/res*2.*a.w; vS = along; vA = side*(W*.5+1.); gl_Position = a;
  }`;
const fragmentShader = `
  uniform vec3 color; uniform float width, alpha, dash, dots, way1, phase, lit, blend, cutBy, from, line, dpr, reach, unit, slim; uniform vec2 fade; uniform int coarse, fine; uniform highp sampler2D mask; varying float vS, vA, vD;
  #define W (width*slim)
  const float C = ${C}, SLOT = C/${SLOTS}.; const int F[${FACTORS.length}] = int[](${FACTORS});
  /* one dot for each group of F[level] slots with at least one bunch in it, brighter the fuller the group is */
  float dot_(int level, float perPx){
    int f = F[level], N = ${SLOTS}/f; float gapS = SLOT*float(f), x = (way1*vS-phase)/gapS, n = floor(x+.5); int i = (int(n)+8*N)%N;
    float share = texelFetch(mask, ivec2(i%${COLS}, i/${COLS}+${ROWS}*level), 0).r; if (share == 0.) return 0.;
    return (.55+.45*share)*(1.-smoothstep(W*.5-.5, W*.5+.5, length(vec2((x-n)*gapS/perPx, vA))));
  }
  void main(){
    float perPx = max(length(vec2(dFdx(vS), dFdy(vS)))*dpr, 1e-5), a = 0.;
    if (dash > 0. && fract(vS/dash) > .5) discard;
    a = line*(1.-smoothstep(.5*max(1., W*(1.-dots))-.5, .5*max(1., W*(1.-dots))+.5, abs(vA)));
    if (dots*lit > 0.) {
      float k = max(dot_(coarse, perPx), blend*dot_(fine, perPx));
      if (from >= 0.) { float run = way1*(vS-from); if (run > cutBy || cutBy-run > C) k = 0.; } // dump line: only what has left the ring
      a = max(a, k);
    }
    if (reach > 0.) a *= 1.-smoothstep(reach*.4, reach, vD);
    if (fade.y > 0.) a *= smoothstep(fade.x, fade.y, vD*unit); // models take the place of the line where one pixel is smaller than this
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
  const u = v => ({ value: v }), uniforms = { res, dpr, unit, color: u(new THREE.Color(color)), width: u(width), slim: u(1), alpha: u(alpha), gap: u(gap), fade: u(new THREE.Vector2()), dash: u(dash), dots: u(dots), way1: u(dir), line: u(line), from: u(from),
    phase: u(0), lit: u(0), mask: nothing, reach: u(0), cutBy: u(0), coarse: density.coarse, fine: density.fine, blend: density.mix, ...share };
  const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: !over, side: THREE.DoubleSide, toneMapped: false }));
  m.frustumCulled = false; m.renderOrder = order; m.u = uniforms; return m;
}
