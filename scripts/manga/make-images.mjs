// 解説漫画の画像をそろえる（Claude が作画を受け取ったときに手元で1回動かす。CI では動かさない）。
//   node scripts/manga/make-images.mjs <slug> <ChatGPT で作った漫画の画像（PNG/JPEG）>
// src/data/manga/<slug>.ts（MangaItem）を読み、public/manga/<slug>/ に次の3枚を JPEG で出す。
//   manga.jpg  漫画を 1080×1350（4:5。Instagram のフィードの縦長の上限）の白地に収め、アカウント名を小さく入れたもの
//   card.jpg   まとめカード（card の見出し・要点・案内・出典）。1080×1350
//   og.jpg     ページの OGP 画像（1200×630）。題名と漫画の上の部分
// 法令の言い回しは card に書く（漫画の吹き出しは崩れやすいので、正確さはこちらで担保する）。
// Playwright（Chromium）で HTML を撮影する。リポジトリの依存には入れず、入っている環境（Claude の作業環境など）で動かす。
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const ROOT = path.resolve(import.meta.dirname, '../..')
const [slug, src] = process.argv.slice(2)
if (!slug || !src) {
  console.error('使い方: node scripts/manga/make-images.mjs <slug> <漫画の画像>')
  process.exit(1)
}
const dataFile = path.join(ROOT, 'src/data/manga', `${slug}.ts`)
if (!fs.existsSync(dataFile)) {
  console.error(`${path.relative(ROOT, dataFile)} がありません（先に MangaItem を書く）`)
  process.exit(1)
}
const item = (await import(dataFile)).default
const { chromium } = createRequire(import.meta.url)('playwright')

const HANDLE = '@meru_soft_jp'
const SITE_HOST = 'meru-soft.com'
const FONT = `'Noto Sans CJK JP', 'Noto Sans JP', 'IPAPGothic', 'IPAGothic', sans-serif`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const ext = path.extname(src).toLowerCase()
const dataUrl = `data:image/${ext === '.png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(src).toString('base64')}`

const page = (w, h, body, css) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${w}px; height: ${h}px; overflow: hidden; font-family: ${FONT}; color: #0f2a3a; background: #fff; }
  ${css}
</style></head><body>${body}</body></html>`

const mangaHtml = page(1080, 1350, `
  <img class="m" src="${dataUrl}">
  <div class="handle">${esc(HANDLE)}</div>`, `
  body { display: flex; align-items: center; justify-content: center; padding: 24px 24px 56px; }
  .m { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
  .handle { position: absolute; right: 28px; bottom: 16px; font-size: 24px; color: #6b8594; }`)

const cardHtml = page(1080, 1350, `
  <div class="top"><span class="badge">解説漫画 第${item.no}話</span><span class="topic">${esc(item.topic)}</span></div>
  <div class="main">
    <h1>${esc(item.card.heading)}</h1>
    <ol>${item.card.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
    <div class="cta">${esc(item.card.cta)}</div>
  </div>
  <div class="foot"><span>出典：${esc(item.card.source)}</span><span>${esc(SITE_HOST)}　${esc(HANDLE)}</span></div>`, `
  body { padding: 80px 84px 56px; display: flex; flex-direction: column;
    background: linear-gradient(180deg, #e6f4fb 0, #f5fafd 220px, #ffffff 420px); }
  .top { display: flex; flex-direction: column; gap: 14px; }
  .badge { align-self: flex-start; font-size: 28px; font-weight: 700; color: #fff; background: #0f7fb3; border-radius: 8px; padding: 6px 18px; }
  .topic { font-size: 28px; color: #0f5d84; }
  .main { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  h1 { font-size: ${item.card.heading.length > 20 ? 56 : 64}px; font-weight: 800; line-height: 1.3; margin-bottom: 48px; word-break: auto-phrase; }
  ol { list-style: none; counter-reset: n; display: flex; flex-direction: column; gap: 34px; }
  li { counter-increment: n; position: relative; padding-left: 66px; font-size: 36px; line-height: 1.55; }
  li::before { content: counter(n); position: absolute; left: 0; top: 2px; width: 46px; height: 46px; border-radius: 50%;
    background: #7cc8ea; color: #fff; font-weight: 800; font-size: 28px; display: flex; align-items: center; justify-content: center; }
  .cta { font-size: 30px; line-height: 1.5; color: #0f5d84; background: #e6f4fb; border-left: 8px solid #0f7fb3; border-radius: 6px; padding: 22px 26px; margin-top: 52px; }
  .foot { margin-top: 32px; display: flex; justify-content: space-between; gap: 24px; font-size: 22px; color: #6b8594; line-height: 1.5; }`)

const ogHtml = page(1200, 630, `
  <div class="text"><div class="badge">解説漫画 第${item.no}話</div><h1>${esc(item.title)}</h1><p>${esc(item.topic)}</p><div class="brand">MeruSoft　${esc(SITE_HOST)}</div></div>
  <div class="crop"><img src="${dataUrl}"></div>`, `
  body { display: flex; background: radial-gradient(circle at 15% 15%, #d6eefa 0, #f5fafd 45%, #ffffff 100%); }
  .text { flex: 1; padding: 64px 40px 56px 72px; display: flex; flex-direction: column; }
  .badge { align-self: flex-start; font-size: 26px; color: #0f5d84; background: #e6f4fb; border-radius: 8px; padding: 6px 16px; }
  h1 { font-size: ${item.title.length > 12 ? 58 : 70}px; font-weight: 800; line-height: 1.25; margin-top: 28px; word-break: auto-phrase; }
  p { font-size: 30px; color: #4a6372; margin-top: 20px; line-height: 1.5; word-break: auto-phrase; flex: 1; }
  .brand { font-size: 24px; color: #6b8594; }
  .crop { width: 460px; height: 630px; overflow: hidden; border-left: 1px solid #d9e8f0; }
  .crop img { width: 100%; display: block; }`)

const outDir = path.join(ROOT, 'public/manga', slug)
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [name, html, w, h] of [['manga', mangaHtml, 1080, 1350], ['card', cardHtml, 1080, 1350], ['og', ogHtml, 1200, 630]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
    await p.setContent(html, { waitUntil: 'load' })
    const out = path.join(outDir, `${name}.jpg`)
    await p.screenshot({ path: out, type: 'jpeg', quality: 88 })
    await p.close()
    console.log(`${path.relative(ROOT, out)}（${Math.round(fs.statSync(out).size / 1024)} KB）`)
  }
} finally {
  await browser.close()
}
