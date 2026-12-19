// 公開のあとに、新しい・変わったページの URL を IndexNow で知らせる（Bing・Yandex など。Google は対象外）。
// Bing の索引は Copilot・ChatGPT の検索などにも使われるとされるので、検索を待たずに見つけてもらう入口にする（ops#81）。
//
// 使い方：node scripts/indexnow.mjs [--dist dist] [--all] [--dry-run]
// - 送るのはサイトマップ（dist/sitemap.xml）にある URL だけ（noindex のページは元から載っていない）
// - どのページが変わったかは、直前のコミットとの差分（git diff HEAD~1）のファイル名から決める。
//   共通部品（レイアウト・部品・スタイル・サイトの設定）や、このスクリプト・鍵が変わったときは全部送る
// - 鍵は public/<32桁の16進>.txt（中身も同じ文字列）。IndexNow の決まりで公開してよい値（秘密ではない）
// - 送れなくても公開は失敗にしない（ワークフローの側で continue-on-error）
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const args = process.argv.slice(2)
const dist = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : 'dist'
const dryRun = args.includes('--dry-run')
let all = args.includes('--all')

const keyFile = readdirSync('public').find((f) => /^[0-9a-f]{32}\.txt$/.test(f))
if (!keyFile) throw new Error('public/ に IndexNow の鍵のファイル（32桁の16進.txt）がありません')
const key = keyFile.replace('.txt', '')
if (readFileSync(`public/${keyFile}`, 'utf8').trim() !== key) throw new Error(`public/${keyFile} の中身がファイル名と違います`)

const sitemap = readFileSync(`${dist}/sitemap.xml`, 'utf8')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (!urls.length) throw new Error('サイトマップに URL がありません')
const origin = new URL(urls[0]).origin
const host = new URL(origin).host

// 変わったファイル → 送るページのパス。null は「全部送る」
const GLOBAL = [/^src\/(layouts|components|styles)\//, /^src\/(site|seo|lab|tools|guides|manga|contact|areas)\.ts$/, /^scripts\/indexnow\.mjs$/, /^public\/[0-9a-f]{32}\.txt$/, /^astro\.config\.mjs$/]
const toPath = (file) => {
  if (GLOBAL.some((re) => re.test(file))) return null
  let m
  if ((m = file.match(/^src\/data\/(lab|tools|manga)\/([^/]+)\.ts$/))) return `/${m[1]}/${m[2]}/`
  if ((m = file.match(/^src\/data\/areas\/([^/]+)\.ts$/))) return `/${m[1]}/`
  if ((m = file.match(/^public\/(manga|og)\/([^/]+)\//))) return m[1] === 'manga' ? `/manga/${m[2]}/` : undefined
  if ((m = file.match(/^src\/pages\/(.+)\.astro$/))) {
    const p = m[1].replace(/(^|\/)index$/, '')
    return p.includes('[') ? undefined : `/${p}${p ? '/' : ''}`
  }
  return undefined // 投稿のキュー・スクリプトなど、ページに関係しないもの
}

let changed = []
if (!all) {
  try {
    changed = execFileSync('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'], { encoding: 'utf8' }).split('\n').filter(Boolean)
  } catch {
    console.log('直前のコミットとの差分が取れないので、何も送りません（checkout の fetch-depth を 2 以上にする）')
    process.exit(0)
  }
  const paths = changed.map(toPath)
  if (paths.includes(null)) all = true
  else changed = paths.filter(Boolean)
}
const list = all ? urls : urls.filter((u) => changed.some((p) => u === origin + p))
if (!list.length) {
  console.log('知らせる URL はありません（ページに関係する変更なし）')
  process.exit(0)
}
console.log(`${all ? '全部' : '変わったページ'}：${list.length}件\n${list.join('\n')}`)
if (dryRun) process.exit(0)

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `${origin}/${keyFile}`, urlList: list.slice(0, 10000) }),
})
// 200 と 202（受け付け・鍵の確認待ち）は成功
console.log(`IndexNow：${res.status} ${res.statusText}`)
if (res.status !== 200 && res.status !== 202) {
  console.log(await res.text())
  process.exit(1)
}
