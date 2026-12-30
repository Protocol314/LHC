// One material for everything in the tunnels, lit by the ceiling lamps.
// The cross-section is the same all the way round, so soft shadows are worked out in that plane for each pixel, without shadow maps
import * as THREE from 'three';
import { GLSL_LIB } from '../shared/js/patterns.js';
import { renderer } from './view.js';
import { C, at } from './ring.js';

/* Cross-section of the tunnel, measured from the centre of the magnets: x = away from the ring centre, y = up.
   Read off the transverse cross-section in LHC Machine, JINST 3 (2008) S08001, figure 7.1 */
export const FLOOR = -.95;                        // the beams run 0.95 m above the tunnel floor
export const BORE = { x: -.354, y: .06, r: 1.9 }; // inside of the concrete lining
export const VESSEL = .457;                       // radius of the magnet vacuum vessels
export const QRL = { x: .93, y: -.53, r: .325 };  // helium supply line
export const LAMP = { x: -.646, y: 1.42 };
export const STEP = C/3492;                       // repeat of the services along the tunnel (7.63 m), two lamps in each
/* What the light needs to know about a tunnel: floor height, round lining (r = 0 for flat walls), lamps [x, y, strength], lamps every so many metres, white line on the floor */
const LHC = { floor: FLOOR, bore: BORE, lamp: [LAMP.x, LAMP.y, 7.2], every: STEP/2, mark: -.62 };

/** Paint: colour, metalness, roughness, light given off, pattern (1 concrete lining, 2 floor) */
export const paint = (color, metal = 0, rough = .6, glow = 0, pattern = 0) => ({ c: new THREE.Color(color).toArray(), s: [metal, rough, glow, pattern] });

const g3 = v => v.toFixed(4), glsl = /* glsl */`
  varying vec4 vSurf; varying vec4 vQ; varying vec3 vOut; varying float vLine; // vQ: place in the cross-section, path position, radius of what hangs around the beams. vLine: 1 where the helium line runs
  uniform vec3 uBore, uLamp; uniform float uFloor, uEvery, uMark;
  ${GLSL_LIB}
  const vec3 LINE = vec3( ${g3(QRL.x)}, ${g3(QRL.y)}, ${g3(QRL.r)} );
  /* How much of the lamp is seen past a round pipe */
  float past( vec2 q, vec2 l, vec3 o ){
    vec2 d = l - q, e = o.xy - q; float L = length( d ), t = dot( e, d ) / L; if ( t <= 0. || t >= L ) return 1.;
    float w = .02 + .16 * t / L; return smoothstep( - w, w, length( e - d * t / L ) - o.z );
  }
  /* Share of the surroundings that a round pipe hides */
  float hides( vec2 q, vec2 n, vec3 o ){ vec2 e = o.xy - q; float l = length( e ); return clamp( dot( n, e / l ), 0., 1. ) * clamp( o.z / l, 0., 1. ); }`;

let env; // what polished metal reflects: a long grey tunnel with a row of lamps
function environment() {
  if (env) return env; const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c, i, size, p) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(...size); m.position.set(...p); s.add(m); };
  add(0xb4b0a4, .85, [3.6, 3.4, 60], [-.35, .1, 0]); add(0x8d8c86, .8, [3.5, .1, 60], [-.35, -1.5, 0]); add(0x3a3c3e, .6, [.1, .5, 60], [1.35, .95, 0]);
  for (let i = -7; i <= 7; i++) add(0xfff4e2, 16, [.22, .06, 1.6], [-.65, 1.6, i*3.8]);
  const pm = new THREE.PMREMGenerator(renderer); env = pm.fromScene(s, .015).texture; pm.dispose(); return env;
}
function make(sweep, { floor, bore, lamp, every, mark }) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, envMap: environment(), envMapIntensity: 1 });
  m.defines = { ...m.defines, ...(sweep ? { SWEEP: '' } : {}) }; m.customProgramCacheKey = () => `tunnel${sweep}`;
  const uniforms = { uFloor: { value: floor }, uBore: { value: new THREE.Vector3(bore.x, bore.y, bore.r) }, uLamp: { value: new THREE.Vector3(...lamp) }, uEvery: { value: every }, uMark: { value: mark } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 surf; varying vec4 vSurf; varying vec4 vQ; varying vec3 vOut; varying float vLine;
      #ifdef SWEEP
        attribute vec4 loc; attribute vec3 way;
      #else
        attribute vec4 place;                                    // path position, distance outward, turned round (-1) or not (1), doubled without helium line, radius as in vQ
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      vSurf = surf;
      #ifdef SWEEP
        vQ = loc; vOut = vec3( way.x, 0., way.y ); vLine = way.z;
      #else
        float turned = sign( place.z ); vLine = 2. - abs( place.z ); vOut = turned * normalize( ( modelMatrix * instanceMatrix )[ 0 ].xyz );
        vQ = vec4( place.y + turned * position.x, position.y, place.x + turned * length( instanceMatrix[ 2 ].xyz ) * position.z, place.w );
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${glsl}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = vSurf.x; roughnessFactor = vSurf.y;
        { vec3 Q = vQ.xyz; float gr = vnoise( Q * 5. ) * .6 + vnoise( Q * 23. ) * .4;
          if ( vSurf.w > 1.5 ) {                                 // floor: worn grey concrete with tyre marks and the white line that guides the magnet carriers
            float n = vnoise( Q * vec3( 1.2, 1., .5 ) ) * .5 + vnoise( Q * 3.7 ) * .3 + vnoise( Q * 31. ) * .2; diffuseColor.rgb *= .72 + .5 * n;
            float tyre = max( 1. - smoothstep( .06, .16, abs( Q.x - uMark + .22 ) ), 1. - smoothstep( .06, .16, abs( Q.x - uMark + .94 ) ) ); diffuseColor.rgb *= 1. - .16 * tyre * ( .5 + vnoise( Q * vec3( 9., 1., .4 ) ) );
            diffuseColor.rgb *= 1. - .35 * edge( abs( fract( Q.z / ${g3(C/4443)} ) - .5 ) * ${g3(C/4443)}, .004 );
            float l = 1. - smoothstep( .035, .035 + max( fwidth( Q.x ), .003 ), abs( Q.x - uMark ) ); l *= step( abs( Q.y - uFloor ), .01 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .74, .74, .7 ) * ( .78 + .3 * vnoise( Q * vec3( 40., 1., 11. ) ) ), l * .92 );
            roughnessFactor = .5 + .35 * n;
          } else if ( vSurf.w > .5 ) {                           // lining: shutter joints, water streaks and patches
            float u = uBore.z > 0. ? ( atan( uBore.x - Q.x, Q.y - uBore.y ) + 1.5707963 ) * uBore.z : Q.x + Q.y, n = vnoise( vec3( u, 1., Q.z ) * .6 ) * .5 + vnoise( vec3( u, 4., Q.z ) * 2.6 ) * .3 + vnoise( vec3( u, 9., Q.z ) * 19. ) * .2;
            diffuseColor.rgb *= .8 + .36 * n; diffuseColor.rgb *= .92 + .14 * vnoise( vec3( Q.z * 4.5, u * .35, 3. ) );
            float P = ${g3(C/5332)}, f = abs( fract( Q.z / P ) - .5 ) * P; diffuseColor.rgb *= 1. - .34 * edge( f, .005 ) - .06 * ( 1. - smoothstep( 0., .12, f ) );
            diffuseColor.rgb *= 1. - .2 * edge( min( abs( u - 1.15 ), abs( u - 4.6 ) ), .003 );
            vec2 h = vec2( abs( fract( Q.z / P * 2. ) - .5 ) * P * .5, abs( abs( u - 2.6 ) - .9 ) ); diffuseColor.rgb *= 1. - .3 * edge( length( h ), .014 );
          } else { diffuseColor.rgb *= .94 + .12 * gr; roughnessFactor = clamp( roughnessFactor + ( gr - .5 ) * .16, .1, 1. ); }
        }`)
      .replace('#include <lights_fragment_begin>', `
        vec3 geometryPosition = - vViewPosition, geometryNormal = normal, geometryViewDir = normalize( vViewPosition ), geometryClearcoatNormal = vec3( 0. );
        vec3 radiance = vec3( 0. ), clearcoatRadiance = vec3( 0. ), iblIrradiance = vec3( 0. );
        vec3 oW = normalize( vOut ), aW = cross( oW, vec3( 0., 1., 0. ) ), nW = inverseTransformDirection( normal, viewMatrix ), nL = vec3( dot( nW, oW ), nW.y, dot( nW, aW ) );
        vec2 lamp = uLamp.xy, q2 = vQ.xy; float P2 = uEvery, w2 = ( fract( vQ.z / P2 ) - .5 ) * P2;
        vec3 round_ = vec3( 0., 0., vQ.w ); float seen = past( q2, lamp, round_ ) * mix( 1., past( q2, lamp, LINE ), vLine ), open_ = ( 1. - .9 * hides( q2, nL.xy, round_ ) ) * ( 1. - .9 * vLine * hides( q2, nL.xy, LINE ) );
        IncidentLight directLight; directLight.visible = true;
        for ( int i = -1; i <= 1; i ++ ) {
          vec3 d = vec3( lamp - q2, float( i ) * P2 - w2 ); float l2 = dot( d, d ); d /= sqrt( l2 );
          directLight.direction = normalize( ( viewMatrix * vec4( oW * d.x + vec3( 0., d.y, 0. ) + aW * d.z, 0. ) ).xyz );
          directLight.color = vec3( 1., .945, .86 ) * uLamp.z * seen * mix( .07, 1., smoothstep( -.35, .3, d.y ) ) / ( l2 + .5 );
          RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
        }
        vec3 irradiance = mix( vec3( .50, .47, .43 ), vec3( .98, .96, .92 ), nL.y * .5 + .5 ) * 1.25;`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        iblIrradiance = vec3( 0. );`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= open_; reflectedLight.indirectSpecular *= mix( .35, 1., open_ );`)
      .replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * vSurf.z;
        #include <opaque_fragment>`);
  };
  return m;
}
/** Materials for the parts and the swept walls of one tunnel */
export const room = shape => ({ surface: make(false, shape), swept: make(true, shape) });
const lhc = room(LHC);
export const { surface, swept } = lhc;
/** Turn the reflections with the tunnel */
export function turnTo(angle, { surface, swept } = lhc) { for (const m of [surface, swept]) m.envMapRotation.y = angle; }

/** Collects solids of different paints into one geometry */
export class Kit {
  p = []; n = []; c = []; s = [];
  add(solid, paint) { for (const v of solid.p) this.p.push(v); for (const v of solid.n) this.n.push(v); for (let i = solid.p.length/3; i--;) { this.c.push(...paint.c); this.s.push(...paint.s); } return this; }
  geo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('surf', this.s, 4); return g; }
}
const EU = new THREE.Euler(), M4 = new THREE.Matrix4(), QT = new THREE.Quaternion();
/** Put instance i at a path position or frame, relative to (x0, z0). k: stretch along the beam, out: metres outward, flip: -1 turns it round,
    r: radius of the round vessel that shades it (negative for none), line: is the helium line beside it, lit: place in the cross-section used for the light, if it is not where the part stands */
export function putAt(mesh, i, where, x0 = 0, z0 = 0, { k = 1, out = 0, flip = 1, r = VESSEL, line = true, lit = out } = {}) {
  const p = typeof where === 'number' ? at(where) : where;
  mesh.setMatrixAt(i, M4.compose(new THREE.Vector3(p.x+p.ox*out-x0, p.y ?? 0, p.z+p.oz*out-z0), QT.setFromEuler(EU.set(flip*(p.pitch ?? 0), p.turn+(flip < 0 ? Math.PI : 0), 0, 'YXZ')), new THREE.Vector3(1, 1, k))); mesh.geometry.attributes.place.setXYZW(i, p.s, lit, flip*(line ? 1 : 2), r);
}
export function instanced(geometry, count, material = surface) {
  const g = new THREE.BufferGeometry(); for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.setAttribute('place', new THREE.InstancedBufferAttribute(new Float32Array(4*count), 4)); return new THREE.InstancedMesh(g, material, count);
}
