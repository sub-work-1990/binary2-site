// 解説漫画を縦型のショート動画（1080×1920・9:16、約25秒）にする。音は無音か、自作の BGM（--bgm）。Instagram のリール・Threads・YouTube ショート・TikTok 用。
// make-images.mjs のあとに、Claude が手元で1回動かす（CI では動かさない。Playwright と ffmpeg が要る）。
//   node scripts/manga/make-video.mjs <slug> <ChatGPT で作った漫画の画像（PNG/JPEG）> [--bgm <曲のid>]
// --bgm：scripts/bgm/make-bgm.mjs で作った public/extra/bgm/<id>.mp3 を、頭0.3秒で立ち上げ・最後1.5秒で消して付ける
// 漫画の画像から白い余白（コマの間）を見つけてコマを切り出し、右上から読む順に1コマずつ見せ、最後にまとめカード（card.jpg）を出す。
// 出力：public/manga/<slug>/short.mp4
// - 題名と話の番号は src/data/manga/<slug>.ts（MangaItem）から読む。法令の言い回しは card.jpg（make-images.mjs が作る）に任せる
// - Threads の動画の条件に合わせる：MP4・H.264・30fps・AAC 48kHz（無音の音声を入れる）・edit list なし・moov を先頭に
// - 下の方（約400px）はアプリのボタンや本文で隠れるので、題名・コマ・案内はその上に置く
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const ROOT = path.resolve(import.meta.dirname, '../..')
const argv = process.argv.slice(2)
const bgmAt = argv.indexOf('--bgm')
const bgmId = bgmAt >= 0 ? argv.splice(bgmAt, 2)[1] : ''
const [slug, src] = argv
if (!slug || !src || (bgmAt >= 0 && !bgmId)) {
  console.error('使い方: node scripts/manga/make-video.mjs <slug> <漫画の画像> [--bgm <曲のid>]')
  process.exit(1)
}
const bgmFile = bgmId ? path.join(ROOT, 'public/extra/bgm', `${bgmId}.mp3`) : ''
const dataFile = path.join(ROOT, 'src/data/manga', `${slug}.ts`)
const outDir = path.join(ROOT, 'public/manga', slug)
const cardFile = path.join(outDir, 'card.jpg')
for (const f of [dataFile, cardFile, src, ...(bgmFile ? [bgmFile] : [])]) {
  if (!fs.existsSync(f)) {
    console.error(`${f} がありません（先に MangaItem を書き、make-images.mjs で card.jpg を作る）`)
    process.exit(1)
  }
}
const item = (await import(dataFile)).default
const { chromium } = createRequire(import.meta.url)('playwright')

const W = 1080
const H = 1920
const FPS = 30
const PANEL_SEC = 2.6 // 1コマを見せる秒数（吹き出し1つを読める長さ）
const CARD_SEC = 5 // 最後のまとめカード
const FADE_SEC = 0.3
const PANEL_TOP = 470 // コマを置く高さ（上に題名）
const PANEL_W = 1020
const HANDLE = '@meru_soft_jp'
const SITE_HOST = 'meru-soft.com'
const FONT = `'Noto Sans CJK JP', 'Noto Sans JP', 'IPAPGothic', 'IPAGothic', sans-serif`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const toDataUrl = (f) => {
  const ext = path.extname(f).toLowerCase()
  return `data:image/${ext === '.png' ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}`
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H } })

// ---- コマを切り出す（白い行・列＝コマの間の余白で区切る。右上から、行ごとに右→左） ----
await page.setContent('<!doctype html><html><body></body></html>')
const panels = await page.evaluate(async (url) => {
  const img = new Image()
  img.src = url
  await img.decode()
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height)
  const white = (x, y) => {
    const i = (y * width + x) * 4
    return Math.min(data[i], data[i + 1], data[i + 2]) > 235
  }
  // 白の割合が97%以上の行・列を余白とみなし、余白でない連続した帯（長さが全体の10%以上）を返す
  const bands = (n, isWhiteLine, minLen) => {
    const out = []
    let start = -1
    for (let i = 0; i <= n; i++) {
      const content = i < n && !isWhiteLine(i)
      if (content && start < 0) start = i
      if (!content && start >= 0) {
        if (i - start >= minLen) out.push([start, i])
        start = -1
      }
    }
    return out
  }
  const rowWhite = (y0, y1, x0, x1) => (y) => {
    let n = 0
    for (let x = x0; x < x1; x++) n += white(x, y)
    return n / (x1 - x0) >= 0.97
  }
  const colWhite = (y0, y1) => (x) => {
    let n = 0
    for (let y = y0; y < y1; y++) n += white(x, y)
    return n / (y1 - y0) >= 0.97
  }
  const rows = bands(height, rowWhite(0, height, 0, width), height * 0.1)
  const result = []
  for (const [y0, y1] of rows) {
    const cols = bands(width, colWhite(y0, y1), width * 0.1).reverse() // 右から読む
    for (const [x0, x1] of cols) {
      const pc = document.createElement('canvas')
      pc.width = x1 - x0
      pc.height = y1 - y0
      pc.getContext('2d').drawImage(c, x0, y0, pc.width, pc.height, 0, 0, pc.width, pc.height)
      result.push({ w: pc.width, h: pc.height, url: pc.toDataURL('image/png') })
    }
  }
  return result
}, toDataUrl(src))
if (panels.length < 2) {
  console.error(`コマを切り出せませんでした（${panels.length}個）。コマの間に白い余白がある画像か確かめる`)
  await browser.close()
  process.exit(1)
}
if (panels.length !== 8) console.warn(`[warn] コマが ${panels.length} 個でした（8コマの想定）。動画で順番を確かめる`)

// ---- 1枚ずつ撮る ----
const frame = (body, css) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { width: ${W}px; height: ${H}px; overflow: hidden; position: relative; font-family: ${FONT}; color: #0f2a3a;
    background: linear-gradient(180deg, #e6f4fb 0, #f5fafd 380px, #ffffff 760px); }
  ${css}
</style></head><body>${body}</body></html>`

const head = `<div class="head"><span class="badge">解説漫画 第${item.no}話</span><h1>${esc(item.title)}</h1></div>`
const headCss = `
  .head { position: absolute; top: 150px; left: 60px; right: 60px; display: flex; flex-direction: column; gap: 22px; }
  .badge { align-self: flex-start; font-size: 34px; font-weight: 700; color: #fff; background: #0f7fb3; border-radius: 10px; padding: 8px 22px; }
  h1 { font-size: ${item.title.length > 14 ? 62 : 76}px; font-weight: 800; line-height: 1.25; word-break: auto-phrase; }`

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'manga-video-'))
const slides = []
for (const [i, p] of panels.entries()) {
  const ph = Math.round((PANEL_W * p.h) / p.w)
  const below = PANEL_TOP + ph + 48
  const dots = panels.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')
  const html = frame(
    `${head}
    <img class="panel" src="${p.url}">
    <div class="below" style="top:${below}px">
      <div class="topic">${esc(item.topic)}</div>
      <div class="dots">${dots}</div>
      <div class="site">続きと解説は ${esc(SITE_HOST)}　${esc(HANDLE)}</div>
    </div>`,
    `${headCss}
    .panel { position: absolute; top: ${PANEL_TOP}px; left: ${(W - PANEL_W) / 2}px; width: ${PANEL_W}px; height: ${ph}px;
      border-radius: 14px; box-shadow: 0 10px 30px rgba(15, 42, 58, 0.18); background: #fff; }
    .below { position: absolute; left: 60px; right: 60px; display: flex; flex-direction: column; gap: 26px; }
    .topic { font-size: 38px; color: #0f5d84; line-height: 1.4; }
    .dots { display: flex; gap: 14px; }
    .dots i { width: 18px; height: 18px; border-radius: 50%; background: #cfe6f2; }
    .dots i.on { background: #0f7fb3; }
    .site { font-size: 30px; color: #6b8594; }`,
  )
  await page.setContent(html)
  const file = path.join(tmp, `slide-${String(i).padStart(2, '0')}.png`)
  await page.screenshot({ path: file })
  slides.push({ file, sec: PANEL_SEC })
}
// 最後：まとめカード（1080×1350）を題名の下に
await page.setContent(
  frame(`<img class="card" src="${toDataUrl(cardFile)}">`, `
  body { background: #ffffff; }
  .card { position: absolute; top: 120px; left: 0; width: ${W}px; height: 1350px; }`),
)
const cardSlide = path.join(tmp, 'slide-card.png')
await page.screenshot({ path: cardSlide })
slides.push({ file: cardSlide, sec: CARD_SEC })
await browser.close()

// ---- ffmpeg でつなぐ（コマの間は短いフェード） ----
const out = path.join(outDir, 'short.mp4')
const args = ['-y', '-loglevel', 'error']
for (const s of slides) args.push('-loop', '1', '-framerate', String(FPS), '-t', String(s.sec), '-i', s.file)
if (bgmFile) args.push('-i', bgmFile)
else args.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo')
const filters = []
let prev = '[0:v]'
let offset = 0
for (let k = 1; k < slides.length; k++) {
  offset += slides[k - 1].sec - FADE_SEC
  const label = `[v${k}]`
  filters.push(`${prev}[${k}:v]xfade=transition=fade:duration=${FADE_SEC}:offset=${offset.toFixed(2)}${label}`)
  prev = label
}
filters.push(`${prev}format=yuv420p[vout]`)
const total = slides.reduce((a, s) => a + s.sec, 0) - FADE_SEC * (slides.length - 1)
// BGM：絵の長さで切り、頭と最後をフェード。曲は -16 LUFS なので、少し下げて文字を読む邪魔をしない
filters.push(bgmFile
  ? `[${slides.length}:a]atrim=0:${total.toFixed(2)},afade=t=in:d=0.3,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5,volume=-3dB,aformat=sample_rates=48000:channel_layouts=stereo[aout]`
  : `[${slides.length}:a]anull[aout]`)
args.push(
  '-filter_complex', filters.join(';'),
  '-map', '[vout]', '-map', '[aout]',
  '-t', total.toFixed(2),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 2),
  '-c:a', 'aac', '-b:a', '128k', '-ar', '48000',
  '-use_editlist', '0', '-movflags', '+faststart',
  out,
)
execFileSync('ffmpeg', args, { stdio: 'inherit' })
fs.rmSync(tmp, { recursive: true, force: true })
const mb = (fs.statSync(out).size / 1024 / 1024).toFixed(1)
console.log(`${path.relative(ROOT, out)}（コマ ${panels.length}・${total.toFixed(1)}秒・${mb}MB・${bgmId ? `BGM ${bgmId}` : '音なし'}）`)
