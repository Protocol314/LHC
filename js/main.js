// Entry point: build the model, then start rendering
import * as THREE from 'three';
import { $ } from './util.js';
import { renderer, camera, controls } from './scene.js';
import { SYS, steps } from './systems.js';
import { cut, state, updateCut, applyAll } from './state.js';
import { buildTree, buildCut, select, setCut, VIEWS } from './ui.js';
import { fit, flyTo } from './camera.js';
import { buildOverlay } from './labels.js';
import { resize, draw, loop } from './render.js';
import './detector/index.js';
import './picking.js';

(async () => {
  try {
    for (const [label, fn] of steps) { $('loadmsg').textContent = `Building: ${label}`; await new Promise(r => setTimeout(r)); fn(); }
    $('loadmsg').textContent = 'Preparing shaders'; await new Promise(r => setTimeout(r));
    for (const s of Object.values(SYS)) s.clip0 = s.clip;
    buildTree(); buildCut(); buildOverlay(); select(null); updateCut(); applyAll(); resize();
    controls.target.set(...VIEWS[0][1].slice(3)); camera.position.set(...VIEWS[0][1].slice(0,3)).sub(controls.target).multiplyScalar(fit()).add(controls.target);
    controls.update(); draw(); $('load').remove(); requestAnimationFrame(loop);
    window.ATLAS = { THREE, SYS, cut, setCut, flyTo, camera, controls, renderer, draw, select, state };
  } catch (e) { console.error(e); window.bootFail('Something went wrong while building the model. See the browser console for details.'); }
})();
