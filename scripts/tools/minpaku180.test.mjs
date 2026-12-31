// 民泊の年180日カウンター（src/minpaku180.ts）の正解例。node --test scripts/tools/*.test.mjs（Node 22.18 以降）
// 数え方の根拠：
//   A 埼玉県「住宅宿泊事業法の概要」（法2条3項・施行規則3条。正午から翌日の正午を1日、4月1日正午から翌年4月1日正午までで180日を超えない）
//     https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html
//   B 世田谷区「定期報告の留意事項」（6月20日17時チェックイン、24日10時チェックアウトは4日）
//     https://www.city.setagaya.lg.jp/documents/3247/teikihokokuryuuijikou.pdf
//   C 埼玉県「定期報告について」（偶数月の15日までに直前2か月分）
//     https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku12.html
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, fiscalYear, reportKey, render } from '../../src/minpaku180.ts'

const box = (r) => `[まだ]${r}`
const count = (text) => parse(text).nights.size
const row = (html, label) => html.match(new RegExp(`<tr><td>${label}[^<]*</td><td>([^<]*)</td>(?:<td>(.*?)</td>)?</tr>`))?.slice(1).map((s) => s?.trim())

test('B：6月20日チェックイン・24日チェックアウト（4泊）は4日', () => assert.equal(count('2026-06-20 4'), 4))
test('A：同じ夜に2組が重なっても1日', () => assert.equal(count('2026-06-05 2\n2026/6/6 2'), 3))
test('A：3月30日から3泊は、前の年度2日・次の年度1日（4月1日の正午で切り替わる）', () => {
  const { years: html } = render('2027-03-30 3', box)
  assert.deepEqual(row(html, '2026年度'), ['2日', '178日'])
  assert.deepEqual(row(html, '2027年度'), ['1日', '179日'])
  assert.equal(fiscalYear('2027-03-31'), 2026)
  assert.equal(fiscalYear('2027-04-01'), 2027)
})
test('A：180日ちょうどは超えていない、181日は超えている', () => {
  assert.deepEqual(row(render('2026-04-01 180', box).years, '2026年度'), ['180日', '0日 <strong>上限に達しました</strong>'])
  assert.deepEqual(row(render('2026-04-01 181', box).years, '2026年度'), ['181日', '0日 <strong>180日を超えています</strong>'])
})
test('うるう年の2月29日の夜も1日に数える', () => assert.deepEqual([...parse('2028-02-28 2').nights], ['2028-02-28', '2028-02-29']))
test('C：報告の期間（1月31日の夜は12・1月分、2月1日の夜は2・3月分）', () => {
  assert.equal(reportKey('2026-12-31'), '2026年12・1月分（2027年2月15日まで）')
  assert.equal(reportKey('2027-01-31'), '2026年12・1月分（2027年2月15日まで）')
  assert.equal(reportKey('2027-02-01'), '2027年2・3月分（2027年4月15日まで）')
  assert.equal(reportKey('2026-10-01'), '2026年10・11月分（2026年12月15日まで）')
})
test('149日・150日・170日の知らせの境目', () => {
  assert.equal(row(render('2026-04-01 149', box).years, '2026年度')[1], '31日')
  assert.equal(row(render('2026-04-01 150', box).years, '2026年度')[1], '30日 150日以上です')
  assert.equal(row(render('2026-04-01 170', box).years, '2026年度')[1], '10日 残りわずか')
})
test('読めない行があれば残りを判定しない（少なく数えて「まだ泊められる」と見せない）', () => {
  const { years: html, counted } = render('2026-04-03 2\n4月10日 3泊\n2026-04-31 1\n2026-05-01 0', box)
  assert.match(html, /\[まだ\]読めない行が3行/)
  assert.deepEqual(row(html, '2026年度'), ['2日以上', '判定しません'])
  assert.equal(counted, true)
})
test('入力した文字は HTML として出さない・空なら数えない', () => {
  assert.doesNotMatch(render('<img src=x onerror=alert(1)>', box).years, /<img/)
  assert.deepEqual(render('  \n', box, 2026), { years: '<p class="muted">宿泊の一覧を入れてください。</p>', reports: '', counted: false, state: '', year: 2026 })
})
test('報告の期間の表は、年度の表と別に返す（あいだに注意と案内を挟むため）', () => {
  const { years, reports } = render('2027-01-31 2', box)
  assert.doesNotMatch(years, /報告/)
  assert.deepEqual(row(reports, '2026年12・1月分（2027年2月15日まで）'.slice(0, 11)), ['1日', undefined])
  assert.match(reports, /2027年2・3月分（2027年4月15日まで）<\/td><td>1日/)
})
test('結果の下の案内：いちばん厳しい年度で選ぶ。終わった年度は超えたときだけ。読めない行があれば選ばない', () => {
  const state = (t) => { const r = render(t, box, 2026); return `${r.state}${r.year}` }
  assert.equal(state('2026-04-01 149'), 'ok2026')
  assert.equal(state('2026-04-01 150'), 'low2026')
  assert.equal(state('2026-04-01 179'), 'low2026')
  assert.equal(state('2026-04-01 180'), 'full2026')
  assert.equal(state('2026-04-01 181'), 'over2026')
  // 次の年度の予約を足しても、今の年度の知らせは消えない
  assert.equal(state('2026-04-01 181\n2027-04-01 3'), 'over2026')
  assert.equal(state('2026-04-01 175\n2027-04-01 3'), 'low2026')
  // 終わった年度
  assert.equal(state('2025-04-01 170\n2026-04-01 10'), 'ok2026')
  assert.equal(state('2025-04-01 170'), 'ok2026')
  assert.equal(state('2025-04-01 181\n2026-04-01 10'), 'over2025')
  assert.equal(render('2026-04-01 170\n4月10日 3泊', box, 2026).state, '')
})
