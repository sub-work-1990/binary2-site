// 新着情報の自動投稿（実験枠 ops#53）の共通処理。取り込み・選び方・文の組み立て・検査（外に出ない関数だけ。news.test.mjs で確かめる）
// 取るもの：e-Gov パブリック・コメントの意見募集（RSS）と、jGrants の募集中の補助金（公開 API）。どちらも公式の情報源
// 事実（題名・締切・所管・上限額・地域・出典）は元のデータからそのまま組み立て、AI が書くのは「誰に関係するか」の1文だけ。
// その1文も検査（長さ・URL・使わない表現・元のデータに無い数字）に通らなければ外して出す
import { buildLink, xLength } from './lib.mjs'

export const SOURCES = {
  pubcome: {
    head: '意見募集の新着',
    credit: '出典：e-Gov パブリック・コメント（メルーソフトが編集）', // PDL1.0：出典と、編集したこと・編集した者を書く
    hosts: ['public-comment.e-gov.go.jp'],
    service: 'pubcome', // config.json の services のキー（リンク先と utm_campaign）
    path: '/lab/pubcome-watch/',
    lead: '業界に関係する意見募集だけを毎朝メールで届けるサービスを準備中です（事前登録受付中）',
  },
  hojokin: {
    head: '補助金の新着',
    credit: '出典：jGrants（デジタル庁）（メルーソフトが編集）', // 利用条件は未確認（config の sources.hojokin は false のまま）
    hosts: ['www.jgrants-portal.go.jp', 'jgrants-portal.go.jp'],
    service: 'lab-hojokin',
    path: '/lab/hojokin-alert/',
    lead: '自社に合う補助金だけを毎朝メールで届けるサービスを準備中です（事前登録受付中）',
  },
}

export const EGOV_RSS = 'https://public-comment.e-gov.go.jp/rss/pcm_list.xml'
export const JGRANTS_API = 'https://api.jgrants-portal.go.jp/exp/v1/public/subsidies'

// ---- e-Gov パブリック・コメントの RSS（RSS 1.0 / RDF）。tools の apps/pubcome-watch/shared/egov.ts と同じ読み方 ----
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(e[1]?.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENTITIES[e] ?? m),
    )
    .trim()
const tag = (block, name) => {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`))
  return m ? decode(m[1]) : ''
}
const pad = (x) => String(x).padStart(2, '0')
const ymd = (s) => {
  const m = s?.match(/(\d{4})[/-](\d{1,2})[/-](\d{1,2})/)
  return m ? `${m[1]}-${pad(m[2])}-${pad(m[3])}` : null
}

/**
 * 締切。公式の日付と時刻（deadlineDate・deadlineTime）はそのまま表示に使い、選ぶときは「受け付ける最後の日」（deadline）で比べる。
 * 「1/14 0:00」は 1/13 が終わる時刻なので、最後の日は 1/13（e-Gov には 0:00 締切の案件が普通にある）
 */
export function makeDeadline(date, time = null) {
  if (!date) return { deadline: null, deadlineDate: null, deadlineTime: null }
  const t = time?.match(/^(\d{1,2}):(\d{2})/)
  const hhmm = t ? `${Number(t[1])}:${t[2]}` : null
  return { deadline: hhmm === '0:00' ? addDays(date, -1) : date, deadlineDate: date, deadlineTime: hhmm }
}

export function parseEgovRss(xml) {
  const items = []
  for (const [, attrs, body] of xml.matchAll(/<item(\s[^>]*)?>([\s\S]*?)<\/item>/g)) {
    const about = decode(attrs?.match(/rdf:about="([^"]*)"/)?.[1] ?? '')
    const url = tag(body, 'link') || about
    const id = url.match(/[?&]id=(\d+)/)?.[1] ?? url.match(/\/(\d{6,})/)?.[1]
    const title = tag(body, 'title')
    if (!id || !title) continue
    const d = {}
    for (const line of tag(body, 'description').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').split('\n')) {
      const m = line.match(/^\s*([^：:]+)[：:]\s*(.*)$/)
      if (m) d[m[1].trim()] = m[2].trim()
    }
    const pick = (...keys) => keys.map((k) => Object.entries(d).find(([key]) => key.includes(k))?.[1]).find(Boolean)
    items.push({
      source: 'pubcome',
      id,
      key: `pubcome:${id}`,
      title,
      url,
      org: pick('問合せ先', '所管', '担当') ?? '',
      category: pick('カテゴリー', 'カテゴリ') ?? '',
      // 公示日の行が無いときは dc:date（UTC）を日本時間の日付にして使う
      noticeDate: ymd(pick('公示日', '公示')) ?? isoToJst(tag(body, 'dc:date')).date,
      ...makeDeadline(ymd(pick('締切')), pick('締切')?.match(/\d{1,2}:\d{2}/)?.[0]),
    })
  }
  return items
}

// ---- jGrants の公開 API（一覧は { result: [...] }。受付終了日時などは ISO 8601） ----
/** ISO 8601 の日時を日本時間の日付（YYYY-MM-DD）と時刻（H:MM）に */
export function isoToJst(iso) {
  // e-Gov の dc:date は「2026-12-16T15:00:Z」（秒が空）の形なので、秒を補ってから読む
  const t = Date.parse(String(iso ?? '').replace(/T(\d{2}):(\d{2}):Z$/, 'T$1:$2:00Z'))
  if (Number.isNaN(t)) return { date: null, time: null }
  const j = new Date(t + 9 * 3600 * 1000).toISOString()
  return { date: j.slice(0, 10), time: `${Number(j.slice(11, 13))}:${j.slice(14, 16)}` }
}
export const isoToJstDate = (iso) => isoToJst(iso).date

export function parseJgrantsList(json) {
  const rows = Array.isArray(json?.result) ? json.result : []
  return rows
    .filter((r) => r && r.id && (r.title || r.name))
    .map((r) => ({
      source: 'hojokin',
      id: String(r.id),
      key: `hojokin:${r.id}`,
      title: String(r.title || r.name).trim(),
      url: `https://www.jgrants-portal.go.jp/subsidy/${encodeURIComponent(r.id)}`,
      org: String(r.institution_name ?? '').trim(),
      area: String(r.target_area_search ?? '').trim(),
      maxLimit: Number(r.subsidy_max_limit) > 0 ? Number(r.subsidy_max_limit) : null,
      startDate: isoToJstDate(r.acceptance_start_datetime),
      // 受付終了は UTC。「T15:00Z」は日本時間の翌日 0:00 なので、makeDeadline が最後の日を前の日にする
      ...makeDeadline(isoToJst(r.acceptance_end_datetime).date, isoToJst(r.acceptance_end_datetime).time),
    }))
}

/** 詳細 API（v1）の結果で、ポータルの URL とキャッチコピー（AI に渡す材料）を足す */
export function withJgrantsDetail(item, json) {
  const d = Array.isArray(json?.result) ? json.result[0] : null
  if (!d) return item
  const front = typeof d.front_subsidy_detail_page_url === 'string' ? d.front_subsidy_detail_page_url : ''
  const url = front && allowedUrl({ ...item, url: front }) ? front : item.url // 公式のホストでなければ一覧の URL のまま
  const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  return {
    ...item,
    url,
    catchPhrase: strip(d.subsidy_catch_phrase).slice(0, 200),
    usePurpose: strip(d.use_purpose).slice(0, 100),
    industry: strip(d.industry).slice(0, 100),
    detail: strip(d.detail).slice(0, 1500),
  }
}

// ---- 選び方 ----
export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function allowedUrl(item) {
  try {
    const u = new URL(item.url)
    return u.protocol === 'https:' && SOURCES[item.source].hosts.includes(u.hostname)
  } catch {
    return false
  }
}

/**
 * 今日出すものを選ぶ。出したもの（posted のキー）・出典の URL が公式でないもの・締切が近すぎるもの（minDaysLeft 日未満）・締切の無いものは除く。
 * 意見募集は公示から lookbackDays 日以内だけ（初めて動かした日に古い案件をまとめて出さない）。新しい順に、情報源ごとに perDay 件まで。
 * 補助金は一覧が新しく登録された順（sort=created_date）なので、その順のまま
 */
export function selectItems(items, posted, today, news) {
  const minDeadline = addDays(today, news.minDaysLeft)
  const fresh = addDays(today, -news.lookbackDays)
  const seen = new Set()
  const out = []
  for (const source of Object.keys(SOURCES)) {
    let list = items.filter(
      (it) =>
        it.source === source &&
        !posted[it.key] &&
        allowedUrl(it) &&
        it.deadline &&
        it.deadline >= minDeadline &&
        (source !== 'pubcome' || (it.noticeDate && it.noticeDate >= fresh && it.noticeDate <= today)),
    )
    if (source === 'pubcome') list = list.sort((a, b) => b.noticeDate.localeCompare(a.noticeDate) || a.deadline.localeCompare(b.deadline))
    let n = 0
    for (const it of list) {
      if (n >= (news.perDay[source] ?? 0)) break
      if (seen.has(it.key)) continue
      seen.add(it.key)
      out.push(it)
      n++
    }
  }
  return out
}

// ---- AI の1文の検査 ----
export const SUMMARY_MAX = 40 // X（全角140字ほど）に題名・締切・出典と並べて入る長さ
const EXTRA_BANNED = ['必ず', '確実', '間違いなく', '誰でも', 'もらえる', '得する', 'お得']
// 言い切り（元のデータに同じ語があるときだけ使ってよい）。条文より強いことを AI に書かせない
const STRONG = ['義務', '禁止', '違法', '罰則', '罰金', '廃止', '必須']

/** AI に渡す元のデータ（この中に無い数字は書かせない） */
export function sourceText(item) {
  return [item.title, item.org, item.category, item.area, item.catchPhrase, item.usePurpose, item.industry, item.detail].filter(Boolean).join('\n')
}

const digits = (s) => (s.normalize('NFKC').match(/\d+(?:[.,]\d+)*/g) ?? []).map((x) => x.replace(/,/g, ''))
const kanjiNumbers = (s) => s.match(/[〇一二三四五六七八九十百千万億]{2,}/g) ?? []

/** AI の1文の問題を返す（空配列なら使える）。空文字は「書かない」なので問題なし */
export function checkSummary(config, item, summary) {
  const s = (summary ?? '').trim()
  if (!s) return []
  const errors = []
  const len = [...s].length
  if (len > SUMMARY_MAX) errors.push(`長すぎる（${len}字。${SUMMARY_MAX}字まで）`)
  if (len < 8) errors.push('短すぎる')
  // ドメインだけの書き方も X はリンクにする（URL 付きは1本0.2ドル）
  if (/https?:\/\/|www\.|[a-z0-9-]+\.(?:com|net|org|jp|io|info)\b/i.test(s.normalize('NFKC'))) errors.push('URL・ドメインを書かない')
  if (/[\r\n]/.test(s)) errors.push('改行しない（1文だけ）')
  if ((s.match(/[。！？]/g) ?? []).length > 1) errors.push('1文だけにする')
  for (const w of [...config.bannedPhrases, ...EXTRA_BANNED]) if (s.includes(w)) errors.push(`使わない表現「${w}」`)
  const srcText = sourceText(item)
  const src = new Set(digits(srcText))
  for (const d of digits(s)) if (!src.has(d)) errors.push(`元のデータに無い数字「${d}」`)
  for (const k of kanjiNumbers(s)) if (!srcText.includes(k)) errors.push(`元のデータに無い数字「${k}」`)
  for (const w of STRONG) if (s.includes(w) && !srcText.includes(w)) errors.push(`元のデータに無い言い切り「${w}」`)
  return errors
}

// ---- 文の組み立て ----
const WEEK = ['日', '月', '火', '水', '木', '金', '土']
/** 2027-01-03 → 1/3（日） */
export function mdw(date) {
  const d = new Date(`${date}T00:00:00Z`)
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WEEK[d.getUTCDay()]}）`
}

/** 円の金額を短く（12,500,000 → 1,250万円、300,000,000 → 3億円） */
export function yen(n) {
  if (n >= 1e8 && n % 1e8 === 0) return `${n / 1e8}億円`
  if (n >= 1e4 && n % 1e4 === 0) return `${(n / 1e4).toLocaleString('ja-JP')}万円`
  return `${n.toLocaleString('ja-JP')}円`
}

const cut = (s, n) => ([...s].length <= n ? s : [...s].slice(0, n - 1).join('') + '…')

/** 締切の表示。公式の日付と時刻のまま（23:59 は時刻を省く。0:00・12:00・17:00 などは時刻も出す）。0:00 は「前の日まで」を添える */
export function deadlineLabel(item) {
  const t = item.deadlineTime && item.deadlineTime !== '23:59' ? item.deadlineTime : ''
  const label = `締切 ${mdw(item.deadlineDate ?? item.deadline)}${t}`
  if (t !== '0:00' || !item.deadline) return label
  const [, m, d] = item.deadline.split('-')
  return `${label}（${Number(m)}/${Number(d)}まで）`
}

/** 問合せ先から電話番号を外して、部局名だけにする（e-Gov の「問合せ先」には電話番号が入っている） */
export function orgName(org) {
  return String(org ?? '')
    .replace(/[（(][^（）()]*(?:\d{2,5}-\d|TEL|ＴＥＬ|電話|内線)[^（）()]*[）)]/gi, '')
    .replace(/[（(]?(?:TEL|ＴＥＬ|電話)[）)]?[:：]?\s*[\d０-９-－ー]+.*$/i, '')
    .replace(/\s*\d{2,5}-\d{1,4}-\d{3,4}.*$/, '')
    .trim()
}

function facts(item) {
  if (item.source === 'pubcome') {
    const org = orgName(item.org)
    return [deadlineLabel(item), org && cut(org, 24), `案件番号 ${item.id}`].filter(Boolean).join('・')
  }
  return [item.maxLimit && `上限 ${yen(item.maxLimit)}`, deadlineLabel(item), item.area && cut(item.area, 16)].filter(Boolean).join('・')
}

/** 見出しと重なる題名の末尾（「〜に関する意見募集について」）を省く。中身の語は残す */
export function shortTitle(item) {
  if (item.source !== 'pubcome') return item.title
  const t = item.title.replace(/[（(]?(?:に関する|に対する|についての)?(?:意見募集|意見公募|パブリック・?コメント)(?:手続)?(?:の実施)?(?:について|の実施について)?[）)]?\s*$/, '').trim()
  return [...t].length >= 8 ? t : item.title
}

export const X_MAX = 280
export const THREADS_MAX = 500
const TITLE_MIN = 24

/**
 * X と Threads の本文。X は URL を付けない（URL 付きは1本0.2ドル）。Threads は公式のページと、準備中ページ（UTM 付き）の2つのリンクを付ける。
 * 文字数に収まらなければ題名を縮め、それでも入らなければ AI の1文を外す
 */
export function composeNews(config, item, summary = '') {
  const src = SOURCES[item.source]
  const title = shortTitle(item)
  const build = (t, sum) => [`【${src.head}】${t}`, sum, facts(item), src.credit].filter(Boolean).join('\n')
  const fit = (sum) => {
    const full = [...title].length
    for (let n = full; n >= Math.min(TITLE_MIN, full); n--) {
      const x = build(cut(title, n), sum)
      if (xLength(x) <= X_MAX) return x
    }
    return null
  }
  const sum = (summary ?? '').trim()
  const x = (sum && fit(sum)) || fit('')
  if (!x) return null
  const lab = new URL(buildLink(config, { service: src.service, path: src.path }, 'threads'))
  lab.searchParams.set('utm_content', 'news')
  // Threads は500字あるので、題名を縮めず AI の1文も外さない（入らないときだけ X と同じ本文）
  const tail = `\n${item.url}\n\n${src.lead}\n${lab.toString()}`
  const full = build(item.title, sum) + tail
  const threads = [...full].length <= THREADS_MAX ? full : x + tail
  return { x, threads, xPlain: x, usedSummary: Boolean(sum) && x.includes(sum), threadsSummary: Boolean(sum) && threads.includes(sum) }
}

/** 組み立てた本文の検査（最後の砦。ここで落ちたものは出さない） */
export function checkPost(item, post) {
  const errors = []
  if (!post) return ['本文が文字数に収まらない']
  if (xLength(post.x) > X_MAX) errors.push(`X の文字数オーバー（${xLength(post.x)}/${X_MAX}）`)
  if (/https?:\/\//.test(post.x)) errors.push('X の本文に URL がある（URL 付きは1本0.2ドル）')
  if ([...post.threads].length > THREADS_MAX) errors.push(`Threads の文字数オーバー（${[...post.threads].length}/${THREADS_MAX}）`)
  if (!allowedUrl(item)) errors.push(`出典の URL が公式のものでない（${item.url}）`)
  if (!post.threads.includes(item.url)) errors.push('Threads に出典の URL が無い')
  if (!post.x.includes(SOURCES[item.source].credit)) errors.push('出典の表示が無い')
  return errors
}
