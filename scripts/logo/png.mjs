// ロゴの PNG を作る（scripts/logo/build.py で SVG を作ったあとに実行）。
//   node scripts/logo/png.mjs
// - public/apple-touch-icon.png（180×180。iPhone のホーム画面など。SVG のファビコンを使わない所向け）
// - public/logo/icon-512.png（512×512。白地）
// - public/logo/sns-icon.png（1080×1080・白地）／sns-icon-navy.png（紺地・白抜き版）… X・Instagram・Threads のアイコン用。丸く切られても欠けない余白
// 撮影は scripts/og/build.mjs と同じ chrome-headless-shell（CHROME で場所を指定してもよい）
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir, homedir } from 'node:os'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '../..')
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

const svg = (name) => readFileSync(join(ROOT, 'public/logo', name), 'utf8')
// pad：一辺に対する余白の割合
const items = [
  { out: 'public/apple-touch-icon.png', size: 180, bg: '#ffffff', mark: 'mark.svg', pad: 0.12 },
  { out: 'public/logo/icon-512.png', size: 512, bg: '#ffffff', mark: 'mark.svg', pad: 0.1 },
  { out: 'public/logo/sns-icon.png', size: 1080, bg: '#ffffff', mark: 'mark.svg', pad: 0.18 },
  { out: 'public/logo/sns-icon-navy.png', size: 1080, bg: '#0a2149', mark: 'mark-white.svg', pad: 0.18 },
]
const tmp = mkdtempSync(join(tmpdir(), 'logo-'))
try {
  for (const it of items) {
    const inner = Math.round(it.size * (1 - it.pad * 2))
    const html = `<!doctype html><html><body style="margin:0;width:${it.size}px;height:${it.size}px;background:${it.bg};display:grid;place-items:center">
      <div style="width:${inner}px;height:${inner}px">${svg(it.mark).replace('<svg ', '<svg width="100%" height="100%" ')}</div></body></html>`
    const src = join(tmp, 'x.html')
    writeFileSync(src, html)
    const png = join(ROOT, it.out)
    execFileSync(CHROME, ['--disable-gpu', '--hide-scrollbars', '--no-sandbox', `--screenshot=${png}`, `--window-size=${it.size},${it.size}`, `file://${src}`], { stdio: 'ignore' })
    if (!existsSync(png)) throw new Error(`作れませんでした：${it.out}`)
    console.log(it.out)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
