import type { LabItem } from '../../lab'

export default {
  slug: 'pubcome-watch',
  kind: 'service',
  image: '/works/pubcome-watch.webp',
  name: 'パブコメウォッチ',
  tagline: '業界に関係するパブリックコメントだけを、毎朝メールで',
  audience: '業界団体の事務局・士業・総務や法務の担当者',
  problem: [
    '省令・告示・ガイドラインの改正案は意見募集（パブリックコメント）に出るが、毎日の件数が多く見落としやすい',
    'e-Gov を手作業で見に行く時間がない',
    '件名だけでは、自分の業界に何が変わるのかが分からない',
  ],
  features: [
    '業界のキーワードを登録しておくだけ',
    'e-Gov に出た意見募集・結果公示から、キーワードに合うものを毎朝メールで',
    '何が変わるのかをAIが3文で要約（有料プラン・予定）',
  ],
  plan: '無料プランあり（予定）・月額2,980円（税込・予定）',
  basis: [{ label: 'e-Gov パブリック・コメント', url: 'https://public-comment.e-gov.go.jp/' }],
  startedAt: '2026-12-16',
  order: 7,
  seoTitle: '業界のパブリックコメント（意見募集）を毎朝メールで通知',
  faqs: [
    { q: 'どこの情報を見ていますか？', a: 'e-Gov に出た意見募集と結果の公示から、登録したキーワードに合うものを選ぶ予定です。' },
  ],
} satisfies LabItem
