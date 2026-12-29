// Classic script: runs before the modules load, shows the loading animation and reports start-up problems
/* These few texts are kept here, because they are also needed when no module can be loaded. The order of the languages is the one in i18n.js */
(() => {
  const here = document.currentScript.src, known = v => v === 'en' || v === 'ko' ? v : null, stored = () => { try { return known(localStorage.getItem('lhc.locale.v1')); } catch { return null; } };
  const lang = known(/^#(?:.*&)?v=1(?:&|$)/.test(location.hash) ? /[#&]lang=(en|ko)(?:&|$)/.exec(location.hash)?.[1] : null) ?? known(new URLSearchParams(location.search).get('lang')) ?? stored() ?? 'en', el = document.getElementById('loadmsg');
  const TEXT = {
    en: { build: 'Something went wrong while building the model. See the browser console for details.', webgl: 'WebGL 2 is not available in this browser. Turn on hardware acceleration and try again.',
      file: 'Browsers block JavaScript modules in pages opened directly from disk. Start a local web server as described in README.md, or read the text version.', text: 'Read this site as text', load: 'The scripts could not be loaded. Check your internet connection and reload the page.' },
    ko: { wait: '모델을 만드는 중', build: '모델을 만드는 중 문제가 생겼습니다. 자세한 내용은 브라우저 콘솔에 있습니다.', webgl: '이 브라우저에서는 WebGL 2를 쓸 수 없습니다. 하드웨어 가속을 켜고 다시 시도해 주세요.',
      file: '브라우저는 디스크에서 바로 연 페이지의 JavaScript 모듈을 막습니다. README.KO.md의 설명대로 로컬 웹 서버를 실행하거나, 글로 정리한 페이지를 읽어 주세요.', text: '글로 읽기', load: '스크립트를 불러오지 못했습니다. 인터넷 연결을 확인하고 페이지를 새로 고쳐 주세요.' },
  }[lang];
  document.documentElement.lang = lang; if (el && TEXT.wait) el.textContent = TEXT.wait;
  /** reason: 'build', 'webgl', or nothing when the scripts did not load */
  let failed = false; // the first reason is the right one, the others follow from it
  window.bootFail = reason => {
    if (failed || !el?.isConnected) return; failed = true; document.getElementById('accel')?.remove(); el.textContent = TEXT[reason] ?? TEXT[location.protocol === 'file:' ? 'file' : 'load']; el.setAttribute('role', 'alert');
    const p = document.createElement('p'), a = document.createElement('a'); a.href = new URL(`../../text/${lang}.html`, here); a.textContent = TEXT.text; p.append(a); el.after(p);
  };
  /* Anything else that goes wrong before the first picture would leave the loading animation running for ever */
  addEventListener('error', e => { if (e.error) window.bootFail('build'); }); addEventListener('unhandledrejection', () => window.bootFail('build'));
})();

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
