// 根拠などの外部リンクが今も開けるかを確かめる（依存パッケージなし。Node 22 以降）。
//   node scripts/check-links.mjs <ファイル...>   … 渡したファイルの中の https:// のリンクを見る（PR で変わったファイル）
//   node scripts/check-links.mjs --all           … src/data・src/pages・src/guides.ts のすべて（毎週の点検）
//   --json <出力先>                              … 結果を JSON でも書く（毎週の点検が Issue を書くのに使う）
// 404・410・ドメインが引けない は「切れている」として終了コード 1。
// 403・429・5xx・時間切れは官公庁のサイトの一時的な拒否のことが多いので「要確認」として表示だけする（失敗にしない）。
// 実例：binary2-site#21 で、根拠の国交省の PDF 2件が 404 のまま PR になっていた（WebFetch の保存されたコピーでは読めていた）。
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const all = args.includes('--all')
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const TIMEOUT_MS = 20_000
const CONCURRENCY = 6
// 自分のサイト・例示用・名前空間（開くページではない）は見ない
const SKIP_HOSTS = /(^|\.)(meru-soft\.com|example\.com|example\.org|schema\.org|w3\.org|googletagmanager\.com|google-analytics\.com)$/
const BEHIND_PROXY = Boolean(process.env.HTTPS_PROXY || process.env.https_proxy)
const UA = 'Mozilla/5.0 (compatible; meru-soft-link-check/1.0)'
const EXT = /\.(ts|astro|md|mdx|html)$/

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (EXT.test(e.name)) out.push(p)
  }
  return out
}

const files = all
  ? [...walk(path.join(ROOT, 'src/data')), ...walk(path.join(ROOT, 'src/pages')), path.join(ROOT, 'src/guides.ts')].filter((f) => fs.existsSync(f))
  : args.filter((a) => !a.startsWith('--') && a !== jsonOut).map((f) => path.resolve(ROOT, f)).filter((f) => fs.existsSync(f) && EXT.test(f))

// URL → それが書いてあるファイル
const urls = new Map()
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8')
  for (const m of text.matchAll(/https:\/\/[^\s"'`<>)\]}、。，）」]+/g)) {
    const u = m[0].replace(/[.,;:]+$/, '')
    let host
    try { host = new URL(u).hostname } catch { continue }
    if (SKIP_HOSTS.test(host) || u.includes('${')) continue
    if (!urls.has(u)) urls.set(u, new Set())
    urls.get(u).add(path.relative(ROOT, f))
  }
}

async function probe(url) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    // HEAD を断るサーバーがあるので GET で取り、本文は読まずに閉じる
    const res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': UA, accept: '*/*' } })
    res.body?.cancel().catch(() => {})
    const finalUrl = res.url
    if (res.status === 404 || res.status === 410) return { state: 'dead', status: res.status, finalUrl }
    if (res.ok) {
      // 200 でも「ページが見つかりません」に飛ばされることがある
      if (finalUrl !== url && /(404|not[-_]?found|error)/i.test(new URL(finalUrl).pathname)) {
        return { state: 'warn', status: res.status, finalUrl, note: `エラーページらしい所へ転送された：${finalUrl}` }
      }
      return { state: 'ok', status: res.status, finalUrl }
    }
    return { state: 'warn', status: res.status, finalUrl }
  } catch (e) {
    const code = e?.cause?.code ?? e?.name ?? 'error'
    // プロキシ越しの環境（Claude の作業環境など）では、許可されていないドメインも引けないので「要確認」に留める。本当の判定は GitHub Actions で行う
    if (code === 'ENOTFOUND') return BEHIND_PROXY ? { state: 'warn', status: 0, note: 'この環境から届かない（プロキシ）。Actions で確かめる' } : { state: 'dead', status: 0, note: 'ドメインが引けない' }
    return { state: 'warn', status: 0, note: String(code) }
  } finally {
    clearTimeout(timer)
  }
}

const list = [...urls.keys()]
const results = []
let next = 0
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, list.length) }, async () => {
  while (next < list.length) {
    const url = list[next++]
    let r = await probe(url)
    if (r.state === 'warn') r = await probe(url) // 一時的な失敗のために1回だけやり直す
    results.push({ url, files: [...urls.get(url)], ...r })
  }
}))

const dead = results.filter((r) => r.state === 'dead')
const warn = results.filter((r) => r.state === 'warn')
console.log(`リンク ${results.length} 件（ファイル ${files.length}）：開ける ${results.length - dead.length - warn.length}・切れている ${dead.length}・要確認 ${warn.length}`)
for (const r of dead) console.log(`✗ 切れている ${r.status || ''} ${r.url}${r.note ? `（${r.note}）` : ''}\n    ${r.files.join(', ')}`)
for (const r of warn) console.log(`? 要確認 ${r.status || ''} ${r.url}${r.note ? `（${r.note}）` : ''}\n    ${r.files.join(', ')}`)
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ checked: results.length, dead, warn }, null, 2))
if (dead.length) {
  console.log('\n切れているリンクは、官公庁のページから辿り直して今の URL に直してください（保存されたコピーで読めても、今開けるとは限りません）。')
  process.exit(1)
}
