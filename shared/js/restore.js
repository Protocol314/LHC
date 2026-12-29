// A scene of a detector page: read from the address, and written for "Share this scene"
import { $ } from './util.js';
import { site } from './site.js';
import { SYS } from './systems.js';
import { cut, state, applySys, setMode } from './state.js';
import { getLocale, setLocale } from './i18n.js';
import { isScene, decodeScene, encodeScene } from './scene-link.js';
import { shareBox, notice } from './share.js';
import { select, setCut, setWalk, syncTree, closePanels, lastView, goView } from './ui.js';
import { showDims } from './labels.js';
import { startLesson, lessonState, demoIds } from './lessons/controller.js';

const all = () => Object.values(SYS), rules = () => ({ kind: 'detector', first: site.views[0][0], views: site.views.map(v => v[0]), parts: Object.fromEntries(all().map(s => [s.id, !s.fixed])), bounds: site.bounds, demos: demoIds(), events: site.events?.ids ?? [] });
/** Only what differs from the start of the page is named, except for the cut */
export function sceneNow() {
  const uncut = all().filter(s => !s.fixed && !s.clip).map(s => s.id), same = all().every(s => s.fixed || s.clip === s.clip0), { mode, a, w, z0, x, z } = cut;
  return encodeScene({ lang: getLocale(), view: lastView(), part: state.selected, cut: { mode, a, w, z0, x, z }, labels: $('oLab').checked, dims: $('oDim').checked, visible: all().every(s => s.on) ? null : all().filter(s => s.on).map(s => s.id), opacity: Object.fromEntries(all().filter(s => s.opacity < 1).map(s => [s.id, Math.round(s.opacity*100)])), uncut: same ? null : uncut, demo: lessonState().demo, event: site.events?.current() ?? null }, rules());
}
/* The order matters: view, lesson, parts, cut, selection, marks. A lesson brings its own cut and parts, and what the address names goes on top */
function open(s) {
  setWalk(false); setMode('none', null, 'reset'); closePanels(true); const view = goView(s.view, true); $('oLab').checked = s.labels; showDims(s.dims);
  for (const p of all()) Object.assign(p, { on: true, opacity: 1, clip: p.clip0 }); setCut(view[2]); select(null);
  if (s.demo) { startLesson(s.demo, null, s.part); if (state.fly) state.fly.t = 1; }
  for (const p of all()) { if (s.visible) p.on = s.visible.includes(p.id); if (p.id in s.opacity) p.opacity = s.opacity[p.id]/100; if (s.uncut && !p.fixed) p.clip = !s.uncut.includes(p.id); applySys(p); }
  if (s.cut) setCut(s.cut); if (s.part) select(s.part, false); syncTree(); if (s.event) site.events.open(s.event);
}
/** Sets up the scene the address names, if it names one. A refused address gives the start view */
export function openHash() {
  if (!isScene(location.hash)) return; const { scene, error, ignored = [] } = decodeScene(location.hash, rules()); open(scene ?? { view: site.views[0][0], labels: true, dims: false, opacity: {}, cut: site.cut });
  if (error) { console.warn(`Scene refused: ${error}`); notice('share.refused'); } else notice(ignored.length ? 'share.ignored' : null); if (scene?.lang && scene.lang !== getLocale()) setLocale(scene.lang, { keep: false });
}
export function setupShare() { $('oLab').closest('section').append(...shareBox(sceneNow)); addEventListener('hashchange', openHash); }
