// 翌週（月〜日）の投稿案7本をClaudeで作り、promo/queue/<月曜>.json に書く。
// GitHub Actionsが毎週金曜に実行し、PRにする。gakuさんはPRを読んでマージするだけ。
//   ANTHROPIC_API_KEY=... node scripts/promo/generate.mjs [週の月曜 YYYY-MM-DD]
import fs from 'node:fs'
import path from 'node:path'
import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { z } from 'zod'
import { QUEUE_DIR, loadConfig, loadQueue, todayJst, validate } from './lib.mjs'

// 外に出る文を7本、決まりを守って書くので Sonnet 5.6（2026-12-19 オーナー決定：単純は Haiku・複雑でも Sonnet・Opus は原則使わない。ops の strategy/budget.md）
const MODEL = 'claude-sonnet-5-6'
const config = loadConfig()

const monday = process.argv[2] ?? nextMonday(todayJst())
const outFile = path.join(QUEUE_DIR, `${monday}.json`)
if (fs.existsSync(outFile)) {
  console.log(`${monday} の週はもうあります（${outFile}）`)
  process.exit(0)
}

const dates = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
// generate: false のもの（解説漫画など、画像付きで別に足す投稿）は、毎週の文章の投稿案に入れない
const serviceIds = Object.keys(config.services).filter((id) => config.services[id].generate !== false)
// 1日1サービス。config.focus（アカウントの軸。いまは民泊）に週 perWeek 本を1日おきに回し、残りの日はほかのサービスを順番に。
// 毎週ずらして、同じ曜日に同じサービスが続かないようにする
const week = Math.round(new Date(`${monday}T00:00:00Z`).getTime() / (7 * 86400000))
const focus = (config.focus?.services ?? []).filter((id) => serviceIds.includes(id))
const focusDays = new Set(focus.length ? [0, 2, 4, 6, 1, 3, 5].slice(0, Math.min(config.focus.perWeek ?? 0, 7)) : [])
const others = serviceIds.filter((id) => !focus.includes(id))
let fi = (week * focusDays.size) % Math.max(focus.length, 1)
let oi = (week * (7 - focusDays.size)) % Math.max(others.length, 1)
const plan = dates.map((date, i) => ({ date, service: focusDays.has(i) ? focus[fi++ % focus.length] : others[oi++ % others.length] }))

// X のリンク（link: true）は url のあるサービスだけ、週の上限まで。Threads は lib.mjs が毎回リンクを付ける
// 別のファイル（告知・漫画など promo/queue/<名前>.json）でその週に使っている分は先に引く。作り直す週のファイル自身は数えない
const weeklyFile = `${monday}.json`
const usedElsewhere = loadQueue().filter((p) => p.link && p.file !== weeklyFile && dates.includes(p.date)).length
let linkBudget = Math.max(0, config.xLinkPostsPerWeek - usedElsewhere)
for (const p of plan) {
  p.link = Boolean(config.services[p.service].url) && linkBudget > 0
  if (p.link) linkBudget--
}

const recent = loadQueue()
  .filter((p) => p.date >= addDays(monday, -42))
  .map((p) => `- ${p.service}: ${p.text}`)
  .join('\n')

const SYSTEM = `あなたは個人の開発スタジオ「メルーソフト」の公式SNS（XとThreads）の投稿を書く担当です。
メルーソフトはAIを使った小さな業務向けWebサービスを作っています。アカウントの軸は「民泊のホストと小さな会社が、法令や手続きのうっかりを防ぐ実務のコツ」です。
フォロワーがまだ少ないので、知らない人のタイムラインやタグ・検索に出たときに、最初の1行で手を止めてもらい、保存やフォローをしたくなる投稿にします。

型（毎回この形）:
- 1行目はフック。対象者が「自分のことだ」と思う一文を全角30文字以内で。よくある思い込み・見落としやすい期限・具体的な数字・問いかけのどれか（例「民泊の定期報告、宿泊0件の月も要ります。」「求人票の「固定残業代込み」、それだけだと足りません。」）。
- 1行目のあとは改行し、答えを短い行か「・」の箇条書き2〜3点で。1行は全角25文字前後まで。
- 最後の1行は、保存して見返したくなる一言か、読み手が答えやすい問いかけ（例「あなたの宿では、どう数えていますか。」）。
- 全体で全角120文字以内（改行込み）。中身は対象者がすぐ使える知識を1つだけ。

書き方:
- 日本語、です・ます調。落ち着いた実務的な文体。絵文字と顔文字は使わない。
- 法令や制度に触れるときは、確実に正しい一般的な内容だけを書く。条文番号・施行日・数字は確信があるときだけ書き、迷ったら書かない。断定的な法的判断はしない。
- ハッシュタグは本文に書かない（サービスごとに決めたタグが自動で付く）。
- 本文に URL は書かない。リンクは自動で付く（Threads は本文の後ろに毎回、X は link が true の投稿だけ本文のすぐ下の返信に）。URLが付いても付かなくても自然に読める本文にする。
- サービス名は、link が true の投稿だけで自然に1回出す。link が false の投稿では宣伝せず、リンクを指す言葉（「下記」「こちら」「リプ欄」など）も書かない。
- 「公開準備中」「開発中」と書かれたサービスは、まだ使えない。link が true の投稿で触れるときは「準備中で事前登録を受け付けています」のように書き、今すぐ使えるように書かない。料金に触れるなら「予定」と書く。

禁止:
- 架空の利用者の声・体験談・実績・数字（利用者数、満足度など）。メルーソフトはまだ利用者の実績を持っていない。
- 「最安」「No.1」「日本一」「絶対」「必ず」などの誇大表現、「今だけ」「残りわずか」「先着」などの煽り。「知らないと損」「9割が知らない」のような根拠のない煽りのフックも使わない。
- 他社や他サービスへの言及、批判。
- 過去の投稿と同じ内容や言い回し。`

const services = serviceIds
  .map((id) => {
    const s = config.services[id]
    return `## ${id}（${s.name}）\n対象者: ${s.audience}\nサービス: ${s.pitch}\n話題の例: ${s.themes.join('、')}`
  })
  .join('\n\n')

const Schema = z.object({
  posts: z.array(z.object({ date: z.string(), service: z.string(), text: z.string() })),
})

const client = new Anthropic()
let feedback = ''
for (let attempt = 1; attempt <= 3; attempt++) {
  const res = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    output_config: { format: betaZodOutputFormat(Schema), effort: 'medium' },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: [
      {
        role: 'user',
        content: `# サービス\n${services}\n\n# 直近の投稿（重複させない）\n${recent || 'なし'}\n\n# 今回の割り当て（この順・この日付・このserviceで1本ずつ）\n${plan
          .map((p) => `- ${p.date} ${p.service}${p.link ? '（link: true。サービス名を1回出す。リンクは自動で付く）' : ''}`)
          .join('\n')}${feedback}`,
      },
    ],
  })
  if (res.stop_reason === 'refusal' || !res.parsed_output) {
    console.error('投稿案を作れませんでした', res.stop_reason)
    process.exit(1)
  }
  const posts = plan.map((p, i) => ({
    date: p.date,
    service: p.service,
    text: (res.parsed_output.posts[i]?.text ?? '').trim(),
    link: p.link,
  }))
  const errors = validate(config, [...loadQueue(), ...posts.map((p, i) => ({ ...p, file: 'new', id: `new-${i}` }))])
  if (!errors.length) {
    fs.mkdirSync(QUEUE_DIR, { recursive: true })
    fs.writeFileSync(outFile, JSON.stringify({ week: monday, generatedBy: MODEL, posts }, null, 2) + '\n')
    console.log(`作成しました: ${outFile}`)
    for (const p of posts) console.log(`- ${p.date} ${p.service}${p.link ? ' [link]' : ''}: ${p.text}`)
    process.exit(0)
  }
  console.error(`試行${attempt}: 検査で${errors.length}件の問題`, errors)
  feedback = `\n\n# 前回の案の問題（直して書き直す）\n${errors.map((e) => `- ${e}`).join('\n')}`
}
console.error('3回試しても検査に通る案を作れませんでした')
process.exit(1)

function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function nextMonday(date) {
  const d = new Date(`${date}T00:00:00Z`)
  const add = ((8 - d.getUTCDay()) % 7) || 7
  return addDays(date, add)
}
