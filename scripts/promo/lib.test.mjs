// lib.mjs のタグ・リンクの組み立てと検査（node --test scripts/promo/lib.test.mjs）
import assert from 'node:assert/strict'
import test from 'node:test'
import { composeText, tagErrors, tagsFor, validate, xLength, xReplyText } from './lib.mjs'

const config = {
  portfolio: 'https://meru-soft.com/',
  xLinkPostsPerWeek: 2,
  bannedPhrases: ['最安'],
  services: {
    house: { name: 'ハウスガイド', url: 'https://meru-soft.com/lab/minpaku-guide/', tags: { x: ['#民泊', '#民泊ホスト'], threads: '民泊' } },
    plain: { name: 'タグなし', url: 'https://meru-soft.com/' },
  },
}
const post = (extra = {}) => ({ date: '2099-01-05', service: 'house', text: '民泊の定期報告、0件でも要ります。', link: false, file: 't.json', id: 'x', ...extra })

test('X は本文の後ろにハッシュタグを付け、URL は入れない', () => {
  const t = composeText(config, post({ link: true }), 'x')
  assert.equal(t, '民泊の定期報告、0件でも要ります。\n\n#民泊 #民泊ホスト')
  assert.doesNotMatch(t, /https?:/)
})

test('X のリンクは link: true のときだけ返信で出す', () => {
  assert.equal(xReplyText(config, post()), null)
  const r = xReplyText(config, post({ link: true, path: undefined }))
  assert.match(r, /^詳しくはこちら\nhttps:\/\/meru-soft\.com\/lab\/minpaku-guide\/\?utm_source=x&utm_medium=social&utm_campaign=house$/)
})

test('Threads は本文にリンク、タグは本文に入れない（トピックタグで渡す）', () => {
  const t = composeText(config, post(), 'threads')
  assert.match(t, /\n詳しくは https:\/\/meru-soft\.com\/lab\/minpaku-guide\/\?utm_source=threads/)
  assert.doesNotMatch(t, /#/)
  assert.equal(tagsFor(config, post()).threads, '民泊')
})

test('投稿の tags はサービスの tags より優先、どちらも無ければタグなし', () => {
  assert.deepEqual(tagsFor(config, post({ tags: { x: ['#採用担当'], threads: '採用' } })), { x: ['#採用担当'], threads: '採用' })
  assert.deepEqual(tagsFor(config, post({ service: 'plain' })), { x: [], threads: '' })
  assert.equal(composeText(config, post({ service: 'plain' }), 'x'), '民泊の定期報告、0件でも要ります。')
})

test('タグの形を検査する', () => {
  assert.deepEqual(tagErrors({ x: ['#民泊'], threads: '民泊' }), [])
  assert.equal(tagErrors({ x: ['#a', '#b', '#c'], threads: '' }).length, 1)
  assert.equal(tagErrors({ x: ['民泊'], threads: '' }).length, 1)
  assert.equal(tagErrors({ x: [], threads: 'A&B' }).length, 1)
  assert.equal(tagErrors({ x: [], threads: '#民泊' }).length, 1)
})

test('本文にハッシュタグを書くと検査で落ちる。文字数はハッシュタグ込みで数える', () => {
  assert.ok(validate(config, [post({ text: '民泊の話 #民泊' })]).some((e) => e.includes('ハッシュタグは本文に書かず')))
  const long = post({ text: 'あ'.repeat(135) })
  assert.equal(xLength(composeText(config, long, 'x')), 270 + 2 + 5 + 1 + 11)
  assert.ok(validate(config, [long]).some((e) => e.includes('Xの文字数オーバー')))
})

test('config.x で X のハッシュタグとリンクの返信を止められる', () => {
  const off = { ...config, x: { hashtags: false, linkReply: false } }
  assert.equal(composeText(off, post({ link: true }), 'x'), '民泊の定期報告、0件でも要ります。')
  assert.equal(xReplyText(off, post({ link: true })), null)
  // Threads のトピックタグは X の設定に関係なく使う
  assert.equal(tagsFor(off, post()).threads, '民泊')
})
