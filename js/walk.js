// Eye-level mode: walk on the cavern floor and the access walkways
import * as THREE from 'three';
import { $, PI, D2R, FLOOR, DECKS, sin, cos, tan, abs, min, max, hypot } from './util.js';
import { canvas, camera, controls } from './scene.js';
import { SYS } from './systems.js';
import { cut, state, wake, isRemoved } from './state.js';
import { calm, flyPose } from './camera.js';

const EYE = 1.65, SPEED = 2.6, RUN = 7, BODY = .3; // eye height of a 1.75 m person, m/s, m/s, body radius (m)
const LEVELS = [FLOOR, ...DECKS], DECK_X = 13.85;
const wideFov = () => innerWidth > innerHeight ? 62 : 74;
const me = { x: 0, y: FLOOR, z: 0, yaw: 0, pitch: 0, level: 0 }, vel = { x: 0, z: 0 };
let trip = null, saved = null;

/* Obstacles at body height, mirrored in x and z: [subsystem, x0, x1, z0, z1].
   One that is hidden or removed by the section cut does not block. */
const SOLID = [['support',0,5.95,0,14.1], ['tgc',0,4.6,13.3,15.25], ['mdte',0,4.6,13.7,14.5], ['mdte',0,4.6,21.25,22.05], ['support',4.4,5.7,13.2,15.35], ['support',4.4,5.7,21.25,22]];
const probe = new THREE.Vector3();
function hits(x, z, level) {
  if (SYS.support.people.some(p => abs(p[1]-LEVELS[level]) < .1 && hypot(p[0]-x, p[2]-z) < .45)) return true;
  if (level) return abs(x) < 13+BODY || abs(x) > 14.7-BODY || abs(z) > 16-BODY;
  if (abs(x) > 15-BODY || abs(z) > 26.4-BODY) return true;
  if (abs(z) < 16.2 && abs(z-4*Math.round(z/4)) < .08+BODY && (abs(abs(x)-13.1) < .08+BODY || abs(abs(x)-14.6) < .08+BODY)) return true; // walkway posts
  return SOLID.some(([id, x0, x1, z0, z1]) => { const s = SYS[id]; if (!s.g.visible) return false;
    const nx = max(x0, min(x1, abs(x)))*(x < 0 ? -1 : 1), nz = max(z0, min(z1, abs(z)))*(z < 0 ? -1 : 1); // nearest point of the box
    return hypot(nx-x, nz-z) < BODY && !(cut.mode !== 'none' && s.clip && isRemoved(probe.set(nx, FLOOR+1, nz))); });
}

const aim = (x, y, z, tx, ty, tz) => ({ yaw: Math.atan2(x-tx, z-tz), pitch: Math.atan2(ty-y-EYE, hypot(tx-x, tz-z)) });
const euler = new THREE.Euler(0, 0, 0, 'YXZ'), ahead = new THREE.Vector3();
function travel(to) {
  euler.setFromQuaternion(camera.quaternion, 'YXZ');
  const p = camera.position, turn = ((to.yaw-euler.y+PI) % (2*PI)+2*PI) % (2*PI)-PI, d = hypot(to.x-p.x, to.y+EYE-p.y, to.z-p.z);
  trip = { p0: p.clone(), p1: new THREE.Vector3(to.x, to.y+EYE, to.z), y0: euler.y, dy: turn, q0: euler.x, dq: to.pitch-euler.x, f0: camera.fov, df: to.fov-camera.fov, t: calm.matches ? 1 : 0, time: min(1.2, .35+d*.04) };
  Object.assign(me, to); vel.x = vel.z = 0; showLevel(); wake();
}
function showLevel() {
  $('level').textContent = me.level ? `Walkway ${me.level} of ${DECKS.length}` : 'Cavern floor';
  $('tip').textContent = `${lockable ? 'Click' : 'Drag'} the view to look around`;
  $('down').disabled = me.level === 0; $('up').disabled = me.level === DECKS.length;
}

/* A stop is [x, level, z, target x, y, z, field of view] */
export function walkTo([x, level, z, tx, ty, tz, fov = wideFov()]) { travel({ x, y: LEVELS[level], z, level, fov, ...aim(x, LEVELS[level], z, tx, ty, tz) }); }
/* Turn towards a part and frame it the way its orbit view does */
export function face([px, py, pz, tx, ty, tz]) {
  const size = hypot(px-tx, py-ty, pz-tz)*tan(16*D2R), d = hypot(me.x-tx, me.y+EYE-ty, me.z-tz);
  travel({ ...me, fov: max(4, min(wideFov(), 2*Math.atan(size/d)/D2R)), ...aim(me.x, me.y, me.z, tx, ty, tz) });
}
export function changeLevel(step) {
  const level = max(0, min(DECKS.length, me.level+step)); if (!state.walk || trip || level === me.level) return;
  const x = me.level ? me.x : DECK_X*(me.x < 0 ? -1 : 1), z = me.level ? me.z : max(-15.5, min(15.5, me.z));
  const at = hits(x, z, level) ? { x: DECK_X*(x < 0 ? -1 : 1), z: Math.round((z-2)/4)*4+2 } : { x, z };
  travel({ ...me, ...at, level, y: LEVELS[level], fov: camera.fov });
}
/* Go to a clicked spot. Returns false when the hit is not a surface to stand on */
export function walkToHit(h) {
  const deck = h.object.userData.deck, ground = h.object.userData.sys.id === 'cavern' && h.point.y < FLOOR+.1; if (!deck && !ground) return false;
  const level = deck ? DECKS.reduce((b, y, i) => abs(y-h.point.y) < abs(DECKS[b]-h.point.y) ? i : b, 0)+1 : 0;
  const s = h.point.x < 0 ? -1 : 1, x = s*(deck ? max(13.35, min(14.35, abs(h.point.x))) : min(14.65, abs(h.point.x))), lim = deck ? 15.65 : 26.05, z = max(-lim, min(lim, h.point.z));
  if (!hits(x, z, level)) travel({ ...me, x, z, level, y: LEVELS[level], fov: camera.fov });
  return true;
}

/* Mouse look: the pointer is captured, so moving the mouse turns the head as in a first-person game */
let lockable = false, mouse = true, freedAt = -1e4;
export const looking = () => document.pointerLockElement === canvas;
export const justFreed = () => performance.now()-freedAt < 300; // the Esc press that released the pointer
/* Ask for the pointer. Returns false when this browser or input device cannot do it, so dragging is used instead */
export function lookAround() {
  if (!lockable || !mouse) return false;
  const failed = () => { if (performance.now()-freedAt > 2000) { lockable = false; showLevel(); } }; // browsers refuse for a moment after Esc
  try { canvas.requestPointerLock()?.catch?.(failed); } catch { failed(); }
  return true;
}
addEventListener('pointerdown', e => { mouse = e.pointerType === 'mouse'; }, true);
document.addEventListener('pointerlockchange', () => {
  const on = looking(); document.body.classList.toggle('looking', on); hands.clear();
  if (!on) { freedAt = performance.now(); keys.clear(); } else if (!state.walk) document.exitPointerLock();
  wake();
});
document.addEventListener('mousemove', e => {
  if (!looking() || trip) return; const k = .0022*camera.fov/62, step = v => max(-200, min(200, v))*k; // slower when zoomed in
  me.yaw -= step(e.movementX); me.pitch = max(-1.55, min(1.55, me.pitch-step(e.movementY))); wake();
});

export function enterWalk(stop) {
  if (state.walk) return;
  saved = { p: camera.position.clone(), t: controls.target.clone() };
  state.walk = true; state.fly = null; controls.enabled = false; lockable = 'requestPointerLock' in canvas && matchMedia('(any-pointer: fine)').matches;
  walkTo(stop); canvas.focus({ preventScroll: true }); lookAround();
}
export const forgetPose = () => { saved = null; }; // a view picked while walking replaces the earlier orbit pose
export function exitWalk() {
  if (!state.walk) return false;
  state.walk = false; trip = null; keys.clear(); hands.clear(); controls.enabled = true; if (looking()) document.exitPointerLock();
  if (saved) flyPose(saved.p, saved.t);
  return !!saved;
}

export function stepWalk(dt) {
  if (trip) {
    const u = trip; u.t = min(1, u.t+dt/u.time); const k = u.t < .5 ? 4*u.t**3 : 1-(-2*u.t+2)**3/2;
    camera.position.lerpVectors(u.p0, u.p1, k); euler.set(u.q0+u.dq*k, u.y0+u.dy*k, 0, 'YXZ'); camera.fov = u.f0+u.df*k;
    if (u.t >= 1) trip = null; wake();
  } else {
    const on = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
    const f = on('KeyW','ArrowUp')-on('KeyS','ArrowDown'), r = on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'), n = hypot(f, r) || 1, v = on('ShiftLeft','ShiftRight') ? RUN : SPEED;
    const s = sin(me.yaw), c = cos(me.yaw), ease = min(1, dt*10);
    vel.x += ((-s*f+c*r)/n*v-vel.x)*ease; vel.z += ((-c*f-s*r)/n*v-vel.z)*ease;
    if (hypot(vel.x, vel.z) > .02) {
      const stuck = hits(me.x, me.z, me.level), parts = Math.ceil(hypot(vel.x, vel.z)*dt/.1); // short steps so nothing is skipped
      for (let i = 0; i < parts; i++) {
        const x = me.x+vel.x*dt/parts, z = me.z+vel.z*dt/parts;
        if (inside(x, me.z) && (stuck || !hits(x, me.z, me.level))) me.x = x; if (inside(me.x, z) && (stuck || !hits(me.x, z, me.level))) me.z = z;
      }
      wake();
    } else vel.x = vel.z = 0;
    camera.position.set(me.x, me.y+EYE, me.z); euler.set(me.pitch, me.yaw, 0, 'YXZ');
  }
  camera.quaternion.setFromEuler(euler); camera.updateMatrixWorld();
  controls.target.copy(camera.position).addScaledVector(camera.getWorldDirection(ahead), 8);
}
const inside = (x, z) => me.level ? abs(x) >= 13+BODY && abs(x) <= 14.7-BODY && abs(z) <= 16-BODY : abs(x) <= 15-BODY && abs(z) <= 26.4-BODY;

/* Keyboard: physical key codes, so the active input language does not matter */
const keys = new Set(), MOVE = /^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;
const typing = e => e.target instanceof HTMLInputElement && e.target.type === 'range' && e.code.startsWith('Arrow');
addEventListener('keydown', e => {
  if (!state.walk || e.ctrlKey || e.metaKey || e.altKey || typing(e)) return;
  if (MOVE.test(e.code)) { keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); wake(); }
  else if (e.code === 'KeyE' && !e.repeat) changeLevel(1); else if (e.code === 'KeyQ' && !e.repeat) changeLevel(-1);
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

/* Touch, or a mouse that cannot be captured: drag to look. Wheel or pinch to zoom */
const hands = new Map(), zoom = k => { if (trip) return; camera.fov = max(4, min(80, camera.fov*k)); wake(); };
const spread = () => { const [a, b] = [...hands.values()]; return hypot(a[0]-b[0], a[1]-b[1]); };
canvas.addEventListener('pointerdown', e => { if (state.walk && !looking()) { hands.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => {
  const o = hands.get(e.pointerId); if (!state.walk || !o) return;
  const before = hands.size === 2 ? spread() : 0; hands.set(e.pointerId, [e.clientX, e.clientY]);
  if (before) return zoom(before/max(1, spread()));
  if (trip || hands.size > 1) return; const k = camera.fov*D2R/innerHeight;
  me.yaw += (e.clientX-o[0])*k; me.pitch = max(-1.55, min(1.55, me.pitch+(e.clientY-o[1])*k)); wake();
});
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => hands.delete(e.pointerId));
canvas.addEventListener('wheel', e => { if (state.walk) { e.preventDefault(); zoom(Math.exp(max(-100, min(100, e.deltaY))*.0012)); } }, { passive: false });
canvas.addEventListener('contextmenu', e => { if (state.walk) e.preventDefault(); });

/* On-screen buttons */
$('up').onclick = () => changeLevel(1); $('down').onclick = () => changeLevel(-1);
document.querySelectorAll('#pad button').forEach(b => {
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); keys.add(b.dataset.k); wake(); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => keys.delete(b.dataset.k);
  b.oncontextmenu = e => e.preventDefault();
});
