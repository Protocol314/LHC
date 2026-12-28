// PBR material with solid patterns and filled section caps
import * as THREE from 'three';
import { GLSL_LIB, PATTERN } from './patterns.js';

const shadowLights = THREE.ShaderChunk.lights_fragment_begin
  .replaceAll('vDirectionalShadowCoord[ i ]', '( isCap ? directionalShadowMatrix[ i ] * vec4( capW, 1.0 ) : vDirectionalShadowCoord[ i ] )');

export const PLANES = [0,1,2].map(() => new THREE.Plane(new THREE.Vector3(1,0,0), 1e4));

export function makeMat(sys, color, metal, rough, pat = 'none', o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, side: o.side ?? THREE.FrontSide,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1 });
  m.clipIntersection = true; m.clipShadows = true; m.envMapIntensity = o.env ?? 1;
  m.customProgramCacheKey = () => pat;
  m.onBeforeCompile = sh => {
    sh.uniforms.uPulse = sys.pulse;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vLoc; varying vec3 vNl; varying vec3 vCamL; varying mat3 vL2V;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      mat4 mL = modelMatrix;
      #ifdef USE_INSTANCING
        mL = modelMatrix * instanceMatrix;
      #endif
      vLoc = position; vNl = normal;
      vCamL = ( cameraPosition - mL[3].xyz ) * mat3( mL ); vL2V = mat3( viewMatrix ) * mat3( mL );`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLoc; varying vec3 vNl; varying vec3 vCamL; varying mat3 vL2V;
      uniform float uPulse;
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
      #endif
      ${GLSL_LIB}
      void pat( in vec3 Q, in vec3 N, in bool cap, inout vec3 c, inout float ro, inout float me, inout vec3 dn ){ ${PATTERN[pat]} }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      /* Section cap: where a cut solid shows its back face, intersect the view ray with the cutting plane and shade the cap there */
      bool isCap = false; float capT = 1.0; vec3 capN = vec3( 0.0 ); vec3 capW = vec3( 0.0 );
      #if NUM_CLIPPING_PLANES > 0
        if ( ! gl_FrontFacing ) {
          vec3 P = - vViewPosition; float ta = 0.0, tb = 1e9;
          for ( int q = 0; q < NUM_CLIPPING_PLANES; q ++ ) {
            vec4 pl = clippingPlanes[ q ]; float s = dot( P, pl.xyz );
            if ( s > 1e-7 ) { float t = - pl.w / s; if ( t < tb ) { tb = t; capN = - pl.xyz; } }
            else if ( s < - 1e-7 ) ta = max( ta, - pl.w / s );
            else if ( pl.w >= 0.0 ) tb = - 1.0;
          }
          if ( tb < 1.0 && tb > ta ) {
            isCap = true; capT = tb;
            capW = cameraPosition + ( P * tb + capN * 0.02 ) * mat3( viewMatrix );
          }
        }
      #endif
      vec3 Qp = vCamL + capT * ( vLoc - vCamL ), dN = vec3( 0.0 );`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      { vec3 Nl = isCap ? normalize( capN * vL2V ) : normalize( vNl );
        if ( isCap ) { metalnessFactor *= 0.35; roughnessFactor = max( roughnessFactor, 0.5 ); }
        float gr = vnoise( Qp * 3.1 ) * 0.6 + vnoise( Qp * 17.0 ) * 0.4;
        diffuseColor.rgb *= 0.965 + 0.07 * gr; roughnessFactor = clamp( roughnessFactor + ( gr - 0.5 ) * 0.10, 0.08, 1.0 );
        pat( Qp, Nl, isCap, diffuseColor.rgb, roughnessFactor, metalnessFactor, dN ); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if ( isCap ) { normal = normalize( capN ); nonPerturbedNormal = normal; }
      else normal = normalize( normal + vL2V * dN );`)
      .replace('#include <lights_fragment_begin>', shadowLights)
      .replace('#include <opaque_fragment>', `outgoingLight += vec3( 0.75, 0.29, 0.07 ) * uPulse;
      #include <opaque_fragment>
      #ifdef OPAQUE
        if ( isCap ) gl_FragColor.a = 0.0; // depth still holds the back face, so flag the cap for the AO pass
      #endif`);
  };
  m.userData.baseSide = m.side;
  sys.mats.push(m); return m;
}
