import type { LabItem } from '../../lab'

export default {
  slug: 'sejutsu-ad-check',
  kind: 'service',
  live: { url: 'https://sejutsu-ad-check.meru-soft.com', free: 'AIチェックは月3回まで', paid: 'soon' },
  image: '/works/sejutsu-ad-check.webp',
  name: '施術所広告チェック',
  tagline: '接骨院・鍼灸院・整体院の広告文を、ガイドラインに照らしてチェック',
  audience: '接骨院・鍼灸院・マッサージ院・整体院',
  problem: [
    '令和7年2月に厚生労働省が施術所の広告ガイドラインを示し、これまでよく使われてきた表現にも広告できないものがあると明示された',
    'ガイドラインは分量が多く、自院のチラシやホームページの文を一つずつ確かめる時間がない',
    '使えない表現が分かっても、どう言い換えればよいかが分からない',
  ],
  features: [
    '広告文を貼るだけで、広告できない表現・注意が必要な表現を指摘',
    'それぞれに、そのまま使える言い換え案',
    '直した全文をまとめて作成',
  ],
  plan: '無料プランあり（月3回まで）・有料プランは準備中（月額2,980円・税込の予定）',
  basis: [{ label: '厚生労働省「あん摩マッサージ指圧師、はり師、きゅう師、柔道整復師」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/newpage_48702.html' }],
  startedAt: '2026-12-16',
  order: 3,
  seoTitle: '接骨院・鍼灸院・整体院の広告をガイドラインでチェック',
  faqs: [
    { q: '接骨院・鍼灸院の広告で気をつけることは？', a: '柔道整復・あん摩マッサージ指圧・はり・きゅうの施術所は、法律で広告できる事項が限られています。令和7年2月に厚生労働省が広告のガイドラインを示し、これまでよく使われてきた表現にも広告できないものがあると明示されました。' },
  ],
} satisfies LabItem
