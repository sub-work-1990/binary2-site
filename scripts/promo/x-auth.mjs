// X の投稿用トークンを最初に1回だけ作り、GitHub の Secrets に保存する（手元の PC で実行）。
// 2026-12-01 以降に作った X のアプリは OAuth 1.0a が使えないため、OAuth 2.0（PKCE・リフレッシュトークン）で投稿する。
//
//   node scripts/promo/x-auth.mjs
//
// 1. Client ID と Client Secret を聞く（X Developer Console → アプリ → Keys & Tokens → OAuth 2.0）
// 2. 表示した URL をブラウザで開き、@meru_soft_jp で「許可」する
// 3. 戻ってきたら、トークンを binary2-site の Secrets（X_CLIENT_ID・X_CLIENT_SECRET・X_REFRESH_TOKEN）に直接保存する
//    値は画面に出さない。gh（GitHub CLI）に binary2-site の Secrets を書ける権限でログインしておくこと
//
// アプリの Callback URI に http://127.0.0.1:8765/callback を登録しておく。
// ブラウザが戻り先を開けなかったとき（「接続できません」など）は、そのときのアドレスバーの URL を貼れば続けられる。
import crypto from 'node:crypto'
import http from 'node:http'
import readline from 'node:readline'
import { spawnSync } from 'node:child_process'

const REPO = process.env.PROMO_REPO ?? 'sub-work-1990/binary2-site'
const EXPECT_USER = process.env.X_EXPECT_USER ?? 'meru_soft_jp'
const PORT = 8765
const REDIRECT = `http://127.0.0.1:${PORT}/callback`
// media.write：解説漫画など画像付きの投稿に使う（2026-12 に追加。前のトークンのままだと画像だけ付かない）
const SCOPES = ['tweet.read', 'tweet.write', 'users.read', 'media.write', 'offline.access']

const ask = (q, { mute = false } = {}) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    if (mute) rl._writeToOutput = (s) => { if (s.startsWith(q)) process.stdout.write(q) }
    rl.question(q, (a) => { rl.close(); if (mute) process.stdout.write('\n'); resolve(a.trim()) })
  })

// X で許可を取る前に、gh で Secrets を書けるか確かめる（許可のあとで保存に失敗しないように）
const login = spawnSync('gh', ['api', 'user', '-q', '.login'], { encoding: 'utf8' })
if (login.status !== 0) {
  console.error('gh（GitHub CLI）にログインしていません。先に `gh auth login` を実行してください')
  process.exit(1)
}
const canWrite = spawnSync('gh', ['api', `repos/${REPO}/actions/secrets/public-key`, '--silent'], { encoding: 'utf8' })
if (canWrite.status !== 0) {
  console.error(`gh のアカウント ${login.stdout.trim()} では ${REPO} の Secrets を書けません。\`gh auth switch\` で管理者のアカウントに切り替えてください`)
  process.exit(1)
}
console.log(`GitHub: ${login.stdout.trim()} で ${REPO} の Secrets に保存します`)

const clientId = await ask('Client ID: ')
const clientSecret = await ask('Client Secret（入力は表示されません）: ', { mute: true })
if (!clientId || !clientSecret) {
  console.error('Client ID と Client Secret の両方が要ります')
  process.exit(1)
}

const b64url = (buf) => buf.toString('base64url')
const verifier = b64url(crypto.randomBytes(48))
const challenge = b64url(crypto.createHash('sha256').update(verifier).digest())
const state = b64url(crypto.randomBytes(16))
const authUrl = new URL('https://x.com/i/oauth2/authorize')
authUrl.search = new URLSearchParams({
  response_type: 'code',
  client_id: clientId,
  redirect_uri: REDIRECT,
  scope: SCOPES.join(' '),
  state,
  code_challenge: challenge,
  code_challenge_method: 'S256',
}).toString()

console.log(`\n次の URL をブラウザで開き、@${EXPECT_USER} でログインした状態で「許可」してください:\n\n${authUrl}\n`)
console.log(`（ブラウザが ${REDIRECT} を開けなかったときは、そのときのアドレスバーの URL をここに貼って Enter）\n`)

const fail = (e) => { console.error(e.message); process.exit(1) }
const code = await new Promise((resolve, reject) => {
  const done = (u) => {
    const p = new URL(u).searchParams
    if (p.get('error')) return reject(new Error(`許可されませんでした: ${p.get('error')}`))
    if (p.get('state') !== state) return reject(new Error('state が一致しません。もう一度最初からやり直してください'))
    if (!p.get('code')) return reject(new Error('code がありません'))
    server.closeAllConnections?.()
    server.close()
    rl.close()
    resolve(p.get('code'))
  }
  const server = http.createServer((req, res) => {
    if (!req.url.startsWith('/callback')) { res.writeHead(404).end(); return }
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end('受け取りました。ターミナルに戻ってください。')
    try { done(`${REDIRECT}${req.url.slice('/callback'.length)}`) } catch (e) { reject(e) }
  })
  server.on('error', () => console.log(`（${PORT} 番を開けなかったので、URL を貼る方法で続けてください）`))
  server.listen(PORT, '127.0.0.1')
  const rl = readline.createInterface({ input: process.stdin })
  rl.on('line', (line) => { if (line.trim().startsWith('http')) { try { done(line.trim()) } catch (e) { reject(e) } } })
}).catch(fail)

const basic = 'Basic ' + Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`).toString('base64')
const tokenRes = await fetch('https://api.x.com/2/oauth2/token', {
  method: 'POST',
  headers: { Authorization: basic, 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ code, grant_type: 'authorization_code', redirect_uri: REDIRECT, code_verifier: verifier }),
})
const tok = await tokenRes.json().catch(() => ({}))
if (!tokenRes.ok || !tok.refresh_token) {
  console.error(`トークンを取れませんでした ${tokenRes.status}: ${tok.error ?? ''} ${tok.error_description ?? ''}`)
  if (tokenRes.ok && !tok.refresh_token) console.error('refresh_token がありません（offline.access が許可されていない可能性）')
  process.exit(1)
}

// 投稿するアカウントを取り違えていないか確かめる
const me = await fetch('https://api.x.com/2/users/me', { headers: { Authorization: `Bearer ${tok.access_token}` } })
const meBody = await me.json().catch(() => ({}))
const username = meBody.data?.username
if (!username) {
  console.error(`アカウントを確かめられませんでした ${me.status}。Secrets には保存していません`)
  process.exit(1)
}
if (username.toLowerCase() !== EXPECT_USER.toLowerCase()) {
  console.error(`@${username} で許可されました。@${EXPECT_USER} でログインし直してやり直してください。Secrets には保存していません`)
  process.exit(1)
}

const setSecret = (name, value) => {
  const r = spawnSync('gh', ['secret', 'set', name, '--repo', REPO], { input: value, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`${name} を保存できませんでした: ${r.stderr.trim()}`)
}
setSecret('X_CLIENT_ID', clientId)
setSecret('X_CLIENT_SECRET', clientSecret)
setSecret('X_REFRESH_TOKEN', tok.refresh_token)
console.log(`\n@${username} の投稿用トークンを ${REPO} の Secrets（X_CLIENT_ID・X_CLIENT_SECRET・X_REFRESH_TOKEN）に保存しました。`)
