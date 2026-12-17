// X と Threads の数字（フォロワー・投稿ごとのビュー・いいね・返信・リポスト）を取り、promo/stats.json に積み上げる。
// 毎朝の投稿（promo-post.yml）のあとに動き、tools の数字のスプシ（SNS タブ・推移のグラフ）がこのファイルを読む。
//
// 読むもの（無い SNS は飛ばす。トークンはログに出さない）
//   X_ACCESS_TOKEN … x-refresh.mjs が $GITHUB_ENV に入れる OAuth 2.0 のアクセストークン（tweet.read・users.read）
//   THREADS_TOKEN  … Threads の長期トークン。数字を読むには threads_manage_insights の許可が要る
// 費用：X は読み取りも従量課金（自分のユーザー1回＋直近14日の自分の投稿。1日数円）。Threads は無料
// 片方が失敗しても、もう片方は記録して緑で終わる（失敗は stats.json に status: error として残る）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { jstDate, mergeStats, sortStats, windowStart } from './stats-lib.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const FILE = path.join(root, 'promo/stats.json')
const now = new Date()
const date = jstDate(now)
const since = windowStart(now)

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`${res.status}: ${JSON.stringify(body.error ?? body.errors ?? body.title ?? body).slice(0, 200)}`)
  return body
}

// ---- X（自分のアカウントの公開の数字。impression_count がビュー） ----
async function fetchX(token) {
  const h = { Authorization: `Bearer ${token}` }
  const me = await getJson('https://api.x.com/2/users/me?user.fields=public_metrics', h)
  const m = me.data?.public_metrics ?? {}
  const q = new URLSearchParams({
    max_results: '100',
    start_time: since.toISOString(),
    exclude: 'replies,retweets',
    'tweet.fields': 'public_metrics,created_at',
  })
  const list = await getJson(`https://api.x.com/2/users/${me.data.id}/tweets?${q}`, h)
  const posts = (list.data ?? []).map((t) => ({
    id: t.id,
    at: t.created_at,
    views: t.public_metrics?.impression_count,
    likes: t.public_metrics?.like_count,
    replies: t.public_metrics?.reply_count,
    reposts: t.public_metrics?.retweet_count,
    quotes: t.public_metrics?.quote_count,
  }))
  return { account: { followers: m.followers_count, following: m.following_count, total_posts: m.tweet_count }, posts }
}

// ---- Threads（Insights API。threads_manage_insights が要る） ----
const THREADS = 'https://graph.threads.net/v1.0'
const insightValue = (d) => d?.total_value?.value ?? (d?.values ?? []).reduce((a, v) => a + (v.value ?? 0), 0)

async function fetchThreads(token) {
  const t = encodeURIComponent(token)
  const fol = await getJson(`${THREADS}/me/threads_insights?metric=followers_count&access_token=${t}`)
  const day = Math.floor(now.getTime() / 1000)
  const pv = await getJson(`${THREADS}/me/threads_insights?metric=views&since=${day - 86400}&until=${day}&access_token=${t}`)
  const list = await getJson(`${THREADS}/me/threads?fields=id,timestamp,media_type&since=${Math.floor(since.getTime() / 1000)}&limit=100&access_token=${t}`)
  const posts = []
  for (const p of list.data ?? []) {
    if (p.media_type === 'REPOST_FACADE') continue
    const ins = await getJson(`${THREADS}/${p.id}/insights?metric=views,likes,replies,reposts,quotes&access_token=${t}`)
    const by = Object.fromEntries((ins.data ?? []).map((d) => [d.name, insightValue(d)]))
    posts.push({ id: p.id, at: p.timestamp, ...by })
  }
  return { account: { followers: insightValue(fol.data?.[0]), profile_views_24h: insightValue(pv.data?.[0]) }, posts }
}

let stats = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {}
for (const [name, env, fn] of [['x', 'X_ACCESS_TOKEN', fetchX], ['threads', 'THREADS_TOKEN', fetchThreads]]) {
  const token = process.env[env]
  if (!token) { console.log(`${name}: ${env} が無いので飛ばします`); continue }
  try {
    const got = await fn(token)
    stats = mergeStats(stats, date, name, got)
    const d = stats.daily[date][name]
    console.log(`${name}: フォロワー ${d.followers ?? '-'}、ビュー累計 ${d.views ?? '-'}（取り直した投稿 ${got.posts.length} 件）`)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    stats = mergeStats(stats, date, name, { error: msg })
    console.log(`::warning::${name} の数字を取れませんでした: ${msg.slice(0, 200)}`)
  }
}
fs.writeFileSync(FILE, JSON.stringify(sortStats(stats), null, 2) + '\n')
