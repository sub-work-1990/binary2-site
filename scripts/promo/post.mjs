// 今日（日本時間）の投稿をXとThreadsに出す。GitHub Actionsから毎朝実行。
// PROMO_ENABLED=true のときだけ本当に投稿し、それ以外は内容を表示するだけ（ドライラン）。
// images（public/ からのパス）がある投稿は画像付きで出す。X は画像をアップロードして添付、Threads はサイトに公開済みの画像の URL を渡す。
// video（public/ からの .mp4）がある投稿は、Threads だけ動画で出す（失敗したら images か文字で出し直す）。X は動画を使わない。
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
    const video = platform === 'threads' ? post.video : undefined
    if (!enabled) {
      const media = video ? `（動画 ${video}）` : images.length ? `（画像 ${images.join(' ')}）` : ''
      console.log(`[dry-run] ${platform} ${post.id}${media}\n${text}\n`)
      continue
    }
    try {
      const id = platform === 'x' ? await postToX(text, images) : await postToThreads(text, images, post.text, video)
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
if (report.length) await sendSlack(failed ? `SNS の投稿に失敗あり（${date}）` : `SNS に投稿しました（${date}）`, report)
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
// 文字だけの投稿は、本文の最初の URL を Threads がリンクのプレビューにする。プレビューを作れないと公開で
// 「invalid link attachment」（subcode 4279047）になる（2026-12-17 に実際に起きた）。そのときは1回だけ待って出し直し、
// それでもだめなら URL を外した本文（plainText）で出して、その日の投稿を落とさない
// 動画（video）は VIDEO のコンテナ。取り込みに時間がかかるので長めに待ち、だめなら images（無ければ文字）で出し直す
async function postToThreads(text, images = [], plainText = null, video = undefined) {
  const token = process.env.THREADS_TOKEN
  if (!token) throw new Error('THREADS_TOKEN が未設定です')
  const api = 'https://graph.threads.net/v1.0'
  const container = async (params) => {
    const res = await fetch(`${api}/me/threads`, { method: 'POST', body: new URLSearchParams({ ...params, access_token: token }) })
    const c = await res.json().catch(() => ({}))
    if (!res.ok || !c.id) throw new Error(`Threads作成 ${res.status}: ${JSON.stringify(c)}`)
    return c.id
  }
  const create = async (body) => {
    if (video) return container({ media_type: 'VIDEO', video_url: imageUrl(config, video), text: body })
    if (images.length === 0) return container({ media_type: 'TEXT', text: body })
    if (images.length === 1) return container({ media_type: 'IMAGE', image_url: imageUrl(config, images[0]), text: body })
    const children = []
    for (const img of images) children.push(await container({ media_type: 'IMAGE', image_url: imageUrl(config, img), is_carousel_item: 'true' }))
    return container({ media_type: 'CAROUSEL', children: children.join(','), text: body })
  }
  const publish = async (body) => {
    const id = await create(body)
    // 公式は平均30秒待ってから公開をすすめている。リンクのプレビューの取り込みにも時間がかかるので、文字だけでも待つ
    await waitFinished(api, token, id, video ? 300000 : 90000)
    const pub = await fetch(`${api}/me/threads_publish`, {
      method: 'POST',
      body: new URLSearchParams({ creation_id: id, access_token: token }),
    })
    const p = await pub.json().catch(() => ({}))
    if (!pub.ok || !p.id) {
      const e = new Error(`Threads公開 ${pub.status}: ${JSON.stringify(p)}`)
      e.badLink = p?.error?.error_subcode === 4279047
      throw e
    }
    return p.id
  }
  if (video) {
    try {
      return await publish(text)
    } catch (e) {
      console.error(`[warn] Threads の動画の投稿に失敗したので、${images.length ? '画像' : '文字'}で出し直します: ${String(e.message).slice(0, 200)}`)
      video = undefined
    }
  }
  try {
    return await publish(text)
  } catch (e) {
    if (!e.badLink) throw e
    console.error(`[warn] Threads がリンクのプレビューを作れませんでした。待って出し直します: ${e.message.slice(0, 200)}`)
  }
  try {
    return await publish(text)
  } catch (e) {
    if (!e.badLink || !plainText || plainText === text) throw e
    console.error('[warn] 出し直しても同じだったので、URL を外した本文で出します（サイトが Threads の取得を断っていないか確かめる）')
  }
  return publish(plainText)
}

// コンテナの取り込みが終わる（status が FINISHED）まで待つ。最初に30秒、その後10秒ごとに最大 maxWait（既定90秒、動画は300秒）まで
async function waitFinished(api, token, id, maxWait = 90000) {
  await new Promise((r) => setTimeout(r, 30000))
  for (let waited = 30000; waited < maxWait; waited += 10000) {
    const res = await fetch(`${api}/${id}?fields=status,error_message&access_token=${encodeURIComponent(token)}`)
    const s = await res.json().catch(() => ({}))
    if (!res.ok || s.status === 'FINISHED' || s.status === 'PUBLISHED') return
    if (s.status === 'ERROR' || s.status === 'EXPIRED') throw new Error(`Threadsの取り込み ${s.status}: ${s.error_message ?? ''}`)
    await new Promise((r) => setTimeout(r, 10000))
  }
}
