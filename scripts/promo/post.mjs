// 今日（日本時間）の投稿をXとThreadsに出す。GitHub Actionsから毎朝実行。
// PROMO_ENABLED=true のときだけ本当に投稿し、それ以外は内容を表示するだけ（ドライラン）。
// images（public/ からのパス）がある投稿は画像付きで出す。X は画像をアップロードして添付、Threads はサイトに公開済みの画像の URL を渡す。
// video（public/ からの .mp4）がある投稿は、Threads だけ動画で出す（失敗したら images か文字で出し直す）。X は動画を使わない。
// X は本文の後ろにハッシュタグを付け、link: true の投稿はリンクを自分への返信で出す。Threads はトピックタグを付ける（lib.mjs の tagsFor）。
//   node scripts/promo/post.mjs            今日の分
//   node scripts/promo/post.mjs 2026-12-08 日付を指定（確認用）
import { composeText, loadConfig, loadPosted, loadQueue, savePosted, tagsFor, todayJst, validate, xReplyText } from './lib.mjs'
import { postToThreads, postToX } from './platforms.mjs'
import { sendSlack } from '../slack/send.mjs'

const enabled = process.env.PROMO_ENABLED === 'true'
const date = process.argv[2] ?? todayJst()

const config = loadConfig()
const queue = loadQueue()
const errors = validate(config, queue)
if (errors.length) {
  console.error('キューに問題があるので投稿しません:\n- ' + errors.join('\n- '))
  process.exit(1)
}

const posted = loadPosted()
// 前の日に出せなかった分（どこかの投稿先で失敗したもの）も、1日だけ遅れて出し直す（2026-12-22 の Threads の漫画が落ちたため）。
// 2日以上前のものは出さない（古い話題を何度も出さないため。必要なら workflow_dispatch で日付を指定する）
const yesterday = new Date(Date.parse(`${date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10)
const missed = queue.filter((p) => p.date === yesterday && config.platforms.some((pl) => !posted[p.id]?.[pl]))
for (const p of missed) console.log(`[catch-up] ${p.id}: 前の日に出せなかった投稿先（${config.platforms.filter((pl) => !posted[p.id]?.[pl]).join('・')}）に出し直します`)
const todays = [...missed, ...queue.filter((p) => p.date === date)]
if (!todays.length) {
  console.log(`${date} の投稿はありません`)
  process.exit(0)
}

let failed = 0
const report = [] // Slack に知らせる行
// 同じ日に2本以上あるとき（毎週の投稿＋漫画＋告知など）は、続けて出さずに postGapMinutes ずつ間をあける。
// 途中で落ちても後の「投稿記録を保存」で出した分が残るよう、投稿のたびに posted.json に書く（X のアクセストークンは2時間なので、1日10本程度まで）
const gapMs = (config.postGapMinutes ?? 0) * 60_000
let postedSomething = false
let xCount = 0 // この実行で X に出した（出そうとした）本数
for (const post of todays) {
  posted[post.id] ??= {}
  const pending = config.platforms.some((pl) => !posted[post.id][pl])
  if (enabled && pending && postedSomething && gapMs > 0) {
    console.log(`${config.postGapMinutes}分待ってから次の投稿を出します`)
    await new Promise((r) => setTimeout(r, gapMs))
  }
  for (const platform of config.platforms) {
    if (posted[post.id][platform]) {
      console.log(`[skip] ${post.id} ${platform}: 投稿済み`)
      continue
    }
    // X は1日 config.x.maxPerDay 本まで（キューの先頭から）。超えた分は出さずに印を付け、翌朝の出し直しにも回さない
    if (platform === 'x' && config.x?.maxPerDay !== undefined && xCount >= config.x.maxPerDay) {
      console.log(`[skip] ${post.id} x: 1日${config.x.maxPerDay}本まで（Threads だけに出す）`)
      if (enabled) {
        posted[post.id].x = { skipped: 'maxPerDay', at: new Date().toISOString() }
        savePosted(posted)
      }
      continue
    }
    if (platform === 'x') xCount++
    const text = composeText(config, post, platform)
    const images = post.images ?? []
    const video = platform === 'threads' ? post.video : undefined
    const topicTag = platform === 'threads' ? tagsFor(config, post).threads : ''
    const reply = platform === 'x' ? xReplyText(config, post) : null
    if (!enabled) {
      const media = video ? `（動画 ${video}）` : images.length ? `（画像 ${images.join(' ')}）` : ''
      const extra = (topicTag ? `\n（トピックタグ ${topicTag}）` : '') + (reply ? `\n（返信）${reply}` : '')
      console.log(`[dry-run] ${platform} ${post.id}${media}\n${text}${extra}\n`)
      continue
    }
    try {
      const id = platform === 'x' ? await postToX(text, images) : await postToThreads(text, images, post.text, video, topicTag)
      posted[post.id][platform] = { id, at: new Date().toISOString() }
      savePosted(posted)
      postedSomething = true
      console.log(`[ok] ${platform} ${post.id} → ${id}`)
      if (reply) {
        // リンクの返信は本文の付け足し。失敗しても本文は出ているので、知らせるだけでジョブは落とさない（出し直すと本文が重複するため）
        try {
          posted[post.id][platform].reply = await postToX(reply, [], id)
          savePosted(posted)
          console.log(`[ok] x ${post.id} のリンクの返信 → ${posted[post.id][platform].reply}`)
        } catch (e) {
          console.error(`[warn] x ${post.id} のリンクの返信に失敗: ${e.message}`)
          report.push(`X のリンクの返信は失敗（本文は投稿済み）：${String(e.message).slice(0, 120)}`)
        }
      }
      const where = platform === 'x' ? `X https://x.com/i/web/status/${id}` : platform === 'threads' ? 'Threads' : platform
      report.push(`${where}：${text.split('\n')[0].slice(0, 60)}…`)
    } catch (e) {
      failed++
      console.error(`[error] ${platform} ${post.id}: ${e.message}`)
      report.push(`${platform} は失敗：${String(e.message).slice(0, 120)}`)
    }
  }
}
if (enabled) savePosted(posted)
if (report.length) await sendSlack(failed ? `SNS の投稿に失敗あり（${date}）` : `SNS に投稿しました（${date}）`, report)
if (failed) process.exit(1)
