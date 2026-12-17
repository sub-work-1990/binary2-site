// X の投稿用アクセストークン（2時間で切れる）を、リフレッシュトークンで取り直す。GitHub Actions の投稿の前に実行。
// X のリフレッシュトークンは一度使うと無効になるので、新しいものをすぐ Secret X_REFRESH_TOKEN に保存し直す（gh と PROMO_PAT を使う）。
// アクセストークンはログに出さないようマスクしてから、後のステップ用に $GITHUB_ENV の X_ACCESS_TOKEN に渡す。
import { appendFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

if (!process.env.X_REFRESH_TOKEN) {
  // まだ x-auth.mjs をしていない。X は投稿の段階で「未設定」として失敗させ、Threads は止めない
  console.log('X_REFRESH_TOKEN が未設定なので、X のトークン更新を飛ばします')
  process.exit(0)
}
for (const k of ['X_CLIENT_ID', 'X_CLIENT_SECRET', 'X_REFRESH_TOKEN', 'GH_TOKEN', 'GITHUB_REPOSITORY', 'GITHUB_ENV']) {
  if (!process.env[k]) {
    console.error(`${k} が未設定です`)
    process.exit(1)
  }
}
const { X_CLIENT_ID: id, X_CLIENT_SECRET: secret, X_REFRESH_TOKEN: refresh } = process.env

const repo = process.env.GITHUB_REPOSITORY
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// 先に PROMO_PAT で Secrets を書けるか確かめる。だめならリフレッシュトークンを使わずに止める（使ってから保存に失敗すると、トークンを失う）
const check = spawnSync('gh', ['api', `repos/${repo}/actions/secrets/public-key`, '--silent'], { encoding: 'utf8' })
if (check.status !== 0) {
  console.error(`PROMO_PAT で ${repo} の Secrets を読み書きできません（期限切れか権限不足）。X のトークンには触らずに止めます: ${check.stderr.trim()}`)
  process.exit(1)
}

// 一時的な失敗（429・5xx・通信エラー）だけ数回やり直す。400 などはリフレッシュトークンの問題なのでやり直さない
let res
let body = {}
for (let i = 0; i < 3; i++) {
  try {
    res = await fetch('https://api.x.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
    })
    body = await res.json().catch(() => ({}))
    if (res.status !== 429 && res.status < 500) break
  } catch (e) {
    console.error(`X への接続に失敗しました（${i + 1}回目）: ${e.message}`)
  }
  await sleep(5000 * (i + 1))
}
if (!res?.ok || !body.access_token) {
  console.error(`X のトークンを更新できませんでした ${res?.status ?? '-'}: ${body.error ?? ''} ${body.error_description ?? ''}`)
  console.error('リフレッシュトークンが無効になっている場合は、手元で node scripts/promo/x-auth.mjs をやり直してください')
  process.exit(1)
}
console.log(`::add-mask::${body.access_token}`)
// 付いている許可（秘密ではない）。画像付きの投稿には media.write が要る（無いと X は文字だけで出る）
const scopes = String(body.scope ?? '').split(/\s+/).filter(Boolean)
console.log(`X のトークンの許可：${scopes.join(' ') || '（返ってこなかった）'}`)
// X は media.write を「media」と返す（2026-12-18 に画像を上げて確認。promo-x-check）。どちらでも可とする
if (scopes.length && !scopes.includes('media.write') && !scopes.includes('media')) console.log('::warning::media.write の許可がありません。画像付きの投稿は X では文字だけになります（手元で node scripts/promo/x-auth.mjs をやり直す）')
if (body.refresh_token) console.log(`::add-mask::${body.refresh_token}`)
// アクセストークンは保存の成否にかかわらず先に渡す（今日の投稿はできるように）
appendFileSync(process.env.GITHUB_ENV, `X_ACCESS_TOKEN=${body.access_token}\n`)

if (!body.refresh_token) {
  console.error('新しいリフレッシュトークンが返りませんでした。今日は投稿できますが、次回の前に x-auth.mjs をやり直してください')
  process.exit(1)
}
let saved = false
let lastErr = ''
for (let i = 0; i < 3 && !saved; i++) {
  const r = spawnSync('gh', ['secret', 'set', 'X_REFRESH_TOKEN', '--repo', repo], { input: body.refresh_token, encoding: 'utf8' })
  saved = r.status === 0
  lastErr = r.stderr.trim()
  if (!saved) await sleep(3000 * (i + 1))
}
if (!saved) {
  // 古いリフレッシュトークンはもう使えない。今日は投稿できるが、次回から投稿できなくなる
  console.error(`新しいリフレッシュトークンを保存できませんでした（PROMO_PAT を確認）: ${lastErr}`)
  console.error('次回の投稿の前に、手元で node scripts/promo/x-auth.mjs をやり直してください')
  process.exit(1)
}
console.log('X のトークンを更新し、新しいリフレッシュトークンを保存しました')
