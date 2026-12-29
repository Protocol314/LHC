// Renderer, scene, camera, controls and lights
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { $ } from './util.js';

export const canvas = $('c');
export let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { window.bootFail('WebGL 2 is not available in this browser. Turn on hardware acceleration and try again.'); throw e; }
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.info.autoReset = false;

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3a3e42);
export const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 260);
camera.position.set(38, 21, 44);
export const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, zoomToCursor: true, minDistance: 0.03, maxDistance: 130, zoomSpeed: 1.1 });

{ // reflection environment modelled on the cavern ceiling lights
  const env = new THREE.Scene(), b = new THREE.BoxGeometry(1,1,1);
  const add = (c, i, s, p) => { const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(...s); m.position.set(...p); env.add(m); };
  add(0x6b7075, .55, [40,40,40], [0,0,0]);
  add(0x4a4641, .5, [38,.2,38], [0,-14,0]);
  for (const x of [-11,-4,4,11]) add(0xfff1dd, 13, [1.6,.2,30], [x,15,0]);
  add(0xdfeaf5, 3.2, [.2,10,26], [18,4,0]); add(0xffe6cc, 1.8, [.2,8,20], [-18,3,0]);
  add(0xe8eef5, 3, [16,8,.2], [0,5,18]); add(0xe8eef5, 2, [16,8,.2], [0,5,-18]);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.02).texture; scene.environmentIntensity = .62; pm.dispose();
}
const key = new THREE.DirectionalLight(0xfff0dc, 2.5);
key.position.set(24, 34, 20); key.castShadow = true;
const phone = !matchMedia('(any-pointer: fine)').matches; key.shadow.mapSize.setScalar(phone ? 2048 : 4096); // a quarter of the memory on phones and tablets
 key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 2;
Object.assign(key.shadow.camera, { left: -29, right: 29, top: 24, bottom: -24, near: 4, far: 90 });
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xcfe0f2, .55); fill.position.set(-20, 12, -26); scene.add(fill);
export const head = new THREE.DirectionalLight(0xffffff, .85); scene.add(head, head.target);
