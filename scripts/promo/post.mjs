// 今日（日本時間）の投稿をXとThreadsに出す。GitHub Actionsから毎朝実行。
// PROMO_ENABLED=true のときだけ本当に投稿し、それ以外は内容を表示するだけ（ドライラン）。
// images（public/ からのパス）がある投稿は画像付きで出す。X は画像をアップロードして添付、Threads はサイトに公開済みの画像の URL を渡す。
//   node scripts/promo/post.mjs            今日の分
//   node scripts/promo/post.mjs 2026-12-08 日付を指定（確認用）
import fs from 'node:fs'
import { composeText, imageFile, imageUrl, loadConfig, loadPosted, loadQueue, savePosted, todayJst, validate } from './lib.mjs'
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
const todays = queue.filter((p) => p.date === date)
if (!todays.length) {
  console.log(`${date} の投稿はありません`)
  process.exit(0)
}

let failed = 0
const report = [] // Slack に知らせる行
for (const post of todays) {
  posted[post.id] ??= {}
  for (const platform of config.platforms) {
    if (posted[post.id][platform]) {
      console.log(`[skip] ${post.id} ${platform}: 投稿済み`)
      continue
    }
    const text = composeText(config, post, platform)
    const images = post.images ?? []
    if (!enabled) {
      console.log(`[dry-run] ${platform} ${post.id}${images.length ? `（画像 ${images.join(' ')}）` : ''}\n${text}\n`)
      continue
    }
    try {
      const id = platform === 'x' ? await postToX(text, images) : await postToThreads(text, images)
      posted[post.id][platform] = { id, at: new Date().toISOString() }
      console.log(`[ok] ${platform} ${post.id} → ${id}`)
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
if (report.length) await sendSlack(`SNS に投稿しました（${date}）`, report)
if (failed) process.exit(1)

// ---- X（OAuth 2.0 ユーザーコンテキスト。X_ACCESS_TOKEN は直前のステップで x-refresh.mjs が用意する） ----
async function postToX(text, images = []) {
  const token = process.env.X_ACCESS_TOKEN
  if (!token) throw new Error('X_ACCESS_TOKEN が未設定です（x-auth.mjs で X_REFRESH_TOKEN を登録したか確認）')
  let mediaIds = []
  if (images.length) {
    try {
      for (const img of images) mediaIds.push(await uploadToX(token, img))
    } catch (e) {
      // media.write の許可が無い古いトークン（x-auth.mjs をやり直す前）は 401/403。その日は文字だけで出して止めない
      if (!e.authError) throw e
      console.error(`[warn] X に画像を上げられないので文字だけで投稿します（x-auth.mjs をやり直して media.write を許可する）: ${e.message}`)
      mediaIds = []
    }
  }
  const res = await fetch('https://api.x.com/2/tweets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mediaIds.length ? { text, media: { media_ids: mediaIds } } : { text }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(`X ${res.status}: ${JSON.stringify(body)}`)
  return body.data?.id
}

// X の画像アップロード（POST /2/media/upload、multipart。要 media.write）。返すのは media の id
async function uploadToX(token, img) {
  const form = new FormData()
  form.append('media', new Blob([fs.readFileSync(imageFile(img))], { type: 'image/jpeg' }), img.split('/').pop())
  form.append('media_category', 'tweet_image')
  const res = await fetch('https://api.x.com/2/media/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.data?.id) {
    const e = new Error(`X画像 ${res.status}: ${JSON.stringify(body)}`)
    e.authError = res.status === 401 || res.status === 403
    throw e
  }
  return body.data.id
}

// ---- Threads（自分のアカウントに投稿：コンテナ作成 → 公開。画像1枚は IMAGE、2枚以上はカルーセル） ----
// 画像は Threads がサイトから取りに来るので、main にマージされて meru-soft.com に出ている必要がある
async function postToThreads(text, images = []) {
  const token = process.env.THREADS_TOKEN
  if (!token) throw new Error('THREADS_TOKEN が未設定です')
  const api = 'https://graph.threads.net/v1.0/me'
  const container = async (params) => {
    const res = await fetch(`${api}/threads`, { method: 'POST', body: new URLSearchParams({ ...params, access_token: token }) })
    const c = await res.json().catch(() => ({}))
    if (!res.ok || !c.id) throw new Error(`Threads作成 ${res.status}: ${JSON.stringify(c)}`)
    return c.id
  }
  let id
  if (images.length === 0) {
    id = await container({ media_type: 'TEXT', text })
  } else if (images.length === 1) {
    id = await container({ media_type: 'IMAGE', image_url: imageUrl(config, images[0]), text })
  } else {
    const children = []
    for (const img of images) children.push(await container({ media_type: 'IMAGE', image_url: imageUrl(config, img), is_carousel_item: 'true' }))
    id = await container({ media_type: 'CAROUSEL', children: children.join(','), text })
  }
  const c = { id }
  // 画像は取り込みに時間がかかる（公式は平均30秒待ってから公開をすすめている）
  await new Promise((r) => setTimeout(r, images.length ? 30000 : 5000))
  const pub = await fetch(`${api}/threads_publish`, {
    method: 'POST',
    body: new URLSearchParams({ creation_id: c.id, access_token: token }),
  })
  const p = await pub.json().catch(() => ({}))
  if (!pub.ok || !p.id) throw new Error(`Threads公開 ${pub.status}: ${JSON.stringify(p)}`)
  return p.id
}
