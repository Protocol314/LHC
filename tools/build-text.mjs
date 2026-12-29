// Writes text/en.html and text/ko.html: everything the pages say, without 3D and without scripts. For browsers without WebGL 2 or JavaScript, and for reading
// node tools/build-text.mjs          writes the two files. Run it after a change of the texts (tests/m6-offline.test.mjs compares them)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tableOf } from '../js/table.js';
import { SCENES } from '../js/text.js';

const ROOT = new URL('../', import.meta.url), IDS = ['ATLAS', 'CMS', 'ALICE', 'LHCb'];
const SAY = {
  en: { lang: 'en', title: 'The LHC and its detectors as text', intro: 'This page holds the texts and figures of the 3D pages. It needs neither WebGL nor JavaScript.', three: 'To see the 3D model',
    webgl: 'The 3D pages need WebGL 2. Turn on hardware acceleration in the settings of the browser, or try another browser or device, and then open', here: 'the 3D page', local: 'A copy on your own disk needs a small local web server. In its folder run', open: 'and open',
    way: 'The way of the protons', caption: 'One shot of protons, from the source to the LHC', head: ['Machine', 'Time', 'Kinetic energy', 'Bunches', 'What happens'], none: 'long pulse', places: 'Machines and lines before the LHC', points: 'Points around the ring', words: 'Words', parts: 'Parts', other: '이 글을 한국어로 읽기', picture: name => `Cutaway model of ${name}`, contents: 'Contents' },
  ko: { lang: 'ko', title: '글로 읽는 LHC와 검출기', intro: '3D 페이지에 나오는 설명과 수치를 글로 모았습니다. WebGL이나 JavaScript가 없어도 읽을 수 있습니다.', three: '3D 모델을 보려면',
    webgl: '3D 페이지에는 WebGL 2가 필요합니다. 브라우저 설정에서 하드웨어 가속을 켜거나 다른 브라우저나 기기에서 다시 열어 보세요:', here: '3D 페이지', local: '디스크에 받아 둔 사본은 로컬 웹 서버로 엽니다. 그 폴더에서 다음 명령을 실행하고', open: '다음 주소를 여세요:',
    way: '양성자가 지나는 길', caption: '한 번에 쏜 양성자가 LHC에 들어가기까지', head: ['가속기', '걸리는 시간', '운동에너지', '번치 수', '하는 일'], none: '긴 펄스', places: 'LHC 앞의 가속기와 이송선', points: '링을 따라 있는 지점', words: '용어', parts: '구성 요소', other: 'Read this in English', picture: name => `${name} 단면 모델`, contents: '차례' },
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), facts = list => list?.length ? `<dl>${list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '';
const energy = v => v < 1 ? `${+(v*1000).toPrecision(3)} MeV` : `${+v.toPrecision(3)} GeV`, range = (a, b) => a === b ? a : `${a} → ${b}`;

export async function textPage(lang) {
  const load = async f => (await import(new URL(`shared/locales/${lang}/${f}.js`, ROOT))).default, [ring, common, ...pages] = await Promise.all(['ring', 'common', ...IDS.map(s => s.toLowerCase())].map(load)), T = SAY[lang], P = ring.place;
  const place = id => `<section id="${id}"><h3>${esc(P[id].name)}</h3><p>${esc(P[id].text)}</p>${facts(P[id].facts)}</section>`, steps = Object.values(ring.stage.chain);
  const rows = tableOf('chain').map((r, i) => { const s = steps[i], [a, b] = r.energy.map(energy), [m, n] = r.bunches.map(v => v ?? T.none); return `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.time)}</td><td>${range(a, b)}</td><td>${range(m, n)}</td><td>${esc(s.text)}</td></tr>`; });
  const detector = (id, o) => `<section id="${id}"><h2>${esc(o.page.name)}</h2><p>${esc(o.page.size)}. ${esc(P[id.toLowerCase()].text)}</p><img src="../${id}/assets/og-image.jpg" width="1200" height="630" loading="lazy" alt="${esc(T.picture(id))}"><h3>${T.parts}</h3>${Object.values(o.part).map(p => `<h4>${esc(p.name)}</h4><p>${esc(p.text)}</p>${facts(p.spec)}`).join('\n')}</section>`;
  const toc = [['way', T.way], ['places', T.places], ['points', T.points], ...IDS.map((id, i) => [id, pages[i].page.name]), ['words', T.words]];
  return `<!DOCTYPE html>
<html lang="${lang}">
<!-- Written by tools/build-text.mjs from shared/locales. Change the texts there -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.title}</title>
<meta name="description" content="${esc(T.intro)}">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="text.css">
</head>
<body>
<header><h1>${T.title}</h1><p>${T.intro}</p><p><a href="${lang === 'en' ? 'ko' : 'en'}.html" lang="${lang === 'en' ? 'ko' : 'en'}">${T.other}</a></p></header>
<section id="three"><h2>${T.three}</h2><p>${T.webgl} <a href="../index.html">${T.here}</a>.</p><p>${T.local} <code>python -m http.server 8000 --bind 127.0.0.1</code> ${T.open} <code>http://127.0.0.1:8000/</code></p></section>
<nav aria-label="${T.contents}"><ul>${toc.map(([id, name]) => `<li><a href="#${id}">${esc(name)}</a></li>`).join('')}</ul></nav>
<main>
<section id="way"><h2>${T.way}</h2><p>${esc(P.injectors.text)}</p><div class="wide" tabindex="0"><table><caption>${T.caption}</caption><thead><tr>${T.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('\n')}</tbody></table></div></section>
<section id="places"><h2>${T.places}</h2>${['linac4', 'booster', 'ps', 'sps', 'cavities', 'tt10', 'ti2', 'ti8', ...SCENES.filter(e => e.parent === 'areas').map(e => e.id)].map(place).join('\n')}</section>
<section id="points"><h2>${T.points}</h2>${facts(P.ring.facts)}${['inject2', 'point3', 'point4', 'point6', 'dump', 'point7', 'inject8', ...SCENES.filter(e => e.parent === 'atlas').map(e => e.id), 'tunnel'].map(place).join('\n')}</section>
${IDS.map((id, i) => detector(id, pages[i])).join('\n')}
<section id="words"><h2>${T.words}</h2><dl class="list">${Object.values(common.word).map(w => `<dt>${esc(w.name)}</dt><dd>${esc(w.text)}</dd>`).join('')}</dl></section>
</main>
</body>
</html>
`;
}
if (process.argv[1] && import.meta.url.endsWith('/build-text.mjs') && fileURLToPath(import.meta.url) === process.argv[1]) for (const lang of ['en', 'ko']) writeFileSync(new URL(`text/${lang}.html`, ROOT), await textPage(lang));
