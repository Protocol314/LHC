// Classic script: runs before the modules load, shows the loading animation and reports start-up problems
window.bootFail = message => {
  const el = document.getElementById('loadmsg'); document.getElementById('accel')?.remove();
  if (el) el.textContent = message ?? (location.protocol === 'file:'
    ? 'Browsers block JavaScript modules in pages opened directly from disk. Start a local web server as described in README.md.'
    : 'The scripts could not be loaded. Check your internet connection and reload the page.');
};

/* Loading animation: a simplified LHC seen from above, with two beams that swap sides in the four experiments.
   The particles only use transforms, so they keep moving while the page is busy building the model */
(() => {
  const load = document.getElementById('load'); if (!load) return;
  const N = 24, SCALE = 3.1, LANE = 4, LAP = 3600, POINTS = [0, 1, 4, 7]; // steps per octant, px per step, half distance of the beams (px), ms per turn, octants of ATLAS, ALICE, CMS and LHCb
  /* Eight arcs and eight straight sections, clockwise from ATLAS. The straight sections are longer than in reality so that they show at this size */
  const ring = []; let x = 0, y = 0, a = 168.735*Math.PI/180;
  for (let i = 0; i < 8*N; i++) { ring.push([x, y, a]); const u = i%N, bend = u > 2 && u < N-3 ? Math.PI/4/(N-6) : 0; a -= bend/2; x += Math.cos(a); y -= Math.sin(a); a -= bend/2; }
  const cx = ring.reduce((t, p) => t+p[0], 0)/ring.length, cy = ring.reduce((t, p) => t+p[1], 0)/ring.length;
  const side = i => [...POINTS, 8].reduce((t, p) => t*Math.max(-1, Math.min(1, (i/N-p)*5)), 1);
  const beam = way => ring.map(([px, py, h], i) => { const d = way*LANE*side(i); return [(px-cx)*SCALE-d*Math.sin(h), (py-cy)*SCALE-d*Math.cos(h)]; });
  const path = (points, name) => `<path class="${name}" d="M${points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z"/>`;
  const box = p => { const [bx, by, h] = ring[p*N]; return `<rect x="-13" y="-9" width="26" height="18" transform="translate(${((bx-cx)*SCALE).toFixed(1)} ${((by-cy)*SCALE).toFixed(1)}) rotate(${(-h*180/Math.PI).toFixed(1)})"/>`; };
  const beams = [beam(1), beam(-1)], accel = document.createElement('div'); accel.id = 'accel'; accel.setAttribute('aria-hidden', 'true');
  accel.innerHTML = `<svg viewBox="-115 -115 230 230">${path(ring.map(p => [(p[0]-cx)*SCALE, (p[1]-cy)*SCALE]), 'tube')}${path(beams[0], 'beam1')}${path(beams[1], 'beam2')}${POINTS.map(box).join('')}</svg>`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  beams.forEach((points, b) => {
    const way = b ? [points[0], ...points.slice(1).reverse()] : points, frames = [...way, way[0]].filter((p, i) => i%2 === 0).map(p => ({ transform: `translate(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px)` }));
    for (const train of [0, 4]) for (let k = 0; k < 4; k++) { // two trains of four bunches on opposite sides of the ring
      const dot = document.createElement('i'), at = train/8+(4-k)/48; dot.className = b ? 'beam2' : 'beam1'; accel.append(dot);
      if (still || !dot.animate) dot.style.transform = frames[Math.round(at*(frames.length-1))].transform; else dot.animate(frames, { duration: LAP, iterations: Infinity, delay: -at*LAP });
    }
  });
  load.prepend(accel);
})();
