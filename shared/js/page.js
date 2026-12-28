// Markup shared by the detector pages. index.html holds the canvas, the left panel with the title, and the loading message
const canvas = document.getElementById('c'), left = document.getElementById('left');

canvas.insertAdjacentHTML('afterend', `
<svg id="overlay" aria-hidden="true"></svg>
<div id="labels"></div>
<div id="toggles"><button data-p="left" aria-expanded="false">Components</button><button data-p="right" aria-expanded="false">Section and info</button></div>`);

left.insertAdjacentHTML('beforeend', '<section id="tree"></section>');

left.insertAdjacentHTML('afterend', `
<aside class="panel" id="right" aria-label="Section and information">
  <section>
    <h2>Section cut</h2>
    <div class="seg" id="mode" role="group" aria-label="Cut type">
      <button data-m="none">None</button><button data-m="wedge">Wedge</button><button data-m="x">Side</button><button data-m="z">Cross</button>
    </div>
    <div id="cutf"></div>
  </section>
  <section>
    <h2>Display</h2>
    <label class="chk"><input type="checkbox" id="oLab" checked>Labels</label>
    <label class="chk"><input type="checkbox" id="oDim">Dimension lines</label>
    <label class="chk"><input type="checkbox" id="oHi">High-resolution rendering</label>
    <div class="acts"><button type="button" class="btn" id="reset">Reset view and settings</button></div>
  </section>
  <section id="info" aria-live="polite"></section>
</aside>
<nav id="dock" aria-label="Views">
  <div id="modes">
    <div class="seg" role="group" aria-label="Camera mode"><button type="button" id="orbit" aria-pressed="true">Orbit</button><button type="button" id="walk" aria-pressed="false">Walk</button></div>
    <div id="walkbar" hidden>
      <div class="where"><output id="level"></output><span id="tip"></span></div>
      <div class="lift"><button type="button" class="btn" id="down" title="Down one level (Q)">Down</button><button type="button" class="btn" id="up" title="Up one level (E)">Up</button></div>
      <div id="pad" role="group" aria-label="Move"><button type="button" class="btn" data-k="KeyA" aria-label="Left">←</button><button type="button" class="btn" data-k="KeyW" aria-label="Forward">↑</button><button type="button" class="btn" data-k="KeyS" aria-label="Back">↓</button><button type="button" class="btn" data-k="KeyD" aria-label="Right">→</button></div>
      <p class="keys"><kbd>WASD</kbd> walk <kbd>Shift</kbd> run <kbd>Q E</kbd> level <kbd id="count"></kbd> views <kbd>H</kbd> hide UI <kbd>Esc</kbd> cursor</p>
    </div>
    <button type="button" class="btn" id="hide" title="Hide all panels (H)">Hide UI</button>
  </div>
  <div id="views"></div>
</nav>
<button type="button" class="btn" id="show" title="Show all panels (H)">Show UI <kbd>H</kbd></button>
<div id="aim" aria-hidden="true"></div>`);
