// SNS でシェアされたときの画像（OGP 画像・1200×630）を作る。
// 使い方：node --experimental-strip-types scripts/og/build.mjs
// src/data/lab/・src/data/tools/ の各ページと、サイト全体の画像を public/og/ に PNG で出す。
// Chrome のヘッドレスで HTML を撮影する。LP やツールを足したら実行して、画像もコミットする。
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync, rmSync, existsSync, readdirSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '../..')
// 1件1ファイル（export default）の LP・ツールを読む。src/lab.ts は Vite の import.meta.glob を使うので Node からは読めない
const load = async (dir) => Promise.all(readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.ts')).sort().map(async (f) => (await import(join(ROOT, dir, f))).default))
const LAB = await load('src/data/lab')
const TOOLS = await load('src/data/tools')
const OUT = join(ROOT, 'public/og')
// 撮影専用の chrome-headless-shell を使う（通常の Chrome は窓枠の分だけ画面が小さくなり、下が切れる）。
// 無ければ `npx playwright install chromium-headless-shell` で入る。CHROME で場所を指定してもよい
const findShell = () => {
  for (const base of [join(homedir(), '.cache/ms-playwright'), '/opt/pw-browsers']) {
    if (!existsSync(base)) continue
    for (const d of readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
      const p = join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell')
      if (existsSync(p)) return p
    }
  }
  return null
}
const CHROME = process.env.CHROME || findShell()
if (!CHROME) { console.error('chrome-headless-shell が見つかりません（npx playwright install chromium-headless-shell）'); process.exit(1) }

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const MARK = `file://${join(ROOT, 'public/logo/mark.svg')}`
// big：右側にロゴを大きく置く（サイト全体の画像だけ）
// art：挿絵（public/art/<file>.webp。ChatGPT で作った切り絵風、右側に題材・左は余白）があれば右に敷き、地を生成りにする
const artOf = (file) => { const p = join(ROOT, 'public/art', `${file}.webp`); return existsSync(p) ? `file://${p}` : null }
const html = ({ badge, title, sub, big, art }) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; font-family: 'Noto Sans CJK JP', 'Noto Sans JP', sans-serif; color: #10233f; position: relative;
    background: radial-gradient(circle at 88% 12%, #d3e3fb 0, #f3f7fd 45%, #ffffff 100%); padding: 72px 88px; display: flex; flex-direction: column; }
  body::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 14px; background: linear-gradient(180deg, #0a2149, #1560d4); }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 34px; font-weight: 700; letter-spacing: 0.02em; color: #0a2149; }
  .brand img { width: 52px; height: 52px; }
  .big { position: absolute; right: 96px; top: 50%; width: 340px; height: 340px; transform: translateY(-50%); }
  .main { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .badge { display: inline-block; align-self: flex-start; font-size: 26px; color: #1560d4; background: #e8f0fd; border-radius: 8px; padding: 6px 16px; margin-bottom: 24px; }
  h1 { word-break: auto-phrase; font-size: ${title.length > 12 ? 68 : 84}px; font-weight: 800; line-height: 1.2; }
  p { font-size: 34px; color: #566a82; margin-top: 24px; line-height: 1.5; text-wrap: balance; word-break: auto-phrase; }
  .foot { font-size: 24px; color: #566a82; }
  body.art { background: #f6f1e7; }
  .art-img { position: absolute; right: 0; top: 0; width: 945px; height: 630px; }
  body.art .brand, body.art .main, body.art .foot { position: relative; max-width: 600px; }
  body.art h1 { font-size: ${title.length > 7 ? 60 : 76}px; }
  body.art p { font-size: 30px; }
</style></head><body${art ? ' class="art"' : ''}>${art ? `<img class="art-img" src="${art}" alt="">` : ''}
  <div class="brand"><img src="${MARK}" alt="">MeruSoft</div>${big ? `<img class="big" src="${MARK}" alt="">` : ''}
  <div class="main">${badge ? `<span class="badge">${esc(badge)}</span>` : ''}<h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
  <div class="foot">meru-soft.com</div>
</body></html>`

const items = [
  { file: 'site', title: 'メルーソフト', sub: 'AIとWebで、小さな課題を解くサービスを。', big: true },
  ...LAB.map((i) => ({ file: `lab-${i.slug}`, badge: i.closed ? '受付終了' : i.live ? '公開中・無料プランあり' : '準備中・事前登録受付中', title: i.name, sub: i.tagline })),
  ...TOOLS.map((t) => ({ file: `tools-${t.slug}`, badge: '無料ツール', title: t.name, sub: t.tagline })),
]

mkdirSync(OUT, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'og-'))
try {
  for (const it of items) {
    const src = join(tmp, `${it.file}.html`)
    writeFileSync(src, html({ ...it, art: artOf(it.file) }))
    const png = join(OUT, `${it.file}.png`)
    execFileSync(CHROME, ['--disable-gpu', '--hide-scrollbars', '--no-sandbox', `--screenshot=${png}`, '--window-size=1200,630', `file://${src}`], { stdio: 'ignore' })
    if (!existsSync(png)) throw new Error(`作れませんでした：${it.file}`)
    console.log(`public/og/${it.file}.png`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
