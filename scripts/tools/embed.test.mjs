// ほかのサイトに貼る無料ツールの計測（src/embed.ts）
import test from 'node:test'
import assert from 'node:assert/strict'
import { placedHost, withUtm, embedCode } from '../../src/embed.ts'

test('直接開いた・自分のサイトの見本は数えない', () => {
  assert.equal(placedHost(false, 'https://www.google.com/'), null)
  assert.equal(placedHost(true, 'https://meru-soft.com/embed/', ['https://meru-soft.com']), null)
  assert.equal(placedHost(true, 'https://www.meru-soft.com/'), null)
})
test('置いた先はドメインだけ。似た名前のほかのサイトは数える', () => {
  assert.equal(placedHost(true, 'https://Blog.Example.jp/a?b=c'), 'blog.example.jp')
  assert.equal(placedHost(true, 'https://notmeru-soft.com/'), 'notmeru-soft.com')
})
test('枠の中の枠なら、いちばん外側のページを使う', () => {
  assert.equal(placedHost(true, 'https://usercontent.example.net/x', ['https://usercontent.example.net', 'https://blog.example.jp']), 'blog.example.jp')
  assert.equal(placedHost(true, 'https://blog.example.jp/', ['null']), 'blog.example.jp')
})
test('www あり・なしは同じサイトに数える', () => assert.equal(placedHost(true, 'https://www.example.jp/'), 'example.jp'))
test('分からないときは unknown', () => assert.equal(placedHost(true, '', []), 'unknown'))
test('utm と、# や今ある ? を壊さないこと', () => {
  assert.equal(withUtm('https://meru-soft.com/lab/minpaku-report/', 'blog.example.jp'), 'https://meru-soft.com/lab/minpaku-report/?utm_source=embed&utm_medium=blog.example.jp')
  assert.equal(withUtm('https://meru-soft.com/x/?a=1#b', 'unknown'), 'https://meru-soft.com/x/?a=1&utm_source=embed&utm_medium=unknown#b')
})
test('貼るコードにスクリプトとリンクを入れない', () => {
  const c = embedCode('https://meru-soft.com/embed/minpaku-180/', '民泊の年180日カウンター', 900)
  assert.match(c, /^<iframe [^<>]+><\/iframe>$/)
  assert.match(c, /referrerpolicy="strict-origin"/)
})
