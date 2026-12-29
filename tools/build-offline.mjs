// Packs the five pages for a classroom without internet: node tools/build-offline.mjs [folder]    (default: dist/offline)
// Needs the internet once, to fetch Three.js. Every file of it is compared with the hash written in the pages. If anything is wrong, nothing is left behind and an earlier package stays as it was
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url)), VERSION = '0.170.0', CDN = `https://cdn.jsdelivr.net/npm/three@${VERSION}/`, VENDOR = 'vendor/three/', MARK = 'manifest.json';
export const DETECTORS = ['ATLAS', 'CMS', 'ALICE', 'LHCb'], PAGES = ['index.html', ...DETECTORS.map(d => `${d}/index.html`)];
const COPY = ['index.html', 'favicon.svg', 'LICENSE', 'css', 'js', 'shared', 'text', ...DETECTORS.flatMap(d => [`${d}/index.html`, `${d}/js`, `${d}/assets`]), 'CMS/data/dimuons-v1/events.json', 'CMS/data/dimuons-v1/manifest.json'];
/* The licence is not loaded by the pages, so its hash stands here */
const LICENCE = { file: 'LICENSE', hash: 'sha384-d/5eMf7VkNLIRIO17qKcFHDhUwA3MQdLazNPHOaru4g5EY3f7OKtLvVHCY90jcYo' };
const sri = data => `sha384-${createHash('sha384').update(data).digest('base64')}`, sha = data => createHash('sha256').update(data).digest('hex');
export const filesOf = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap(e => e.isDirectory() ? filesOf(dir, posix.join(at, e.name)) : [posix.join(at, e.name)]).sort();
/** Addresses in import and export statements, and in import('...') */
export const importsOf = code => [/(?:^|[;}\n])\s*(?:import|export)\s*(?:[\w$*{][^'"`;()]*?\bfrom\s*)?(['"])([^'"\n]+)\1/g, /\bimport\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g].flatMap(r => [...code.matchAll(r)].map(m => m[2]));

/** Everything a page of the package loads by itself has to be in the package. Returns a list of what is not */
export function check(dir) {
  const bad = [], has = f => existsSync(join(dir, f)) && statSync(join(dir, f)).isFile(), local = (from, to) => posix.normalize(posix.join(posix.dirname(from), to.split(/[?#]/)[0]));
  for (const page of PAGES) {
    const html = readFileSync(join(dir, page), 'utf8'), map = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]), three = specifier => { const [k, v] = Object.entries(map.imports).find(([k]) => k === specifier || k.endsWith('/') && specifier.startsWith(k)) ?? []; return v && v+specifier.slice(k.length); };
    for (const [tag] of html.matchAll(/<(?:link|script|img|source|iframe)\b[^>]*>/g)) { if (/rel="canonical"/.test(tag)) continue; const url = /\b(?:href|src)="([^"]*)"/.exec(tag)?.[1]; if (url && (/^(?:[a-z]+:)?\/\//.test(url) || !has(local(page, url)))) bad.push(`${page}: ${url}`); const hash = /integrity="([^"]*)"/.exec(tag)?.[1]; if (hash && sri(readFileSync(join(dir, local(page, url)))) !== hash) bad.push(`${page}: hash of ${url}`); }
    for (const [url, hash] of Object.entries(map.integrity)) if (!has(local(page, url)) || sri(readFileSync(join(dir, local(page, url)))) !== hash) bad.push(`${page}: ${url} in the import map`);
    const seen = new Set(), visit = file => { if (seen.has(file)) return; seen.add(file); if (!has(file)) { bad.push(`${page}: ${file} is missing`); return; } const code = readFileSync(join(dir, file), 'utf8');
      /* Data next to the code: const FILE = new URL('../x.json', import.meta.url), then fetch(FILE) */
      const data = new Map([...code.matchAll(/(\w+) = new URL\('(\.[^'\n]+)', import\.meta\.url\)/g)].map(m => [m[1], local(file, m[2])])); for (const f of data.values()) if (!has(f)) bad.push(`${page}: ${f} is missing`);
      if (!file.startsWith(VENDOR) && /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts/.test(code.replace(/\bfetch\((\w+), /g, (all, name) => data.has(name) ? '' : all))) bad.push(`${file}: a request of its own`);
      for (const to of importsOf(code)) if (/^\.\.?\//.test(to)) visit(local(file, to)); else { const url = three(to); if (!url || /:\/\//.test(url)) bad.push(`${file}: ${to}`); else visit(local(page, url)); } };
    visit(local(page, 'js/main.js'));
  }
  for (const f of filesOf(dir)) { if (/\.css$/.test(f) && /@import|url\((?!["']?data:)/.test(readFileSync(join(dir, f), 'utf8'))) bad.push(`${f}: loads something`); if (/^text\/.*html$/.test(f)) for (const [, url] of readFileSync(join(dir, f), 'utf8').matchAll(/<(?:link|img)[^>]*\b(?:href|src)="([^"]*)"/g)) if (!has(local(f, url))) bad.push(`${f}: ${url}`); }
  return bad;
}

const START = {
  'START.en.txt': c => `LHC and detectors, package for use without internet (${c})\r\n\r\n1. Open a terminal in this folder.\r\n2. Run: python -m http.server 8000 --bind 127.0.0.1\r\n3. Open http://127.0.0.1:8000/ in the browser of the same computer.\r\n4. Stop it with Ctrl+C.\r\n\r\nIf the page says that the scripts could not be loaded, run python serve.py instead. Some Windows computers have a wrong file type for .js, and serve.py names it itself.\r\nThe address 127.0.0.1 can be reached from this computer only. Links marked "needs internet" lead to other sites.\r\nWithout WebGL 2 or JavaScript open text/en.html. It also opens without a server.\r\nmanifest.json lists the version, size and SHA-256 of every file.\r\n\r\nLicences: LICENSE (these pages, MIT) and vendor/three/LICENSE (Three.js ${VERSION}, MIT).\r\n`,
  'START.ko.txt': c => `LHC와 검출기, 인터넷 없이 쓰는 묶음 (${c})\r\n\r\n1. 이 폴더에서 터미널을 엽니다.\r\n2. 실행: python -m http.server 8000 --bind 127.0.0.1\r\n3. 같은 컴퓨터의 브라우저에서 http://127.0.0.1:8000/ 을 엽니다.\r\n4. 끝낼 때는 Ctrl+C를 누릅니다.\r\n\r\n스크립트를 불러오지 못했다는 안내가 나오면 python serve.py 로 실행합니다. .js 파일 형식이 잘못 등록된 Windows 컴퓨터에서는 serve.py가 형식을 직접 알려 줍니다.\r\n127.0.0.1 주소는 이 컴퓨터에서만 열립니다. "인터넷 필요"라고 적힌 링크는 외부 사이트로 갑니다.\r\nWebGL 2나 JavaScript를 쓸 수 없으면 text/ko.html을 여세요. 서버 없이도 열립니다.\r\nmanifest.json에는 버전과 파일별 크기, SHA-256이 있습니다.\r\n\r\n라이선스: LICENSE (이 페이지, MIT), vendor/three/LICENSE (Three.js ${VERSION}, MIT).\r\n`,
  'serve.py': () => `# Serves this folder to this computer only: http://127.0.0.1:8000/\nimport functools, http.server, os\n\nclass Handler(http.server.SimpleHTTPRequestHandler):\n    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json"}\n\nhttp.server.ThreadingHTTPServer(("127.0.0.1", 8000), functools.partial(Handler, directory=os.path.dirname(os.path.abspath(__file__)))).serve_forever()\n`,
};
/** get: loads one file of Three.js, replaced in the tests */
export async function build(out = join(ROOT, 'dist/offline'), get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return Buffer.from(await r.arrayBuffer()); }) {
  out = resolve(out); if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, MARK))) throw new Error(`${out} holds something else. Choose another folder`); // only a package of this tool is replaced
  mkdirSync(dirname(out), { recursive: true }); const dir = mkdtempSync(`${out}-`);
  try {
    /* Three.js: the files named in the pages and whatever they import, all with a known hash */
    const known = new Map([[LICENCE.file, LICENCE.hash]]); for (const p of PAGES) for (const [url, hash] of Object.entries(JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(readFileSync(join(ROOT, p), 'utf8'))[1]).integrity)) { if (!url.startsWith(CDN)) throw new Error(`${p}: ${url} is not Three.js ${VERSION}`); const f = url.slice(CDN.length); if ((known.get(f) ?? hash) !== hash) throw new Error(`${f}: two different hashes`); known.set(f, hash); }
    await Promise.all([...known].map(async ([f, hash]) => { const data = await get(CDN+f); if (sri(data) !== hash) throw new Error(`${f}: the hash is not the one in the pages`); mkdirSync(dirname(join(dir, VENDOR, f)), { recursive: true }); writeFileSync(join(dir, VENDOR, f), data); }));
    for (const f of COPY) for (const g of statSync(join(ROOT, f)).isDirectory() ? filesOf(ROOT, f) : [f]) { mkdirSync(dirname(join(dir, g)), { recursive: true }); copyFileSync(join(ROOT, g), join(dir, g)); } // cpSync and rmSync of Node 25 end the program without a word on Windows when the path holds Korean letters
    for (const p of PAGES) { const file = join(dir, p), html = readFileSync(file, 'utf8').replaceAll(CDN, (p.includes('/') ? '../' : './')+VENDOR).replace('<html ', '<html data-offline '); writeFileSync(file, html); }
    for (const f of ['text/en.html', 'text/ko.html']) writeFileSync(join(dir, f), readFileSync(join(dir, f), 'utf8').replace('<html ', '<html data-offline '));
    const commit = (() => { try { const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim(); return git('rev-parse', '--short', 'HEAD')+(git('status', '--porcelain', '--untracked-files=no') ? ' with local changes' : ''); } catch { return 'unknown version'; } })();
    for (const [f, text] of Object.entries(START)) writeFileSync(join(dir, f), text(commit));
    const bad = check(dir); if (bad.length) throw new Error(`The package is not complete:\n${bad.join('\n')}`);
    const files = filesOf(dir).map(f => { const data = readFileSync(join(dir, f)); return { path: f, bytes: data.length, sha256: sha(data) }; }), bytes = files.reduce((n, f) => n+f.bytes, 0);
    writeFileSync(join(dir, MARK), JSON.stringify({ name: 'LHC offline', source: 'https://github.com/Protocol314/LHC', commit, dependencies: [{ name: 'three', version: VERSION, licence: 'MIT', from: CDN, folder: VENDOR }], bytes, files }, null, 1)); await rm(out, { recursive: true, force: true }); renameSync(dir, out); return { out, files: files.length+1, bytes };
  } catch (e) { await rm(dir, { recursive: true, force: true }); throw e; }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) build(process.argv[2]).then(r => console.log(`${r.out}: ${r.files} files, ${(r.bytes/1e6).toFixed(1)} MB. See START.en.txt`), e => { console.error(e.message); process.exitCode = 1; });
