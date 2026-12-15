import type { LabItem } from '../../lab'

export default {
  slug: 'kyujin-check',
  kind: 'service',
  image: '/works/kyujin-check.webp',
  name: '求人票チェック',
  tagline: '求人票の、法律に触れる表現と書き漏れを指摘',
  audience: '中小企業の採用担当・店舗のオーナー',
  problem: [
    '募集での年齢・性別の限定は法律で原則禁止なのに、つい使ってしまう表現がある',
    '2024年4月から、業務や就業場所の「変更の範囲」などの明示が必要になり、使い回しの求人票では抜けやすい',
    '固定残業代の書き方など、正しい書き方に自信がない',
  ],
  features: [
    '求人原稿を貼るだけで、年齢・性別の制限や固定残業代の書き方の問題を指摘',
    '2024年4月のルールで必要な明示項目の漏れを確認',
    '直した原稿を作成',
  ],
  plan: '無料プランあり（予定）・月額980円（税込・予定）',
  basis: [
    { label: '厚生労働省「2024年4月から労働条件明示のルールが変わります」', url: 'https://www.mhlw.go.jp/stf/newpage_32105.html' },
    { label: '厚生労働省「採用・選考時のルール」', url: 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/saiyou_senkou_rule.html' },
  ],
  startedAt: '2026-12-16',
  order: 4,
} satisfies LabItem
