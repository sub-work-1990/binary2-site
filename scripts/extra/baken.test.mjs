// 別枠 /extra/baken/ の計算のテスト（node --test scripts/extra/baken.test.mjs。Node 22.18 以降）
// 点数は JRA の組み合わせの数え方（ボックス・ながし・フォーメーション）の式と突き合わせる
import test from 'node:test'
import assert from 'node:assert/strict'
import { box, nagashi, formation, split, syntheticOdds, parseOddsLines, payoutPer100 } from '../../src/extra-baken.ts'

const C = (n, k) => (k === 0 ? 1 : (n * C(n - 1, k - 1)) / k)
const P = (n, k) => (k === 0 ? 1 : n * P(n - 1, k - 1))
const range = (n) => Array.from({ length: n }, (_, i) => i + 1)

test('ボックスの点数', () => {
  for (const n of [2, 3, 5, 8, 18]) {
    assert.equal(box('umaren', range(n)).length, C(n, 2))
    assert.equal(box('wide', range(n)).length, C(n, 2))
    assert.equal(box('umatan', range(n)).length, P(n, 2))
    if (n >= 3) {
      assert.equal(box('sanrenpuku', range(n)).length, C(n, 3))
      assert.equal(box('sanrentan', range(n)).length, P(n, 3))
    }
  }
  assert.equal(box('sanrentan', range(18)).length, 4896)
  // 枠連のゾロ目：入れると n 点増える
  assert.equal(box('wakuren', range(8)).length, 28)
  assert.equal(box('wakuren', range(8), true).length, 36)
})

test('ながしの点数', () => {
  const partners = [2, 3, 4, 5, 6] // 5頭
  assert.equal(nagashi('umaren', [1], partners).length, 5)
  assert.equal(nagashi('umatan', [1], partners).length, 5)
  assert.equal(nagashi('umatan', [1], partners, { multi: true }).length, 10)
  assert.equal(nagashi('sanrenpuku', [1], partners).length, C(5, 2))
  assert.equal(nagashi('sanrenpuku', [1, 2], [3, 4, 5, 6, 7]).length, 5)
  assert.equal(nagashi('sanrentan', [1], partners, { positions: [1] }).length, P(5, 2))
  assert.equal(nagashi('sanrentan', [1], partners, { positions: [3] }).length, P(5, 2))
  assert.equal(nagashi('sanrentan', [1], partners, { multi: true }).length, 3 * 5 * 4)
  assert.equal(nagashi('sanrentan', [1, 2], [3, 4, 5, 6, 7], { positions: [1, 2] }).length, 5)
  assert.equal(nagashi('sanrentan', [1, 2], [3, 4, 5, 6, 7], { multi: true }).length, 6 * 5)
  // 相手に軸が入っていても数えない
  assert.equal(nagashi('umaren', [1], [1, 2, 3]).length, 2)
  // 3着に軸を置くと、軸は最後に来る
  assert.deepEqual(nagashi('sanrentan', [9], [1, 2], { positions: [3] }), [[1, 2, 9], [2, 1, 9]])
  assert.throws(() => nagashi('umaren', [1, 2], [3]))
  assert.throws(() => nagashi('sanrentan', [1, 2], [3], { positions: [1, 1] }))
})

test('フォーメーションの点数と重なりの除き方', () => {
  // 3連単 1着{1,2} 2着{1,2,3} 3着{1,2,3,4}：手で数えると 1→2→{3,4}、1→3→{2,4}、2→1→{3,4}、2→3→{1,4} の8点
  assert.equal(formation('sanrentan', [[1, 2], [1, 2, 3], [1, 2, 3, 4]]).length, 8)
  // 3連複は同じ組を1点にまとめる：{1,2,3}{1,2,4}{1,3,4}{2,3,4} の4点
  assert.equal(formation('sanrenpuku', [[1, 2], [1, 2, 3], [1, 2, 3, 4]]).length, 4)
  // 馬連 1頭目{1,2} 2頭目{1,2,3}：1-2、1-3、2-3 の3点
  assert.deepEqual(formation('umaren', [[1, 2], [1, 2, 3]]), [[1, 2], [1, 3], [2, 3]])
  assert.equal(formation('sanrentan', [[1], [1], [2]]).length, 0)
})

test('払戻金と合成オッズ', () => {
  assert.equal(payoutPer100(12.3), 1230)
  assert.equal(payoutPer100(1.1), 110)
  assert.ok(Math.abs(syntheticOdds([2, 2]) - 1) < 1e-9)
  assert.ok(Math.abs(syntheticOdds([4, 4, 4]) - 4 / 3) < 1e-9)
})

test('均等払い戻しの配分', () => {
  const r = split([5, 10], 3000)
  assert.deepEqual(r.stakes, [2000, 1000])
  assert.deepEqual(r.payouts, [10000, 10000])
  assert.equal(r.total, 3000)
  // 予算の中で、いちばん少ない払戻が最大になっている（どの1点に100円足しても予算を超える）
  const odds = [3.4, 7.8, 15.2, 40.5]
  const s = split(odds, 10000)
  assert.ok(s.total <= 10000)
  assert.ok(s.stakes.every((x) => x % 100 === 0 && x >= 100))
  for (let i = 0; i < odds.length; i++) {
    const alt = [...s.stakes]
    alt[i] += 100
    assert.ok(alt.reduce((a, b) => a + b, 0) > 10000 || Math.min(...alt.map((x, j) => (x / 100) * payoutPer100(odds[j]))) <= s.minPayout)
  }
  assert.throws(() => split([2, 3, 4], 200))
  assert.throws(() => split([0.5], 1000))
})

test('オッズの行を読む', () => {
  const { items, errors } = parseOddsLines('1-2 12.5\n３→５　４８．２倍\n\n7.0\nあいう')
  assert.deepEqual(items, [{ label: '1-2', odds: 12.5 }, { label: '3→5', odds: 48.2 }, { label: '3点目', odds: 7 }])
  assert.equal(errors.length, 1)
})
