// 試作（無料ツール・準備中ページ）の品質チェック。
//   node scripts/check-prototypes.mjs            … src/data と src/pages を見る
//   node scripts/check-prototypes.mjs --dist dist … ビルド結果の noindex も見る（npm run build のあと）
// 試作の自動マージ（.github/workflows/auto-merge-prototype.yml）は、これが通ったものだけを通す。
// 目的：計算機だけの薄いページ・根拠のないページ・入力を外に送るページを出さないこと。
// Node 22.18 以降（.ts の型を取り除いて読み込める版）で動く。依存パッケージは使わない。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.resolve(import.meta.dirname, '..')
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const errors = []
const fail = (where, msg) => errors.push(`${where}: ${msg}`)

// 公的機関のページか（国 go.jp・自治体 lg.jp、lg.jp を使っていない都道府県・市区町村）
export function isOfficial(url) {
  let u
  try { u = new URL(url) } catch { return false }
  if (u.protocol !== 'https:') return false
  const h = u.hostname
  return h.endsWith('.go.jp') || h.endsWith('.lg.jp') || /^(www\.)?(pref|city|town|vill)\.[a-z0-9.-]+\.jp$/.test(h)
}

async function load(kind) {
  const dir = path.join(ROOT, 'src/data', kind)
  const items = []
  if (!fs.existsSync(dir)) return items
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.ts')).sort()) {
    const mod = await import(pathToFileURL(path.join(dir, f)).href)
    items.push({ file: `src/data/${kind}/${f}`, item: mod.default })
  }
  return items
}

// 今日（日本時間）と、根拠の最終確認日（checkedAt）が古いとみなす日数（ops#207）
const STALE_DAYS = 180
const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
const stale = []

const text = (v) => typeof v === 'string' && v.trim().length > 0

function common(file, item, kind, needBasis = true) {
  if (!item || typeof item !== 'object') return fail(file, 'export default がありません')
  if (!SLUG.test(item.slug ?? '')) fail(file, `slug「${item.slug}」は英小文字・数字・ハイフンだけにする`)
  if (path.basename(file, '.ts') !== item.slug) fail(file, `ファイル名と slug（${item.slug}）をそろえる`)
  for (const k of ['name', 'tagline', 'audience']) if (!text(item[k])) fail(file, `${k} が空です`)
  if (!DATE.test(item.startedAt ?? '')) fail(file, 'startedAt は YYYY-MM-DD')
  const basis = Array.isArray(item.basis) ? item.basis : []
  if (needBasis && !basis.length) fail(file, `根拠（basis）がありません（${kind}）`)
  for (const b of basis) {
    if (!text(b?.label)) fail(file, '根拠の label が空です')
    if (!/^https:\/\//.test(b?.url ?? '')) fail(file, `根拠の URL は https にする（${b?.url}）`)
  }
  if (needBasis && basis.length && !basis.some((b) => isOfficial(b.url))) fail(file, '根拠の1つ以上は公的機関のページにする（go.jp・lg.jp・都道府県・市区町村）')
}

const tools = await load('tools')
const lab = await load('lab')
const manga = await load('manga')
const labSlugs = new Set(lab.map((l) => l.item?.slug))

for (const { file, item } of tools) {
  common(file, item, 'tools')
  const notes = Array.isArray(item.notes) ? item.notes : []
  if (notes.length < 2 || notes.join('').length < 120) fail(file, 'notes（知っておきたいこと）は2つ以上・合わせて120字以上にする')
  // 判定を信じて義務を外す人を出さないための3つ：対象外・判定できないときの確かめ先・根拠の最終確認日（ops#207）
  if (!text(item.outOfScope) || item.outOfScope.length < 20) fail(file, 'outOfScope（このツールでは判定できない人・場合）を20字以上で書く')
  else if (item.outOfScope.endsWith('。')) fail(file, 'outOfScope の文末に「。」は付けない（表示で付く）')
  if (!text(item.ask)) fail(file, 'ask（判定できないときの確かめ先）が空です')
  if (!DATE.test(item.checkedAt ?? '') || Number.isNaN(Date.parse(item.checkedAt))) fail(file, 'checkedAt（根拠を一次情報で最後に確かめた日）は YYYY-MM-DD')
  else if (item.checkedAt > today) fail(file, `checkedAt（${item.checkedAt}）が今日より後です`)
  else if (!item.closed && (Date.parse(today) - Date.parse(item.checkedAt)) / 86400_000 > STALE_DAYS) stale.push(`${item.slug}（${item.checkedAt}）`)
  if (item.related) {
    const href = item.related.href ?? ''
    if (!text(item.related.label)) fail(file, 'related.label が空です')
    const m = /^\/lab\/([^/]+)\/$/.exec(href)
    if (m && !labSlugs.has(m[1])) fail(file, `related の準備中ページ /lab/${m[1]}/ がありません`)
    if (!href.startsWith('/') && !/^https:\/\//.test(href)) fail(file, `related.href は /… か https://…（${href}）`)
    // サイト内は canonical と同じ末尾スラッシュ付きにする（/partner だと 307 の転送を挟む）。#… 付きはそのまま
    if (href.startsWith('/') && !href.includes('#') && !href.endsWith('/')) fail(file, `related.href は末尾を / にする（${href} → ${href}/）`)
  }
  const page = path.join(ROOT, 'src/pages/tools', `${item.slug}.astro`)
  const where = `src/pages/tools/${item.slug}.astro`
  if (!fs.existsSync(page)) { fail(where, 'ページがありません'); continue }
  // 中身を部品（src/components/tools/）に分けたツールは、部品も合わせて見る
  const parts = [...fs.readFileSync(page, 'utf8').matchAll(/from '\.\.\/\.\.\/components\/tools\/([A-Za-z0-9]+\.astro)'/g)].map((m) => path.join(ROOT, 'src/components/tools', m[1]))
  const src = [page, ...parts].map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  // ほかのサイトに貼れるツール（ops#206）：貼るページがあり、そのパスだけ枠の中での表示を許しているか
  if (item.embed) {
    const embed = path.join(ROOT, 'src/pages/embed', `${item.slug}.astro`)
    if (!fs.existsSync(embed) || !fs.readFileSync(embed, 'utf8').includes(`<Embed slug="${item.slug}"`)) fail(`src/pages/embed/${item.slug}.astro`, `ページを作り <Embed slug="${item.slug}"> で包む`)
    if (!fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8').includes(`\n/embed/${item.slug}/*\n  ! X-Frame-Options\n`)) fail('public/_headers', `/embed/${item.slug}/* で X-Frame-Options を外す（外さないと、ほかのサイトで開けない）`)
  }
  if (!src.includes(`<ToolFrame slug="${item.slug}"`)) fail(where, `<ToolFrame slug="${item.slug}"> で包む`)
  if (!/b2ToolUse\s*(\?\.)?\s*\(/.test(src)) fail(where, '計算したときに window.b2ToolUse() を呼ぶ（GA4 の tool_use）')
  if (!/b2NoJudge\s*\(/.test(src)) fail(where, '入力が足りない・境目にあるときは window.b2NoJudge(理由) で「判定しない」を出す（黙って「問題なし」にしない）')
  // 入力をブラウザの外に送らない・外のスクリプトを読まない
  for (const [re, what] of [
    [/\bfetch\s*\(/, 'fetch'], [/XMLHttpRequest/, 'XMLHttpRequest'], [/sendBeacon/, 'sendBeacon'],
    [/new\s+WebSocket/, 'WebSocket'], [/<script[^>]+src=/, '外部スクリプト'], [/<form[\s>]/, 'form'],
    [/localStorage|sessionStorage|document\.cookie/, '保存（storage・cookie）'], [/\beval\s*\(|new\s+Function\s*\(/, 'eval'],
    [/<iframe/, 'iframe'],
  ]) if (re.test(src)) fail(where, `${what} は使わない（入力はこの画面の中だけで計算する）`)
}
for (const { file, item } of lab) {
  // 作ってある service の LP は根拠が無いこともある（夜のお店向けなど）。アイデアの段階のページは公的な根拠を必須にする
  common(file, item, 'lab', item?.kind !== 'service')
  if (item?.kind !== undefined && !['service', 'idea'].includes(item.kind)) fail(file, `kind は service か idea（${item.kind}）`)
  if (!Array.isArray(item.problem) || item.problem.length < 3) fail(file, 'problem は3つ以上')
  if (!Array.isArray(item.features) || item.features.length < 3) fail(file, 'features は3つ以上')
  // 有料プランを受け付けているサービス（live.paid が open）だけ、料金を確定で書いてよい
  if (item.live?.paid !== 'open' && !/予定/.test(item.plan ?? '')) fail(file, 'plan（料金）には「予定」と書く')
  if (item.live && !/^https:\/\/[a-z0-9-]+\.meru-soft\.com$/.test(item.live.url ?? '')) fail(file, `live.url は https://<名前>.meru-soft.com（末尾の / なし）にする（${item.live.url}）`)
  if (item.live && item.kind !== 'service') fail(file, 'live を入れるのは kind が service のものだけ')
}
// 解説漫画：だれ向けか（組）・画像3枚・本文のページ・根拠（公的機関を1つ以上）・まとめカード。流れは src/manga.ts
const mangaGroups = (await import(pathToFileURL(path.join(ROOT, 'src/mangaGroups.ts')).href)).MANGA_GROUPS.map((g) => g.id)
for (const { file, item } of manga) {
  if (!SLUG.test(item?.slug ?? '')) { fail(file, `slug「${item?.slug}」は英小文字・数字・ハイフンだけにする`); continue }
  if (path.basename(file, '.ts') !== item.slug) fail(file, `ファイル名と slug（${item.slug}）をそろえる`)
  if (!Number.isInteger(item.no) || item.no < 1) fail(file, 'no は1以上の整数')
  if (!mangaGroups.includes(item.group)) fail(file, `group（だれ向けか）は ${mangaGroups.join('・')} のどれかにする（src/mangaGroups.ts）`)
  else if ((item.group === 'minpaku') !== item.slug.startsWith('minpaku-')) fail(file, `slug の頭と group（${item.group}）が合いません（民泊の話だけ、slug を minpaku- で始めて group を minpaku にする）`)
  for (const k of ['title', 'topic', 'description']) if (!text(item[k])) fail(file, `${k} が空です`)
  if (!DATE.test(item.publishedAt ?? '')) fail(file, 'publishedAt は YYYY-MM-DD')
  if (!Array.isArray(item.transcript) || !item.transcript.length) fail(file, 'transcript（漫画のセリフ）を書く')
  const basis = Array.isArray(item.basis) ? item.basis : []
  if (!basis.some((b) => isOfficial(b?.url))) fail(file, '根拠の1つ以上は公的機関のページにする（go.jp・lg.jp・都道府県・市区町村）')
  const c = item.card ?? {}
  if (!text(c.heading) || !text(c.cta) || !text(c.source)) fail(file, 'card の heading・cta・source を書く')
  if (!Array.isArray(c.points) || c.points.length < 1 || c.points.length > 4) fail(file, 'card.points は1〜4つ')
  if (!text(item.related?.label) || !/^(\/([a-z0-9-]+\/)*|https:\/\/\S+)$/.test(item.related?.href ?? '')) fail(file, 'related は label と href（/…/ か https://…）')
  for (const name of ['manga', 'card', 'og']) {
    if (!fs.existsSync(path.join(ROOT, 'public/manga', item.slug, `${name}.jpg`))) fail(file, `public/manga/${item.slug}/${name}.jpg がありません（scripts/manga/make-images.mjs で作る）`)
  }
  const page = path.join(ROOT, 'src/pages/manga', `${item.slug}.astro`)
  if (!fs.existsSync(page) || !fs.readFileSync(page, 'utf8').includes(`<MangaFrame slug="${item.slug}"`)) fail(`src/pages/manga/${item.slug}.astro`, `ページを作り <MangaFrame slug="${item.slug}"> で包む`)
}
for (const [kind, list] of [['tools', tools], ['lab', lab], ['manga', manga]]) {
  const seen = new Set()
  for (const { item } of list) {
    if (seen.has(item?.slug)) fail(`src/data/${kind}`, `slug「${item.slug}」が重なっています`)
    seen.add(item?.slug)
  }
}

// 公開中のサービスへの案内に「準備中」と書かない（公開しても「準備中」のままだと、来た人が登録せずに帰る）
const liveSlugs = lab.filter(({ item }) => item?.live).map(({ item }) => item.slug)
const guidesFile = 'src/guides.ts'
const guides = (await import(pathToFileURL(path.join(ROOT, guidesFile)).href)).GUIDES
for (const { file, links } of [
  ...[...tools, ...manga].map(({ file, item }) => ({ file, links: [item?.related, item?.service] })),
  ...guides.map((g) => ({ file: `${guidesFile}（${g.slug}）`, links: [g.service] })),
]) for (const l of links) if (/準備中|準備しています/.test(`${l?.label ?? ''}${l?.lead ?? ''}`) && liveSlugs.some((s) => l.href === `/lab/${s}/`)) fail(file, `公開中のサービスの案内に「準備中」とあります（${l.lead ?? ''}${l.label}）`)

// ビルド結果：アイデアの段階の準備中ページは noindex（作ってある service の LP は検索に出す）、ツールは closed だけ noindex
const di = process.argv.indexOf('--dist')
if (di > 0) {
  const dist = path.resolve(process.argv[di + 1] ?? 'dist')
  const noindex = (rel) => {
    const f = path.join(dist, rel, 'index.html')
    if (!fs.existsSync(f)) { fail(rel, 'ビルド結果にありません'); return null }
    return /<meta name="robots" content="noindex"/.test(fs.readFileSync(f, 'utf8'))
  }
  for (const { item } of lab) {
    const v = noindex(`lab/${item.slug}`)
    const want = item.kind !== 'service' || !!item.closed
    if (v !== null && v !== want) fail(`lab/${item.slug}/`, want ? 'noindex になっていません' : '公開中の service の LP に noindex が付いています')
  }
  for (const { item } of tools) {
    const v = noindex(`tools/${item.slug}`)
    if (v !== null && v !== !!item.closed) fail(`tools/${item.slug}/`, item.closed ? 'closed なのに noindex がありません' : 'noindex になっています')
    if (v === null) continue
    // 対象外は入力の前、根拠と最終確認日は結果のすぐ後に出ているか
    const html = fs.readFileSync(path.join(dist, 'tools', item.slug, 'index.html'), 'utf8')
    const at = ['class="tool-scope"', 'class="tool-body"', 'tool-basis', `datetime="${item.checkedAt}"`].map((s) => html.indexOf(s))
    if (at.some((n, i) => n < 0 || (i > 0 && n < at[i - 1]))) fail(`tools/${item.slug}/`, '対象外（入力の前）と、根拠・最終確認日（結果の後）が出ていません')
  }
  // 貼るページ（/embed/<slug>/）：検索に出さない・対象外は入力の前・目安の注意と根拠・最終確認日は結果の後
  for (const { item } of tools.filter(({ item }) => item.embed)) {
    if (noindex(`embed/${item.slug}`) === false) fail(`embed/${item.slug}/`, 'noindex がありません（同じ中身の /tools/ と検索で重なる）')
    const f = path.join(dist, 'embed', item.slug, 'index.html')
    if (!fs.existsSync(f)) continue
    const html = fs.readFileSync(f, 'utf8')
    const at = ['class="tool-scope"', 'class="tool-body"', '結果は目安です', 'tool-basis', `datetime="${item.checkedAt}"`, '提供：', '/embed/#data'].map((s) => html.indexOf(s))
    if (at.some((n, i) => n < 0 || (i > 0 && n < at[i - 1]))) fail(`embed/${item.slug}/`, '対象外（入力の前）・目安の注意・根拠・最終確認日・提供元（結果の後）が出ていません')
  }
  // 別枠（/extra/、src/extra.ts）は孤立ページ：/extra/ の外のページから /extra/ へのリンクがあってはいけない（sitemap.xml は除く）
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
  for (const f of walk(dist).filter((f) => f.endsWith('.html'))) {
    const rel = path.relative(dist, f).split(path.sep).join('/')
    if (rel.startsWith('extra/')) continue
    if (/href="[^"]*\/extra\//.test(fs.readFileSync(f, 'utf8'))) fail(rel, '別枠（/extra/）へのリンクがあります。別枠の孤立ページへはサイト内からリンクしない')
  }
}

if (errors.length) {
  console.error(`試作の品質チェック：${errors.length}件\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
if (stale.length) console.log(`根拠の最終確認日が${STALE_DAYS}日より古いツール（落とさない。週次の見直しで読み直す）：${stale.join('、')}`)
console.log(`試作の品質チェック：OK（ツール ${tools.length}・準備中 ${lab.length}・解説漫画 ${manga.length}）`)
