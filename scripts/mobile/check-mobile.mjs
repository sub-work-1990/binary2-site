// スマホ幅（既定 375px）で全ページを開き、横にはみ出す（横スクロールが出る・右が切れる）ページを見つける。
// 使い方: node scripts/mobile/check-mobile.mjs --dist dist [--width 375] [--shots 出力フォルダ]
//   --shots を付けると、全ページの縦長スクリーンショットも保存する（目で見る確認用）
// はみ出しが1つでもあれば終了コード1。横スクロールの箱（overflow-x: auto/scroll）は、中身が箱より広ければ数える（わざと横に流すものは data-mobile-scroll を付ける）。左の画面外へ隠した要素（スパム対策の欄など）は数えない。
import { createServer } from 'node:http';
import { readFile, stat, readdir, mkdir } from 'node:fs/promises';
import { join, extname, relative, resolve } from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const DIST = resolve(opt('--dist', 'dist'));
const WIDTH = Number(opt('--width', '375'));
const SHOTS = opt('--shots', '');
// 1px 未満の丸めのずれは見逃す
const TOLERANCE_PX = 1;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.mid': 'audio/midi',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

async function listHtml(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await listHtml(p)));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function toUrlPath(file) {
  const rel = relative(DIST, file).split('\\').join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = join(DIST, p);
    if (!file.startsWith(DIST)) throw new Error('外側');
    const s = await stat(file).catch(() => null);
    if (s?.isDirectory()) file = join(file, 'index.html');
    else if (!s) file = file + '.html';
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const context = await browser.newContext({ viewport: { width: WIDTH, height: 812 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
// 外部（GA4・フォントのCDNなど）には出ない
await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
if (SHOTS) await mkdir(SHOTS, { recursive: true });

const pages = (await listHtml(DIST)).map(toUrlPath).sort();
const problems = [];
for (const path of pages) {
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  const found = await page.evaluate(({ width, tol }) => {
    const scrollable = (el) => {
      for (let a = el.parentElement; a; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return a !== document.body && a !== document.documentElement;
      }
      return false;
    };
    const describe = (el) => {
      const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
      return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls}${text ? ` 「${text}」` : ''}`;
    };
    const over = [];
    for (const el of document.body.querySelectorAll('*')) {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || st.position === 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > width + tol) {
        if (scrollable(el)) continue;
        // 親もはみ出しているなら、いちばん外側だけを出す
        const p = el.parentElement;
        if (p && p !== document.body) {
          const pr = p.getBoundingClientRect();
          if (pr.right > width + tol && !scrollable(p)) continue;
        }
        over.push(`${describe(el)}（右端 ${Math.round(r.right)}px）`);
      }
    }
    // 箱は収まっていても、中の文字（長い URL・英単語）が箱の外へあふれて画面からはみ出すもの
    const spill = [];
    for (const el of document.body.querySelectorAll('*')) {
      const st = getComputedStyle(el);
      if (st.overflowX !== 'visible' || st.display === 'none' || st.display === 'inline') continue;
      const r = el.getBoundingClientRect();
      if (r.right <= width + tol && el.scrollWidth > el.clientWidth + tol && r.left + el.scrollWidth > width + tol && !scrollable(el)) spill.push(el);
    }
    // いちばん内側の箱だけを出す（外側の箱は中の箱のあふれを受けているだけ）
    for (const el of spill) {
      if (!spill.some((o) => o !== el && el.contains(o))) over.push(`文字のあふれ ${describe(el)}（中身 ${el.scrollWidth}px / 幅 ${el.clientWidth}px）`);
    }
    // 横スクロールの箱でも、中身が箱より広いとスマホでは「右が切れている」ように見える。
    // わざと横に流す表（列の多い計算結果など）だけ data-mobile-scroll を付けて許す
    for (const el of document.body.querySelectorAll('*')) {
      const ox = getComputedStyle(el).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + tol && !el.closest('[data-mobile-scroll]')) {
        over.push(`横スクロールの箱 ${describe(el)}（中身 ${el.scrollWidth}px / 幅 ${el.clientWidth}px）`);
      }
    }
    return { scrollWidth: document.documentElement.scrollWidth, over: over.slice(0, 5) };
  }, { width: WIDTH, tol: TOLERANCE_PX });
  if (found.scrollWidth > WIDTH + TOLERANCE_PX || found.over.length) problems.push({ path, ...found });
  if (SHOTS) {
    const name = (path === '/' ? 'index' : path.replace(/^\/|\/$/g, '').replace(/[/.]/g, '_')) + '.png';
    await page.screenshot({ path: join(SHOTS, name), fullPage: true });
  }
  await page.close();
}
await browser.close();
server.close();

console.log(`スマホ幅 ${WIDTH}px で ${pages.length} ページを確認`);
if (problems.length) {
  console.log(`横にはみ出すページ: ${problems.length}`);
  for (const p of problems) {
    console.log(`- ${p.path}（ページの幅 ${p.scrollWidth}px）`);
    for (const o of p.over) console.log(`    ${o}`);
  }
  process.exit(1);
}
console.log('はみ出しなし');
