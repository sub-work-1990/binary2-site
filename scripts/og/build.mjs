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
  const base = join(homedir(), '.cache/ms-playwright')
  if (!existsSync(base)) return null
  const dirs = readdirSync(base).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()
  for (const d of dirs) {
    const p = join(base, d, 'chrome-headless-shell-linux64/chrome-headless-shell')
    if (existsSync(p)) return p
  }
  return null
}
const CHROME = process.env.CHROME || findShell()
if (!CHROME) { console.error('chrome-headless-shell が見つかりません（npx playwright install chromium-headless-shell）'); process.exit(1) }

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const html = ({ badge, title, sub }) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; font-family: 'Noto Sans CJK JP', 'Noto Sans JP', sans-serif; color: #0f2a3a;
    background: radial-gradient(circle at 85% 15%, #d6eefa 0, #f5fafd 45%, #ffffff 100%); padding: 72px 88px; display: flex; flex-direction: column; }
  .brand { font-size: 34px; font-weight: 700; letter-spacing: 0.02em; color: #0f5d84; }
  .main { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  .badge { display: inline-block; align-self: flex-start; font-size: 26px; color: #0f5d84; background: #e6f4fb; border-radius: 8px; padding: 6px 16px; margin-bottom: 24px; }
  h1 { word-break: auto-phrase; font-size: ${title.length > 12 ? 68 : 84}px; font-weight: 800; line-height: 1.2; }
  p { font-size: 34px; color: #4a6372; margin-top: 24px; line-height: 1.5; text-wrap: balance; word-break: auto-phrase; }
  .foot { font-size: 24px; color: #6b8594; }
</style></head><body>
  <div class="brand">MeruSoft</div>
  <div class="main">${badge ? `<span class="badge">${esc(badge)}</span>` : ''}<h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
  <div class="foot">meru-soft.com</div>
</body></html>`

const items = [
  { file: 'site', title: 'メルーソフト', sub: 'AIとWebで、小さな課題を解くサービスを。' },
  ...LAB.map((i) => ({ file: `lab-${i.slug}`, badge: i.closed ? '受付終了' : '準備中・事前登録受付中', title: i.name, sub: i.tagline })),
  ...TOOLS.map((t) => ({ file: `tools-${t.slug}`, badge: '無料ツール', title: t.name, sub: t.tagline })),
]

mkdirSync(OUT, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'og-'))
try {
  for (const it of items) {
    const src = join(tmp, `${it.file}.html`)
    writeFileSync(src, html(it))
    const png = join(OUT, `${it.file}.png`)
    execFileSync(CHROME, ['--disable-gpu', '--hide-scrollbars', '--no-sandbox', `--screenshot=${png}`, '--window-size=1200,630', `file://${src}`], { stdio: 'ignore' })
    if (!existsSync(png)) throw new Error(`作れませんでした：${it.file}`)
    console.log(`public/og/${it.file}.png`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
