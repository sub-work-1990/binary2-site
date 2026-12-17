// 新着の自動投稿（news-lib.mjs）のテスト。node --test scripts/promo/news.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { xLength } from './lib.mjs'
import { checkPost, checkSummary, composeNews, deadlineLabel, orgName, isoToJstDate, makeDeadline, mdw, parseEgovRss, parseJgrantsList, selectItems, shortTitle, withJgrantsDetail, yen } from './news-lib.mjs'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures/news')
const egov = parseEgovRss(fs.readFileSync(path.join(dir, 'egov.xml'), 'utf8'))
const jgrants = parseJgrantsList(JSON.parse(fs.readFileSync(path.join(dir, 'jgrants.json'), 'utf8')))
const config = {
  portfolio: 'https://meru-soft.com/',
  bannedPhrases: ['最安', '今だけ', '100%'],
  services: { pubcome: { url: 'https://meru-soft.com/lab/pubcome-watch/' }, 'lab-hojokin': { url: 'https://meru-soft.com/lab/hojokin-alert/' } },
}
const news = { perDay: { pubcome: 2, hojokin: 1 }, minDaysLeft: 5, lookbackDays: 3 }
const TODAY = '2026-12-18'

test('e-Gov の RSS から案件番号・締切・所管を読む', () => {
  assert.equal(egov.length, 3)
  assert.deepEqual(
    { id: egov[0].id, key: egov[0].key, org: egov[0].org, noticeDate: egov[0].noticeDate, deadline: egov[0].deadline },
    { id: '900000101', key: 'pubcome:900000101', org: '観光庁観光産業課（03-0000-0000）', noticeDate: '2026-12-17', deadline: '2027-01-16' },
  )
  assert.equal(egov[1].deadline, '2027-01-14') // 本物と同じ「00:00」締切
  assert.equal(egov[1].deadlineTime, '0:00')
  assert.match(egov[0].url, /^https:\/\/public-comment\.e-gov\.go\.jp\/.*id=900000101/)
})

test('jGrants の一覧を読み、受付終了日時は日本時間の日付にする', () => {
  assert.equal(jgrants.length, 2)
  assert.equal(jgrants[0].url, 'https://www.jgrants-portal.go.jp/subsidy/a0WSAMPLE000001')
  assert.equal(jgrants[0].maxLimit, 5000000)
  assert.equal(jgrants[1].maxLimit, null) // 0 は「上限なし・不明」として出さない
  assert.equal(isoToJstDate('2027-02-26T08:00:00.000Z'), '2027-02-26')
  assert.equal(isoToJstDate('2027-02-26T16:00:00.000Z'), '2027-02-27') // 日本時間では翌日
  assert.equal(isoToJstDate('なし'), null)
  assert.deepEqual(parseJgrantsList({}), [])
})

test('詳細 API の URL は公式のものだけ使う', () => {
  const it = jgrants[0]
  assert.equal(withJgrantsDetail(it, { result: [{ front_subsidy_detail_page_url: 'https://www.jgrants-portal.go.jp/subsidy/X', detail: '<p>対象は<b>小規模事業者</b></p>' }] }).detail, '対象は 小規模事業者')
  assert.equal(withJgrantsDetail(it, { result: [{ front_subsidy_detail_page_url: 'javascript:alert(1)' }] }).url, it.url)
  assert.equal(withJgrantsDetail(it, {}), it)
})

test('選び方：出したもの・古い意見募集・締切の近いものは除き、情報源ごとの上限まで', () => {
  const picked = selectItems([...egov, ...jgrants], {}, TODAY, news)
  assert.deepEqual(picked.map((i) => i.key), ['pubcome:900000101', 'pubcome:900000102', 'hojokin:a0WSAMPLE000001'])
  const again = selectItems([...egov, ...jgrants], { 'pubcome:900000101': {} }, TODAY, news)
  assert.deepEqual(again.map((i) => i.key), ['pubcome:900000102', 'hojokin:a0WSAMPLE000001'])
  assert.equal(selectItems(egov, {}, TODAY, { ...news, perDay: { pubcome: 1 } }).length, 1)
  // 公式でない URL は出さない
  const fake = { ...egov[0], key: 'pubcome:1', url: 'https://public-comment.e-gov.go.jp.example.com/x' }
  assert.equal(selectItems([fake], {}, TODAY, news).length, 0)
  // 公示日が未来（ずれたデータ）は出さない
  assert.equal(selectItems([{ ...egov[0], noticeDate: '2026-12-25' }], {}, TODAY, news).length, 0)
})

test('AI の1文の検査：元のデータに無い数字・URL・煽り・2文以上・長すぎを落とす', () => {
  const it = egov[0]
  assert.deepEqual(checkSummary(config, it, '民泊を営む住宅宿泊事業者が見ておきたい改正案です。'), [])
  assert.deepEqual(checkSummary(config, it, ''), [])
  assert.ok(checkSummary(config, it, '年180日の上限が変わる案です。').some((e) => e.includes('180')))
  assert.ok(checkSummary(config, it, '民泊の方は https://example.com を見てください。').some((e) => e.includes('URL')))
  assert.ok(checkSummary(config, it, '民泊の方は必ず確認してください。').some((e) => e.includes('必ず')))
  assert.ok(checkSummary(config, it, '民泊の方向けです。旅館の方にも。').some((e) => e.includes('1文')))
  assert.ok(checkSummary(config, it, 'あ'.repeat(61)).some((e) => e.includes('長すぎる')))
  // 題名にある数字（令和9年度）は書いてよい。全角の数字も同じに数える
  assert.deepEqual(checkSummary(config, jgrants[0], '令和９年度に省エネ設備を入れたい小規模事業者向けです。'), [])
})

test('本文：X は URL なしで280以内、Threads は出典と準備中ページ（UTM 付き）を付ける', () => {
  const it = egov[0]
  const post = composeNews(config, it, '民泊を営む住宅宿泊事業者が見ておきたい改正案です。')
  assert.ok(post.usedSummary)
  assert.ok(xLength(post.x) <= 280)
  assert.ok(!/https?:\/\//.test(post.x))
  assert.match(post.x, /^【意見募集の新着】（サンプル）住宅宿泊事業法/)
  assert.match(post.x, /締切 1\/16（土）・観光庁観光産業課・案件番号 900000101/)
  assert.ok(!/03-0000/.test(post.x))
  assert.match(post.x, /出典：e-Gov パブリック・コメント（メルーソフトが編集）$/)
  assert.ok(post.threads.includes(it.url))
  assert.match(post.threads, /https:\/\/meru-soft\.com\/lab\/pubcome-watch\/\?utm_source=threads&utm_medium=social&utm_campaign=pubcome&utm_content=news/)
  assert.deepEqual(checkPost(it, post), [])

  const h = composeNews(config, jgrants[0])
  assert.match(h.x, /上限 500万円・締切 2\/26（金）17:00・全国/)
  assert.match(h.threads, /\/lab\/hojokin-alert\/\?utm_source=threads&utm_medium=social&utm_campaign=lab-hojokin&utm_content=news/)
  assert.deepEqual(checkPost(jgrants[0], h), [])
})

test('長い題名は縮めて収め、それでも入らなければ AI の1文を外す', () => {
  const long = { ...egov[0], title: '長い題名'.repeat(60) }
  const post = composeNews(config, long, '民泊を営む住宅宿泊事業者が見ておきたい改正案です。')
  assert.ok(xLength(post.x) <= 280)
  assert.match(post.x, /…/)
  assert.ok(post.usedSummary)
  const huge = { ...egov[0], org: '所'.repeat(200) }
  const p2 = composeNews(config, huge, 'あ'.repeat(60))
  assert.ok(xLength(p2.x) <= 280)
  assert.deepEqual(checkPost(huge, p2), [])
})

test('金額と日付の書き方', () => {
  assert.equal(yen(5000000), '500万円')
  assert.equal(yen(12500000), '1,250万円')
  assert.equal(yen(300000000), '3億円')
  assert.equal(yen(123456), '123,456円')
  assert.equal(mdw('2027-01-03'), '1/3（日）')
})

const egovItem = (deadlineText, notice = '案の公示日：2026/12/17&lt;br/&gt;') =>
  parseEgovRss(`<item rdf:about="https://public-comment.e-gov.go.jp/servlet/Public?CLASSNAME=PCMMSTDETAIL&amp;id=900000999&amp;Mode=0"><title>（サンプル）案</title>
<description>${notice}受付締切日時：${deadlineText}&lt;br/&gt;問合せ先：庁</description><dc:date>2026-12-16T15:00:00Z</dc:date></item>`)[0]

test('締切 0:00 は前の日が最後の日。表示は公式の日時のまま、23:59 は時刻を省く', () => {
  const zero = egovItem('2027/01/14 0:00')
  assert.equal(zero.deadline, '2027-01-13')
  assert.equal(deadlineLabel(zero), '締切 1/14（木）0:00（1/13まで）')
  assert.equal(deadlineLabel(egovItem('2027/01/22 12:00')), '締切 1/22（金）12:00')
  assert.equal(deadlineLabel(egovItem('2027/01/16 23:59')), '締切 1/16（土）')
  assert.deepEqual(makeDeadline(null), { deadline: null, deadlineDate: null, deadlineTime: null })
  // jGrants の T15:00Z は日本時間の翌日 0:00
  const [j] = parseJgrantsList({ result: [{ id: 'a', title: 't', acceptance_end_datetime: '2026-03-21T15:00Z' }] })
  assert.equal(j.deadlineDate, '2026-03-22')
  assert.equal(j.deadline, '2026-03-21')
  assert.equal(deadlineLabel(j), '締切 3/22（日）0:00（3/21まで）')
})

test('公示日の行が無いときは dc:date を日本時間の日付にする（本物の「T15:00:Z」の形も読む）', () => {
  assert.equal(egovItem('2027/01/16 23:59', '').noticeDate, '2026-12-17')
  assert.equal(isoToJstDate('2026-12-16T15:00:Z'), '2026-12-17')
})

test('問合せ先の電話番号は外す', () => {
  assert.equal(orgName('総務省自治行政局住民制度課（03-5253-5517）'), '総務省自治行政局住民制度課')
  assert.equal(orgName('デジタル庁デジタル社会共通機能グループ（TEL）03-4477-6775'), 'デジタル庁デジタル社会共通機能グループ')
  assert.equal(orgName('消費者庁食品表示課 電話：03-0000-0000'), '消費者庁食品表示課')
  assert.equal(orgName('観光庁観光産業課'), '観光庁観光産業課')
  const x = composeNews(config, egov[1]).x
  assert.match(x, /締切 1\/15（金）0:00（1\/14まで）・消費者庁食品表示課・案件番号 900000102/)
  assert.ok(!/03-/.test(x))
})

test('選び方の境目：締切は today+minDaysLeft まで含める・公示日は today−lookbackDays まで含める', () => {
  const base = egovItem('2027/01/16 23:59')
  const at = (deadline, noticeDate) => ({ ...base, deadline, noticeDate })
  assert.equal(selectItems([at('2026-12-23', '2026-12-17')], {}, TODAY, news).length, 1)
  assert.equal(selectItems([at('2026-12-22', '2026-12-17')], {}, TODAY, news).length, 0)
  assert.equal(selectItems([at('2027-01-16', '2026-12-15')], {}, TODAY, news).length, 1)
  assert.equal(selectItems([at('2027-01-16', '2026-12-14')], {}, TODAY, news).length, 0)
  // 0:00 締切は前の日で比べる（12/24 0:00 は 12/23 まで → 含める、12/23 0:00 → 除く）
  assert.equal(selectItems([{ ...egovItem('2026/12/24 0:00') }], {}, TODAY, news).length, 1)
  assert.equal(selectItems([{ ...egovItem('2026/12/23 0:00') }], {}, TODAY, news).length, 0)
})

test('題名の末尾の「に関する意見募集について」は X では省き、Threads は元の題名と AI の1文を残す', () => {
  assert.equal(shortTitle(egov[0]), '（サンプル）住宅宿泊事業法施行規則の一部を改正する省令案')
  assert.equal(shortTitle(egov[1]), '（サンプル）食品表示基準の一部を改正する内閣府令案')
  assert.equal(shortTitle({ source: 'pubcome', title: '意見募集について' }), '意見募集について')
  const sum = '民泊を営む住宅宿泊事業者向けの案です。'
  const long = { ...egov[0], title: '食品衛生法施行規則の一部を改正する省令案及び関係告示の整理に関する省令案に関する意見募集について', org: '厚生労働省労働基準局安全衛生部化学物質対策課' }
  const p = composeNews(config, long, sum)
  assert.ok(p.usedSummary, p.x)
  assert.ok(p.threads.includes(long.title))
  assert.ok(p.threadsSummary)
})

test('AI の1文：漢数字・ドメイン・元のデータに無い言い切りも落とす', () => {
  const it = egov[0]
  assert.ok(checkSummary(config, it, '年百八十日の上限が変わる案です。').some((e) => e.includes('百八十')))
  assert.ok(checkSummary(config, it, '民泊の方は meru-soft.com へ。').some((e) => e.includes('ドメイン')))
  assert.ok(checkSummary(config, it, '民泊の届出が義務になる案です。').some((e) => e.includes('義務')))
})

test('詳細 API の URL が公式のホストでなければ一覧の URL のまま', () => {
  const it = jgrants[0]
  assert.equal(withJgrantsDetail(it, { result: [{ front_subsidy_detail_page_url: 'https://evil.example.com/x' }] }).url, it.url)
})
