// People for scale and the lines that stand in for the tunnel from far away
import * as THREE from 'three';
import { PI, sin, cos } from '../shared/js/util.js';
import { S } from '../shared/js/solid.js';
import { scene } from './view.js';
import { RADIUS, ring, at, lane, apart } from './ring.js';
import { strip, line } from './lines.js';

export const mat = (color, metalness = .3, roughness = .6) => new THREE.MeshStandardMaterial({ color, metalness, roughness });

/** 1.75 m tall person: trousers, vest, skin, helmet */
export function figure() {
  const up = new THREE.Matrix4().makeRotationX(-PI/2), turn = (o, line, seg) => o.add(S().revolve(line, seg, 0, 2*PI, true), up);
  const legs = S().rod([-.09,.08,0], [-.085,.86,0], .068, 12).rod([.09,.08,0], [.085,.86,0], .068, 12).box(-.14,-.04, 0,.09, -.08,.17).box(.04,.14, 0,.09, -.08,.17);
  const top = turn(S(), [[0,.82],[.16,.84],[.155,1.05],[.19,1.36],[.10,1.46],[0,1.47]], 20).rod([-.2,1.38,0], [-.27,.9,.05], .045, 10).rod([.2,1.38,0], [.27,.9,.05], .045, 10);
  const head = turn(S(), [[0,1.45],[.05,1.45],[.055,1.5],[.095,1.56],[.095,1.62],[0,1.63]], 18).rod([-.27,.9,.05], [-.275,.8,.06], .036, 8).rod([.27,.9,.05], [.275,.8,.06], .036, 8);
  return [legs, top, head, turn(S(), [[0,1.631],[.135,1.631],[.115,1.69],[.06,1.745],[0,1.75]], 20)];
}
const clothes = [mat(0x2b3a55, 0, .8), mat(0xd9691e, 0, .7), mat(0xc99a78, 0, .8), mat(0xe9e6da, 0, .4)];
export function person(x, y, z, turn = 0) {
  const g = new THREE.Group(); g.add(...figure().map((o, i) => new THREE.Mesh(o.geo(), clothes[i]))); g.position.set(x, y, z); g.rotation.y = turn; return g;
}

/* Seen from afar */
const pts = f => ring.map(p => { const q = at(p.s-1e-9); return { s: p.s, x: p.x, z: p.z, hx: p.s ? q.hx : cos(p.a), hz: p.s ? q.hz : -sin(p.a), lane: f ? f(p.s) : 0, half: f ? Math.sign(f(p.s))*apart(p.s)/2 : 0 }; });
export const ringLine = line(strip(pts()), { color: 0x59616a, width: 22, alpha: 1, order: 0 }); scene.add(ringLine);
const round = Array.from({ length: 721 }, (_, i) => { const a = 2*PI*i/720; return { s: RADIUS.circle*a, x: RADIUS.circle*sin(a), z: -RADIUS.circle*cos(a), hx: cos(a), hz: sin(a) }; });
export const circleLine = line(strip(round), { color: 0xe8eaeb, width: 1.5, dash: 160, order: 3, over: true }); circleLine.visible = false; scene.add(circleLine);
export const beamPath = pts(lane);
