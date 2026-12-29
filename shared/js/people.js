// Human figures for scale, 1.75 m tall
import * as THREE from 'three';
import { PI, TAU } from './util.js';
import { S } from './solid.js';
import { makeMat } from './material.js';
import { put } from './systems.js';

function man() {
  const b = S(), h = S(), k = S(); b.rod([-.09,.08,0],[-.085,.86,0],.068,10).rod([.09,.08,.0],[.085,.86,0],.068,10); b.box(-.14,-.04,0,.09,-.08,.17).box(.04,.14,0,.09,-.08,.17);
  const up = new THREE.Matrix4().makeRotationX(-PI/2);
  k.add(S().revolve([[0,.82],[.16,.84],[.155,1.05],[.19,1.36],[.10,1.46],[0,1.47]],18,0,TAU,true), up); k.rod([-.2,1.38,0],[-.27,.86,.05],.045,8).rod([.2,1.38,0],[.27,.86,.05],.045,8);
  h.add(S().revolve([[0,1.45],[.05,1.45],[.055,1.5],[.095,1.56],[.095,1.62],[0,1.63]],16,0,TAU,true), up);
  const c = S().add(S().revolve([[.0,1.631],[.135,1.631],[.115,1.69],[.06,1.745],[0,1.75]],18,0,TAU,true), up); return [b,k,h,c];
}
/** list: [x, floor height, z, angle]. Also tells the walking code where the figures stand. Returns the meshes */
export function addPeople(sys, list) {
  const mats = [makeMat(sys,0x2b3a55,0,.8), makeMat(sys,0xd9691e,0,.7), makeMat(sys,0xb98a6a,0,.6), makeMat(sys,0xe9e6da,0,.35)]; // trousers, vest, skin, helmet
  const at = (x, y, z, a) => new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z), M = list.map(q => at(...q));
  sys.people = [...sys.people ?? [], ...list];
  return man().map((g, i) => put(sys, g, mats[i], M));
}
