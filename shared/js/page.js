// Markup shared by the detector pages. index.html holds the canvas, the left panel with the title, and the loading message
// The texts follow once the locale files are there: data-t names the key of a text, data-t-label that of an accessible name, data-t-title that of a tooltip
import { languageButtons } from './i18n.js';
import { wordList, textLink } from './words.js';
const canvas = document.getElementById('c'), left = document.getElementById('left');

canvas.insertAdjacentHTML('afterend', `
<svg id="overlay" aria-hidden="true"></svg>
<div id="labels"></div>
<p id="brief"><b></b> <span></span></p>
<div id="toggles"><button data-p="left" aria-expanded="false" aria-controls="left" data-t="part.components"></button><button data-p="right" aria-expanded="false" aria-controls="right" data-t="part.panel"></button></div>`);

left.insertAdjacentHTML('beforeend', '<section id="tree"></section>');

left.insertAdjacentHTML('afterend', `
<aside class="panel" id="right" data-t-label="part.panelLabel">
  <section id="lessons" hidden></section>
  <section>
    <h2 data-t="part.section"></h2>
    <div class="seg" id="mode" role="group" data-t-label="part.cutType">
      <button data-m="none" data-t="part.none"></button><button data-m="wedge" data-t="part.wedge"></button><button data-m="x" data-t="part.side"></button><button data-m="z" data-t="part.cross"></button>
    </div>
    <div id="cutf"></div>
  </section>
  <section>
    <h2 data-t="ui.display"></h2>
    <label class="chk"><input type="checkbox" id="oLab" checked><span data-t="ui.labels"></span></label>
    <label class="chk"><input type="checkbox" id="oDim"><span data-t="part.dimensions"></span></label>
    <label class="chk"><input type="checkbox" id="oHi"><span data-t="part.sharp"></span></label>
    <div class="acts"><button type="button" class="btn" id="reset" data-t="part.reset"></button></div>
  </section>
  <section id="info"></section>
  <section id="words"></section>
</aside>
<nav id="dock" data-t-label="ui.views">
  <div id="modes">
    <div class="seg" role="group" data-t-label="walk.mode"><button type="button" id="orbit" aria-pressed="true" data-t="walk.orbit"></button><button type="button" id="walk" aria-pressed="false" data-t="walk.walk"></button></div>
    <div id="walkbar" hidden>
      <div class="where"><output id="level"></output><span id="tip"></span></div>
      <div class="lift"><button type="button" class="btn" id="down" data-t="walk.down" data-t-title="walk.downTitle"></button><button type="button" class="btn" id="up" data-t="walk.up" data-t-title="walk.upTitle"></button></div>
      <div id="pad" role="group" data-t-label="walk.move"><button type="button" class="btn" data-k="KeyA" data-t-label="walk.left">←</button><button type="button" class="btn" data-k="KeyW" data-t-label="walk.forward">↑</button><button type="button" class="btn" data-k="KeyS" data-t-label="walk.backward">↓</button><button type="button" class="btn" data-k="KeyD" data-t-label="walk.right">→</button></div>
      <p class="keys"><kbd>WASD</kbd> <span data-t="walk.kWalk"></span> <kbd>Shift</kbd> <span data-t="walk.kRun"></span> <kbd>Q E</kbd> <span data-t="walk.kLevel"></span> <kbd id="count"></kbd> <span data-t="walk.kViews"></span> <kbd>H</kbd> <span data-t="walk.kHide"></span> <kbd>Esc</kbd> <span data-t="walk.kCursor"></span></p>
    </div>
    <button type="button" class="btn" id="hide" data-t="ui.hide" data-t-title="ui.hideTitle"></button>
  </div>
  <div id="views"></div>
</nav>
<button type="button" class="btn" id="show" data-t-title="ui.showTitle"><span data-t="ui.show"></span> <kbd>H</kbd></button>
<p id="status" class="hear" role="status"></p>
<div id="aim" aria-hidden="true"></div>`);

left.querySelector('section').append(languageButtons()); document.getElementById('toggles').append(languageButtons());
document.getElementById('words').append(wordList(), textLink('../'));
