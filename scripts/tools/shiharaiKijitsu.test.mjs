// フリーランス法の支払期日（src/shiharaiKijitsu.ts）の正解例。node --test scripts/tools/*.test.mjs（Node 22.18 以降）
// 数え方の根拠：公正取引委員会・厚生労働省「特定受託事業者に係る取引の適正化等に関する法律の考え方」第2部第2、公正取引委員会の Q&A（Q45〜Q52・Q55〜Q58）
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse, twoMonths, cyclePay, limits, serviceCycleLimit, nth, LAST, cycleWorst } from '../../src/shiharaiKijitsu.ts'

const d = (v) => parse(v)
const s = (x) => x.toISOString().slice(0, 10)
const limit = (r, cycle = false, origin = null) => s(limits(d(r), cycle, origin && d(origin)).limit)

test('60日は受領日を1日目に数える', () => {
  assert.equal(limit('2027-07-01'), '2027-08-29')
  assert.equal(nth(d('2027-07-01'), d('2027-08-29')), 60)
})
test('うるう年の2月をまたぐ60日目', () => assert.equal(limit('2028-01-31'), '2028-03-30'))
test('Q48：7/1受領・月末締め翌月末払い（62日目）は、2か月以内なので上限の内側', () => {
  const { closeDate, pay } = cyclePay(d('2027-07-01'), LAST, 1, LAST)
  assert.deepEqual([s(closeDate), s(pay)], ['2027-07-31', '2027-08-31'])
  assert.equal(limit('2027-07-01', true), '2027-08-31')
})
test('2か月後に同じ日が無いとき（12/29〜31受領）は2月の末日', () => {
  for (const r of ['2026-12-29', '2026-12-30', '2026-12-31']) assert.equal(s(twoMonths(d(r))), '2027-02-28')
  assert.equal(s(twoMonths(d('2027-12-31'))), '2028-02-29')
})
test('再委託：元の支払期日から30日目が60日目より後なら、30日目まで', () => {
  const x = limits(d('2027-07-01'), false, d('2027-09-30'))
  assert.equal(s(x.limit), '2027-10-29')
  assert.equal(x.byOrigin, true)
})
test('再委託：30日目が60日目より前でも、受領日から60日目まで（考え方 第2部第2の1(2)イ）', () => {
  for (const origin of ['2027-07-15', '2027-07-31', '2027-06-30']) {
    const x = limits(d('2027-07-01'), false, d(origin))
    assert.equal(s(x.limit), '2027-08-29', origin)
    assert.equal(x.byOrigin, false)
  }
})
test('再委託：明示したほうが、明示しないときより上限が早くなることは無い', () => {
  for (let i = -60; i <= 120; i++) for (const cycle of [false, true]) {
    const r = d('2027-12-31'), origin = new Date(r.getTime() + i * 86400_000)
    assert.ok(limits(r, cycle, origin).limit >= limits(r, cycle, null).limit)
  }
})
test('再委託＋締切：7/1受領・元の期日7/31・月末締め翌月末払いは内側', () => assert.equal(limit('2027-07-01', true, '2027-07-31'), '2027-08-31'))
test('役務の締切の例外：7月の末日に提供を受けたとみなすと、9/30まで', () => assert.equal(s(serviceCycleLimit(d('2027-07-31'))), '2027-09-30'))

test('早見表：締め日と支払日の組み合わせ', () => {
  const w = (c, m, p) => { const x = cycleWorst(c, m, p); return [x.days, x.over] }
  assert.deepEqual(w(LAST, 1, 20), [51, false])
  assert.deepEqual(w(LAST, 1, LAST), [62, false]) // 7月1日受領・8月31日払い。Q48 の運用の内側
  assert.deepEqual(w(20, 1, 20), [62, false])
  assert.deepEqual(w(20, 1, LAST), [72, true])
  assert.deepEqual(w(LAST, 2, 1), [63, true]) // 翌々月は1日払いでも超える日がある
  assert.deepEqual(w(LAST, 2, LAST), [92, true])
})

test('早見表：翌月の、締め日と同じ日までの支払いなら、どの受領日でも2か月以内', () => {
  for (const c of [...Array(28).keys()].map((i) => i + 1)) {
    assert.equal(cycleWorst(c, 1, c).over, false)
    assert.equal(cycleWorst(c, 1, c + 1 > 28 ? LAST : c + 1).over, true)
  }
  assert.equal(cycleWorst(LAST, 1, LAST).over, false)
})

test('役務の締切の例外でも、月末締め・翌々月末払いは超える月がある（3月31日締め→5月31日払い）', () => {
  const { closeDate, pay } = cyclePay(d('2027-03-31'), LAST, 2, LAST)
  assert.equal(s(pay), '2027-05-31')
  assert.equal(s(serviceCycleLimit(closeDate)), '2027-05-30')
})
