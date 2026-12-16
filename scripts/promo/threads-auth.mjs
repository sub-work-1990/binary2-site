// Threads の投稿用トークンを長期（60日）にして、GitHub の Secret THREADS_TOKEN に直接保存する（手元の PC で1回だけ実行）。
// 値は画面に出さない。gh（GitHub CLI）に binary2-site の Secrets を書ける権限でログインしておくこと。
//   node scripts/promo/threads-auth.mjs
// 1. Threads のアプリシークレット（ユースケース → Threads API にアクセス → 設定 の右上「Threads の app secret」）を聞く。
//    管理画面のトークン（長期）だけなら交換しないので、空のまま Enter でもよい
// 2. Meta の画面（ユースケース → Threads API にアクセス → 設定 → ユーザートークン生成ツール）で発行したトークンを聞く。
//    この画面のトークンは最初から長期（60日）。短期のトークンなら長期に交換する
// 3. 短期なら長期に交換し、@meru_soft_jp のトークンか確かめてから保存する
import readline from 'node:readline'
import { spawnSync } from 'node:child_process'

const REPO = process.env.PROMO_REPO ?? 'sub-work-1990/binary2-site'
const EXPECT_USER = process.env.THREADS_EXPECT_USER ?? 'meru_soft_jp'

const ask = (q) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl._writeToOutput = (s) => { if (s.startsWith(q)) process.stdout.write(q) }
    rl.question(q, (a) => { rl.close(); process.stdout.write('\n'); resolve(a.trim()) })
  })
const fail = (m) => { console.error(m); process.exit(1) }

const login = spawnSync('gh', ['api', 'user', '-q', '.login'], { encoding: 'utf8' })
if (login.status !== 0) fail('gh（GitHub CLI）にログインしていません。先に `gh auth login` を実行してください')
const canWrite = spawnSync('gh', ['api', `repos/${REPO}/actions/secrets/public-key`, '--silent'], { encoding: 'utf8' })
if (canWrite.status !== 0) fail(`gh のアカウント ${login.stdout.trim()} では ${REPO} の Secrets を書けません。\`gh auth switch\` で管理者のアカウントに切り替えてください`)
console.log(`GitHub: ${login.stdout.trim()} で ${REPO} の Secrets に保存します`)

const secret = await ask('Threads の app secret（管理画面のトークンなら空のまま Enter でよい。入力は表示されません）: ')
const given = await ask('アクセストークン（入力は表示されません）: ')
if (!given) fail('アクセストークンが要ります')

const me = async (token) => {
  const u = new URL('https://graph.threads.net/v1.0/me')
  u.searchParams.set('fields', 'id,username')
  u.searchParams.set('access_token', token)
  const r = await fetch(u)
  const b = await r.json().catch(() => ({}))
  if (!r.ok) console.error(`Threads の /me が ${r.status} を返しました: ${b.error?.message ?? ''}`)
  return r.ok ? b.username : null
}

// 短期 → 長期に交換。管理画面の「ユーザートークン生成ツール」のトークンは最初から長期で、交換すると
// 「Session key invalid」で失敗する（それが普通）。それ以外の失敗（シークレットの誤りなど）は止める
let token = given
let days = null
if (secret) {
  const ex = new URL('https://graph.threads.net/access_token')
  ex.searchParams.set('grant_type', 'th_exchange_token')
  ex.searchParams.set('client_secret', secret)
  ex.searchParams.set('access_token', given)
  const exRes = await fetch(ex)
  const exBody = await exRes.json().catch(() => ({}))
  const msg = exBody.error?.message ?? ''
  if (exRes.ok && exBody.access_token) {
    token = exBody.access_token
    days = Math.round((exBody.expires_in ?? 0) / 86400)
    console.log(`長期トークンに交換しました（有効期限まで約${days}日）`)
  } else if (/session key invalid/i.test(msg)) {
    console.log('すでに長期のトークンなので、交換せずにそのまま使います（管理画面のトークン生成ツールのトークンならこれが普通）')
  } else {
    fail(`長期トークンに交換できませんでした（${exRes.status} ${msg}）。app secret とトークンを確かめてやり直してください。Secrets には保存していません`)
  }
} else {
  console.log('app secret が空なので交換はしません（管理画面のトークン生成ツールの長期トークンとして扱います）')
}

const username = await me(token)
if (!username) fail('トークンで Threads につながりませんでした。発行し直してください。Secrets には保存していません')
if (username.toLowerCase() !== EXPECT_USER.toLowerCase()) fail(`@${username} のトークンです。@${EXPECT_USER} で発行し直してください。Secrets には保存していません`)

const r = spawnSync('gh', ['secret', 'set', 'THREADS_TOKEN', '--repo', REPO], { input: token, encoding: 'utf8' })
if (r.status !== 0) fail(`THREADS_TOKEN を保存できませんでした: ${r.stderr.trim()}`)
console.log(`\n@${username} の Threads トークンを ${REPO} の Secret THREADS_TOKEN に保存しました。`)
