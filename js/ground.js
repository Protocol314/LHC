// The ground as a thin see-through sheet above the tunnels, with a contour line every 10 m. It is made the first time it is shown
import * as THREE from 'three';
import { scene } from './view.js';
import { groundLevel } from './terrain.js';
import { height } from './survey.js';

/* West, east, north, south (m), and the distance between two points of the sheet. BELOW keeps it under the floors of the buildings */
const AREA = [-5600, 5600, -5400, 5600], STEP = 100, BELOW = .7; let sheet = null;
function build() {
  const nx = (AREA[1]-AREA[0])/STEP, nz = (AREA[3]-AREA[2])/STEP, P = [], H = [], I = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = AREA[0]+i*STEP, z = AREA[2]+j*STEP, h = groundLevel(x, z); P.push(x, height(x, z, 2000+h)-BELOW, z); H.push(h); if (i && j) { const d = j*(nx+1)+i, c = d-1, b = d-nx-1, a = b-1; I.push(a, c, b, b, c, d); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('level', new THREE.Float32BufferAttribute(H, 1)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: 'attribute float level; varying float vL; varying vec3 vP; void main(){ vL = level; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying float vL; varying vec3 vP;
      float line(float v, float w){ float d = abs(fract(v-.5)-.5), f = max(fwidth(v), 1e-6); return (1.-smoothstep(w, w+1., d/f))*(1.-smoothstep(.15, .4, f)); }
      void main(){ vec2 e = min(vP.xz-vec2(${AREA[0]}., ${AREA[2]}.), vec2(${AREA[1]}., ${AREA[3]}.)-vP.xz); float rim = smoothstep(0., 900., min(e.x, e.y)), c = max(line(vL/10., .3)*.45, line(vL/50., .7)*.8);
        gl_FragColor = vec4(mix(vec3(.33, .38, .29), vec3(.72, .76, .66), c), (.34+.4*c)*rim); if (gl_FragColor.a < .004) discard; }` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 5; scene.add(mesh); return mesh;
}
/** Show or hide the ground */
export function showGround(on) { if (on) sheet ??= build(); if (sheet) sheet.visible = on; }
