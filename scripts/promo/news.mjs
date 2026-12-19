// 新着情報の自動投稿（実験枠 ops#53）。GitHub Actions（promo-news.yml）から毎日1回。
// e-Gov の意見募集と jGrants の補助金の新着を取り、AI が「誰に関係するか」を1文にまとめ、検査を通ったものだけを X と Threads に出す。
// NEWS_ENABLED=true のときだけ本当に投稿し、それ以外は本文を表示するだけ（ドライラン。記録も書かない）。
// ANTHROPIC_API_KEY が無ければ AI の1文なしで組み立てる（事実だけの本文）。
//   node scripts/promo/news.mjs                 今日の分（日本時間）
//   node scripts/promo/news.mjs --fixture <dir> 取得の代わりに <dir>/egov.xml・<dir>/jgrants.json を読む（確認用。投稿はしない）
import fs from 'node:fs'
import path from 'node:path'
import { PROMO_DIR, loadConfig, todayJst } from './lib.mjs'
import { EGOV_RSS, JGRANTS_API, SOURCES, checkPost, checkSummary, composeNews, parseEgovRss, parseJgrantsList, selectItems, sourceText, withJgrantsDetail, SUMMARY_MAX } from './news-lib.mjs'
import { postToThreads, postToX } from './platforms.mjs'
import { sendSlack } from '../slack/send.mjs'

// 1文の要約なので Haiku 5.5（2026-12-19 オーナー決定：単純は Haiku・複雑でも Sonnet・Opus は原則使わない。ops の strategy/budget.md）。
// Haiku 5.5 にはサーバー側のフォールバックが無い（モデルを並べると 400）ので付けない。断られたら stop_reason が refusal で返る
const MODEL = 'claude-haiku-5-5'
const POSTED_FILE = path.join(PROMO_DIR, 'news-posted.json')
const UA = 'meru-soft-news/1.0 (+https://meru-soft.com/)'

const args = process.argv.slice(2)
const fixtureDir = args[0] === '--fixture' ? args[1] : null
// NEWS_DRY_RUN=true（手動の実行で「ドライラン」を選んだとき）は、オンの後でも本文を表示するだけ
const enabled = process.env.NEWS_ENABLED === 'true' && process.env.NEWS_DRY_RUN !== 'true' && !fixtureDir
const today = todayJst()
const config = loadConfig()
const news = config.news
const posted = fs.existsSync(POSTED_FILE) ? JSON.parse(fs.readFileSync(POSTED_FILE, 'utf8')) : {}

// ---- 取得（片方が落ちても、もう片方は出す） ----
const warnings = []
const items = []
async function get(url, as) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: as === 'json' ? 'application/json' : 'application/rss+xml, application/xml' }, signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return as === 'json' ? res.json() : res.text()
}
if (news.sources.pubcome) {
  try {
    const xml = fixtureDir ? fs.readFileSync(path.join(fixtureDir, 'egov.xml'), 'utf8') : await get(EGOV_RSS, 'text')
    const got = parseEgovRss(xml)
    if (!got.length) throw new Error('RSS から案件を1件も読めない（形が変わった？）')
    // 締切・公示日が読めないと黙って0件になるので、半分以上読めなければ知らせる（RSS の説明文の形が変わったかもしれない）
    const unread = got.filter((i) => !i.deadline || !i.noticeDate).length
    if (unread * 2 > got.length) warnings.push(`e-Gov の RSS で締切か公示日を読めない案件が ${unread}/${got.length} 件（説明文の形が変わった？ news-lib.mjs の parseEgovRss を確かめる）`)
    items.push(...got)
  } catch (e) {
    warnings.push(`e-Gov の取得に失敗：${e.message}`)
  }
}
if (news.sources.hojokin) {
  try {
    const seen = new Set()
    for (const keyword of news.jgrantsKeywords) {
      const json = fixtureDir
        ? JSON.parse(fs.readFileSync(path.join(fixtureDir, 'jgrants.json'), 'utf8'))
        : await get(`${JGRANTS_API}?${new URLSearchParams({ keyword, sort: 'created_date', order: 'DESC', acceptance: '1' })}`, 'json')
      for (const it of parseJgrantsList(json)) {
        if (seen.has(it.key)) continue // 複数のキーワードで同じ補助金が出る
        seen.add(it.key)
        items.push(it)
      }
      if (fixtureDir) break
    }
    if (!seen.size) throw new Error('募集中の補助金を1件も読めない（形が変わった？）')
  } catch (e) {
    warnings.push(`jGrants の取得に失敗：${e.message}`)
  }
}
for (const w of warnings) console.log(`::warning::${w}`)
if (!items.length) {
  console.error('どちらの情報源からも取れなかったので止めます')
  await sendSlack(`新着の自動投稿：取得に失敗（${today}）`, warnings)
  process.exit(1)
}

// ---- 選ぶ → 補助金は詳細を足す → AI の1文 → 組み立て → 検査 ----
let picked = selectItems(items, posted, today, news)
console.log(`取得 ${items.length}件（意見募集 ${items.filter((i) => i.source === 'pubcome').length}・補助金 ${items.filter((i) => i.source === 'hojokin').length}）→ 今日出す候補 ${picked.length}件`)
if (!fixtureDir) {
  picked = await Promise.all(
    picked.map(async (it) => {
      if (it.source !== 'hojokin') return it
      try {
        return withJgrantsDetail(it, await get(`${JGRANTS_API}/id/${encodeURIComponent(it.id)}`, 'json'))
      } catch (e) {
        console.log(`::warning::jGrants の詳細を取れなかったので一覧の情報だけで出します（${it.id}）：${e.message}`)
        return it
      }
    }),
  )
}

const ai = process.env.ANTHROPIC_API_KEY && !fixtureDir ? await makeSummarizer() : null
if (!ai && !fixtureDir && picked.length) console.log('::notice::ANTHROPIC_API_KEY が無いので、AI の1文（誰に関係するか）なしの事実だけで組み立てます')
const report = []
let failed = 0
for (const item of picked) {
  let summary = ''
  if (ai) {
    let feedback = ''
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const s = await ai(item, feedback)
        const errs = checkSummary(config, item, s)
        if (!errs.length) {
          summary = s
          break
        }
        console.log(`[summary] ${item.key} 試行${attempt}：${errs.join('、')}（${s}）`)
        feedback = errs.join('、')
      } catch (e) {
        console.log(`::warning::AI の1文を作れなかったので事実だけで出します（${item.key}）：${e.message}`)
        break
      }
    }
  }
  const post = composeNews(config, item, summary)
  const errors = checkPost(item, post)
  if (errors.length) {
    console.log(`::warning::${item.key} は検査に通らないので出しません：${errors.join('、')}`)
    continue
  }
  const note = summary && !post.usedSummary ? `（AI の1文は X の字数に入らないので外した${post.threadsSummary ? '。Threads には入れた' : ''}：${summary}）` : summary ? '' : '（AI の1文なし）'
  if (!enabled) {
    console.log(`\n[dry-run] ${item.key}${note}\n--- X ---\n${post.x}\n--- Threads ---\n${post.threads}\n`)
    continue
  }
  if (note) console.log(`[note] ${item.key}${note}`)
  const rec = { title: item.title, url: item.url, at: new Date().toISOString() }
  for (const platform of config.platforms) {
    if (platform !== 'x' && platform !== 'threads') continue
    try {
      // Threads でリンクのプレビューが作れなかったときは、URL を外した本文（X と同じもの）で出す
      const id = platform === 'x' ? await postToX(post.x) : await postToThreads(post.threads, [], post.xPlain)
      rec[platform] = { id, at: new Date().toISOString() }
      console.log(`[ok] ${platform} ${item.key} → ${id}`)
      report.push(`${platform === 'x' ? `X https://x.com/i/web/status/${id}` : 'Threads'}：${SOURCES[item.source].head} ${item.title.slice(0, 40)}`)
    } catch (e) {
      failed++
      console.error(`[error] ${platform} ${item.key}: ${e.message}`)
      report.push(`${platform} は失敗（${item.key}）：${String(e.message).slice(0, 120)}`)
    }
  }
  // どこかに出せたものだけ記録する（両方失敗したものは次の日にもう一度）
  if (rec.x || rec.threads) posted[item.key] = rec
}

if (enabled) {
  fs.writeFileSync(POSTED_FILE, JSON.stringify(posted, null, 2) + '\n')
  if (report.length || warnings.length) await sendSlack(failed || warnings.length ? `新着の自動投稿：失敗あり（${today}）` : `新着を SNS に投稿しました（${today}）`, [...report, ...warnings])
}
if (failed) process.exit(1)

// ---- AI（Claude）で「誰に関係するか」の1文を作る ----
async function makeSummarizer() {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const { betaZodOutputFormat } = await import('@anthropic-ai/sdk/helpers/beta/zod')
  const { z } = await import('zod')
  const Schema = z.object({ summary: z.string() })
  const SYSTEM = `あなたは国の新着情報（パブリックコメントの意見募集・補助金の公募）を、SNS で事業者に知らせる文を書く担当です。
渡された題名と資料だけを読んで、「誰に関係するか（どんな事業者・人が見ておくとよいか）」を日本語の1文（全角${SUMMARY_MAX}字以内、です・ます調）で書きます。

守ること:
- 題名と資料に書かれていないこと（対象・金額・日付・効果・条文）は書かない。数字は資料にあるものだけ。迷ったら数字を書かない。
- 改正の中身を言い切らない（「〜が義務になります」などの断定は資料に明記されているときだけ）。法的な判断や助言はしない。
- 題名を言い換えただけの文にしない。対象が資料から読み取れなければ summary は空文字にする。
- URL・ハッシュタグ・絵文字・宣伝・煽り（必ず、お得、今だけ など）は書かない。
- 締切・出典・題名は別の行で自動で付くので、繰り返さない。`
  const client = new Anthropic()
  return async (item, feedback) => {
    const res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 2000,
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      output_config: { format: betaZodOutputFormat(Schema), effort: 'low' },
      messages: [
        {
          role: 'user',
          content: `# 種類\n${SOURCES[item.source].head}\n\n# 題名と資料\n${sourceText(item)}${feedback ? `\n\n# 前回の文の問題（直して書き直す）\n${feedback}` : ''}`,
        },
      ],
    })
    if (res.stop_reason === 'refusal' || !res.parsed_output) throw new Error(`stop_reason=${res.stop_reason}`)
    return res.parsed_output.summary.trim()
  }
}
