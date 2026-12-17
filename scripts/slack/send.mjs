// Slack（Incoming Webhook）に1件知らせる。Node の標準機能だけで動く。
// SLACK_WEBHOOK_URL が無ければ表示だけして何もしない。送れなくてもジョブは止めない（知らせるのは本業ではないため）
//   ワークフローから：SLACK_TITLE・SLACK_LINES（改行区切り）・SLACK_LINK・SLACK_LINK_TEXT を env で渡して node scripts/slack/send.mjs
//   スクリプトから：import { sendSlack } from '../slack/send.mjs'
// PR の題など外から来る文字は env で受け取る（run: の中に ${{ }} で埋め込まない。シェルに解釈させないため）
import { pathToFileURL } from 'node:url'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function slackText(title, lines = [], link = '', linkText = '開く') {
  const body = [`*${esc(title)}*`, ...lines.filter(Boolean).map((l) => `• ${esc(l)}`)]
  if (link) body.push(`<${link}|${esc(linkText)}>`)
  return body.join('\n')
}

export async function sendSlack(title, lines = [], link = '', linkText = '開く') {
  const text = slackText(title, lines, link, linkText)
  const url = process.env.SLACK_WEBHOOK_URL
  if (!url) { console.log(`[slack] SLACK_WEBHOOK_URL が未登録なので送りません\n${text}`); return false }
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }), signal: AbortSignal.timeout(10000) }) // Slack が応答しなくても 10 秒で諦める
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    console.log('[slack] 送りました')
    return true
  } catch (e) {
    console.log(`::warning::Slack への送信に失敗（${e instanceof Error ? e.message : e}）`)
    return false
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const e = process.env
  await sendSlack(e.SLACK_TITLE || '(題なし)', (e.SLACK_LINES || '').split('\n').slice(0, e.SLACK_FIRST_LINE_ONLY === 'true' ? 1 : undefined), e.SLACK_LINK || '', e.SLACK_LINK_TEXT || '開く')
}
