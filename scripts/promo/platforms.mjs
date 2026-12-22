// X と Threads に投稿する処理（毎朝の投稿 post.mjs と、新着の自動投稿 news.mjs が使う）。
// X は X_ACCESS_TOKEN（直前のステップで x-refresh.mjs が用意する）、Threads は THREADS_TOKEN を環境変数で受け取る
import fs from 'node:fs'
import { imageFile, imageUrl, loadConfig } from './lib.mjs'

// ---- X（OAuth 2.0 ユーザーコンテキスト。X_ACCESS_TOKEN は直前のステップで x-refresh.mjs が用意する） ----
// replyTo を渡すと、その投稿への返信にする（自分の投稿への返信＝リンクを本文の下に出すときだけ使う。他人への自動返信はしない）
export async function postToX(text, images = [], replyTo = undefined) {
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
    body: JSON.stringify({
      text,
      ...(mediaIds.length ? { media: { media_ids: mediaIds } } : {}),
      ...(replyTo ? { reply: { in_reply_to_tweet_id: replyTo } } : {}),
    }),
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
// 動画（video。public/ からの .mp4）は VIDEO のコンテナ。取り込みに時間がかかるので長めに待ち、だめなら images（無ければ文字）で出し直す
// topicTag はトピックタグ（API の topic_tag。1投稿に1つ。タグのフィードや検索から、フォロワー以外にも見つけてもらう）。
// タグを付けたコンテナが作れなかったときは、タグなしで作り直してその日の投稿を落とさない
export async function postToThreads(text, images = [], plainText = null, video = undefined, topicTag = '') {
  const token = process.env.THREADS_TOKEN
  if (!token) throw new Error('THREADS_TOKEN が未設定です')
  const api = 'https://graph.threads.net/v1.0'
  const container = async (params) => {
    const res = await fetch(`${api}/me/threads`, { method: 'POST', body: new URLSearchParams({ ...params, access_token: token }) })
    const c = await res.json().catch(() => ({}))
    if (!res.ok || !c.id) throw new Error(`Threads作成 ${res.status}: ${JSON.stringify(c)}`)
    return c.id
  }
  // 投稿そのもの（カルーセルの子以外）のコンテナ。タグが原因で断られたら、タグなしでもう1回だけ作る
  let tag = topicTag
  const post = async (params) => {
    if (!tag) return container(params)
    try {
      return await container({ ...params, topic_tag: tag })
    } catch (e) {
      console.error(`[warn] Threads がトピックタグ「${tag}」付きのコンテナを作れなかったので、タグなしで作り直します: ${String(e.message).slice(0, 200)}`)
      tag = ''
      return container(params)
    }
  }
  const config = images.length || video ? loadConfig() : null // 画像・動画の URL（サイトのアドレス）を作るときだけ使う
  const create = async (body) => {
    if (video) return post({ media_type: 'VIDEO', video_url: imageUrl(config, video), text: body })
    if (images.length === 0) return post({ media_type: 'TEXT', text: body })
    if (images.length === 1) return post({ media_type: 'IMAGE', image_url: imageUrl(config, images[0]), text: body })
    const children = []
    for (const img of images) children.push(await container({ media_type: 'IMAGE', image_url: imageUrl(config, img), is_carousel_item: 'true' }))
    // 子の取り込みが終わる前にカルーセルを作ると、子の id が無効（subcode 4279004）として断られる（2026-12-22 に起きた）
    for (const child of children) await waitFinished(api, token, child, 60000, 0)
    return post({ media_type: 'CAROUSEL', children: children.join(','), text: body })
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
  // 出し方を順に試し、どれかが通ればその日の投稿を落とさない。どの段の失敗も次の段に進む（2026-12-22：画像の出し直しが
  // 別のエラー 4279004 で止まり、URL を外した本文まで行かずに落ちた）
  //   1. 動画（あれば）→ 2. 画像か文字（本文にリンク・タグ付き）→ 3. 30秒待って、タグなしで同じもの → 4. URL を外した本文（タグなし）
  const attempts = []
  if (video) attempts.push({ label: '動画', video, body: text, tag: topicTag })
  attempts.push({ label: images.length ? '画像' : '文字', body: text, tag: topicTag })
  attempts.push({ label: '待ってタグなしで出し直し', body: text, tag: '', wait: 30000 })
  if (plainText && plainText !== text) attempts.push({ label: 'URL を外した本文', body: plainText, tag: '' })
  let lastError
  for (const [i, a] of attempts.entries()) {
    if (a.wait) await new Promise((r) => setTimeout(r, a.wait))
    video = a.video
    tag = a.tag
    try {
      return await publish(a.body)
    } catch (e) {
      lastError = e
      const next = attempts[i + 1]
      if (next) console.error(`[warn] Threads の投稿（${a.label}）に失敗したので、次は「${next.label}」で出します: ${String(e.message).slice(0, 200)}`)
    }
  }
  throw lastError
}

// コンテナの取り込みが終わる（status が FINISHED）まで待つ。最初に firstWait（既定30秒）、その後10秒ごとに最大 maxWait（既定90秒、動画は300秒）まで
async function waitFinished(api, token, id, maxWait = 90000, firstWait = 30000) {
  if (firstWait) await new Promise((r) => setTimeout(r, firstWait))
  for (let waited = firstWait; waited < maxWait; waited += 10000) {
    const res = await fetch(`${api}/${id}?fields=status,error_message&access_token=${encodeURIComponent(token)}`)
    const s = await res.json().catch(() => ({}))
    if (!res.ok || s.status === 'FINISHED' || s.status === 'PUBLISHED') return
    if (s.status === 'ERROR' || s.status === 'EXPIRED') throw new Error(`Threadsの取り込み ${s.status}: ${s.error_message ?? ''}`)
    await new Promise((r) => setTimeout(r, 10000))
  }
}
