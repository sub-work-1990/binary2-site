// 今日（日本時間）の投稿をXとThreadsに出す。GitHub Actionsから毎朝実行。
// PROMO_ENABLED=true のときだけ本当に投稿し、それ以外は内容を表示するだけ（ドライラン）。
//   node scripts/promo/post.mjs            今日の分
//   node scripts/promo/post.mjs 2026-12-08 日付を指定（確認用）
import { composeText, loadConfig, loadPosted, loadQueue, savePosted, todayJst, validate } from './lib.mjs'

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
const todays = queue.filter((p) => p.date === date)
if (!todays.length) {
  console.log(`${date} の投稿はありません`)
  process.exit(0)
}

let failed = 0
for (const post of todays) {
  posted[post.id] ??= {}
  for (const platform of config.platforms) {
    if (posted[post.id][platform]) {
      console.log(`[skip] ${post.id} ${platform}: 投稿済み`)
      continue
    }
    const text = composeText(config, post, platform)
    if (!enabled) {
      console.log(`[dry-run] ${platform} ${post.id}\n${text}\n`)
      continue
    }
    try {
      const id = platform === 'x' ? await postToX(text) : await postToThreads(text)
      posted[post.id][platform] = { id, at: new Date().toISOString() }
      console.log(`[ok] ${platform} ${post.id} → ${id}`)
    } catch (e) {
      failed++
      console.error(`[error] ${platform} ${post.id}: ${e.message}`)
    }
  }
}
if (enabled) savePosted(posted)
if (failed) process.exit(1)

// ---- X（OAuth 2.0 ユーザーコンテキスト。X_ACCESS_TOKEN は直前のステップで x-refresh.mjs が用意する） ----
async function postToX(text) {
  const token = process.env.X_ACCESS_TOKEN
  if (!token) throw new Error('X_ACCESS_TOKEN が未設定です（x-auth.mjs で X_REFRESH_TOKEN を登録したか確認）')
  const res = await fetch('https://api.x.com/2/tweets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`X ${res.status}: ${JSON.stringify(body)}`)
  return body.data?.id
}

// ---- Threads（自分のアカウントにテキスト投稿：コンテナ作成 → 公開） ----
async function postToThreads(text) {
  const token = process.env.THREADS_TOKEN
  if (!token) throw new Error('THREADS_TOKEN が未設定です')
  const api = 'https://graph.threads.net/v1.0/me'
  const create = await fetch(`${api}/threads`, {
    method: 'POST',
    body: new URLSearchParams({ media_type: 'TEXT', text, access_token: token }),
  })
  const c = await create.json().catch(() => ({}))
  if (!create.ok || !c.id) throw new Error(`Threads作成 ${create.status}: ${JSON.stringify(c)}`)
  await new Promise((r) => setTimeout(r, 5000))
  const pub = await fetch(`${api}/threads_publish`, {
    method: 'POST',
    body: new URLSearchParams({ creation_id: c.id, access_token: token }),
  })
  const p = await pub.json().catch(() => ({}))
  if (!pub.ok || !p.id) throw new Error(`Threads公開 ${pub.status}: ${JSON.stringify(p)}`)
  return p.id
}
