import { test } from 'node:test'
import assert from 'node:assert/strict'
import { jstDate, mergeStats, sortStats } from './stats-lib.mjs'

test('日本時間の日付', () => {
  assert.equal(jstDate(new Date('2026-12-17T22:30:00Z')), '2026-12-18')
  assert.equal(jstDate(new Date('2026-12-17T14:00:00Z')), '2026-12-17')
})

test('投稿ごとの数字を合計し、アカウントの数字を足す', () => {
  const s = mergeStats({}, '2026-12-18', 'x', {
    account: { followers: 12, total_posts: 3 },
    posts: [
      { id: '1', at: '2026-12-16T22:30:00Z', views: 100, likes: 2, replies: 0, reposts: 1, quotes: 0 },
      { id: '2', at: '2026-12-17T22:30:00Z', views: 50, likes: 1, replies: 1, reposts: 0, quotes: 0 },
    ],
  })
  assert.deepEqual(s.daily['2026-12-18'].x, { status: 'ok', posts_tracked: 2, views: 150, likes: 3, replies: 1, reposts: 1, quotes: 0, followers: 12, total_posts: 3 })
})

test('取り直さなかった古い投稿は前の値のまま合計に入る', () => {
  const a = mergeStats({}, '2026-12-18', 'threads', { account: { followers: 5 }, posts: [{ id: 'old', at: '2026-12-01T00:00:00Z', views: 300 }] })
  const b = mergeStats(a, '2026-12-19', 'threads', { account: { followers: 6 }, posts: [{ id: 'new', at: '2026-12-18T22:30:00Z', views: 40 }] })
  assert.equal(b.daily['2026-12-19'].threads.views, 340)
  assert.equal(b.daily['2026-12-18'].threads.views, 300)
  assert.equal(a.daily['2026-12-19'], undefined) // 元の記録は変えない
})

test('取れなかった数字は前の値を使い、無ければ空（0にしない）', () => {
  const a = mergeStats({}, '2026-12-18', 'threads', { posts: [{ id: 'p', at: 'x', views: 10 }] })
  const b = mergeStats(a, '2026-12-19', 'threads', { posts: [{ id: 'p', at: 'x', likes: 2 }] })
  assert.equal(b.posts.threads.p.views, 10)
  assert.equal(b.daily['2026-12-19'].threads.likes, 2)
  assert.equal(a.daily['2026-12-18'].threads.likes, null)
})

test('失敗は status: error で残し、同じ日に取れた分は消さない', () => {
  const e = mergeStats({}, '2026-12-18', 'threads', { error: '400: (#10) permission' })
  assert.equal(e.daily['2026-12-18'].threads.status, 'error')
  const ok = mergeStats({}, '2026-12-18', 'x', { account: { followers: 1 }, posts: [] })
  const again = mergeStats(ok, '2026-12-18', 'x', { error: 'timeout' })
  assert.equal(again.daily['2026-12-18'].x.status, 'ok')
})

test('日付順に並べ直す', () => {
  const s = sortStats({ daily: { '2026-12-19': {}, '2026-12-18': {} }, posts: { x: { b: { at: '2' }, a: { at: '1' } } } })
  assert.deepEqual(Object.keys(s.daily), ['2026-12-18', '2026-12-19'])
  assert.deepEqual(Object.keys(s.posts.x), ['a', 'b'])
})
