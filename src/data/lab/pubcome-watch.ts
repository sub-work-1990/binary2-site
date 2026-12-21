import type { LabItem } from '../../lab'

export default {
  slug: 'pubcome-watch',
  kind: 'service',
  live: { url: 'https://pubcome-watch.meru-soft.com', free: 'キーワード3個・週1回の配信', paid: 'soon' },
  image: '/works/pubcome-watch.webp',
  name: 'パブコメウォッチ',
  tagline: '業界に関係するパブリックコメントだけを、メールで',
  audience: '業界団体の事務局・士業・総務や法務の担当者',
  problem: [
    '省令・告示・ガイドラインの改正案は意見募集（パブリックコメント）に出るが、毎日の件数が多く見落としやすい',
    'e-Gov を手作業で見に行く時間がない',
    '件名だけでは、自分の業界に何が変わるのかが分からない',
  ],
  features: [
    '業界のキーワードを登録しておくだけ',
    'e-Gov に出た意見募集・結果公示から、キーワードに合うものをメールで（無料プランは週1回。毎朝の配信は有料プランで予定）',
    '何が変わるのかをAIが3文で要約（有料プラン・予定）',
  ],
  plan: '無料プランあり（キーワード3個・週1回配信）・有料プランは準備中（月額2,980円・税込の予定）',
  basis: [{ label: 'e-Gov パブリック・コメント', url: 'https://public-comment.e-gov.go.jp/' }],
  startedAt: '2026-12-16',
  order: 7,
  seoTitle: '業界のパブリックコメント（意見募集）をメールで通知',
  faqs: [
    { q: 'どこの情報を見ていますか？', a: 'e-Gov に出た意見募集と結果の公示から、登録したキーワードに合うものを選びます。' },
  ],
} satisfies LabItem
