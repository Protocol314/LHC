// Start-up shared by the detector pages: build the model, then start rendering
import './page.js'; // first, because the modules below look up its elements as they load
import * as THREE from 'three';
import { $ } from './util.js';
import { site } from './site.js';
import { say, translatePage } from './i18n.js';
import { renderer, camera, controls } from './scene.js';
import { SYS, steps } from './systems.js';
import { cut, state, updateCut, applyAll } from './state.js';
import { buildTree, buildCut, buildViews, select, setCut } from './ui.js';
import { fit, flyTo } from './camera.js';
import { buildOverlay } from './labels.js';
import { resize, prepare, prepareUncut, draw, loop } from './render.js';
import './picking.js';
import { setupLessons } from './lessons/controller.js';

/** config: see site.js. texts: loads the locale files. Import the detector's own patterns and parts before calling this */
export async function start(config, texts) {
  try {
    await texts(); translatePage();
    Object.assign(site, config); Object.assign(cut, site.cut);
    for (const [id, fn] of steps) { say($('loadmsg'), 'ui.building', { name: `@part.${id}.name` }); await new Promise(r => setTimeout(r)); fn(); }
    say($('loadmsg'), 'ui.shaders'); await new Promise(r => setTimeout(r));
    for (const s of Object.values(SYS)) s.clip0 = s.clip;
    const pose = site.views[0][1];
    buildTree(); buildCut(); buildViews(); buildOverlay(); setupLessons(); select(null); updateCut(); applyAll(); resize();
    controls.target.set(...pose.slice(3)); camera.position.set(...pose.slice(0,3)).sub(controls.target).multiplyScalar(fit()).add(controls.target);
    controls.update(); await prepare(); draw(); $('load').remove(); requestAnimationFrame(loop);
    window[site.id] = { THREE, SYS, cut, setCut, flyTo, camera, controls, renderer, draw, select, state };
    prepareUncut();
  } catch (e) { console.error(e); window.bootFail('build'); }
}
