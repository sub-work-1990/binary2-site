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

const res = await fetch('https://api.x.com/2/oauth2/token', {
  method: 'POST',
  headers: {
    Authorization: 'Basic ' + Buffer.from(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`).toString('base64'),
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
})
const body = await res.json().catch(() => ({}))
if (!res.ok || !body.access_token || !body.refresh_token) {
  console.error(`X のトークンを更新できませんでした ${res.status}: ${body.error ?? ''} ${body.error_description ?? ''}`)
  console.error('リフレッシュトークンが無効になっている場合は、手元で node scripts/promo/x-auth.mjs をやり直してください')
  process.exit(1)
}
console.log(`::add-mask::${body.access_token}`)
console.log(`::add-mask::${body.refresh_token}`)

const r = spawnSync('gh', ['secret', 'set', 'X_REFRESH_TOKEN', '--repo', process.env.GITHUB_REPOSITORY], { input: body.refresh_token, encoding: 'utf8' })
if (r.status !== 0) {
  // 古いリフレッシュトークンはもう使えない。保存できないと次回から投稿できなくなる
  console.error(`新しいリフレッシュトークンを保存できませんでした（PROMO_PAT の権限を確認）: ${r.stderr.trim()}`)
  console.error('次回の投稿の前に、手元で node scripts/promo/x-auth.mjs をやり直してください')
  process.exit(1)
}
appendFileSync(process.env.GITHUB_ENV, `X_ACCESS_TOKEN=${body.access_token}\n`)
console.log('X のトークンを更新し、新しいリフレッシュトークンを保存しました')
