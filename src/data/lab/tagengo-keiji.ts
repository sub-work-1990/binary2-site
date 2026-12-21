import type { LabItem } from '../../lab'

export default {
  slug: 'tagengo-keiji',
  kind: 'service',
  live: { url: 'https://tagengo-keiji.meru-soft.com', free: '掲示物の作成は月2枚まで', paid: 'soon' },
  image: '/works/tagengo-keiji.webp',
  name: 'やさしい掲示',
  tagline: '外国人スタッフに伝わる、職場の掲示物を作る',
  audience: '外国人スタッフのいる工場・倉庫・介護・飲食・建設の現場',
  problem: [
    '日本語だけの貼り紙では、職場のルールや危険が外国人スタッフに伝わらない',
    '翻訳会社に頼むと1枚ごとに見積もりと日数がかかる',
    '翻訳アプリの訳文だけでは、掲示物の形にならない',
  ],
  features: [
    '貼り紙や作業手順を撮影するか、文章を貼るだけ',
    'ふりがな付きの「やさしい日本語」と、ベトナム語・英語など母語の訳を並べて表示',
    'そのまま貼れるA4の掲示物として印刷',
  ],
  plan: '無料プランあり（月2枚まで）・有料プランは準備中（月額1,980円・税込の予定）',
  basis: [{ label: '厚生労働省「外国人雇用対策」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/gaikokujin/index.html' }],
  startedAt: '2026-12-16',
  order: 5,
  seoTitle: '外国人スタッフに伝わる職場の掲示をやさしい日本語と母語で作成',
  faqs: [
    { q: 'どんな掲示物が作れますか？', a: '貼り紙や作業手順を撮影するか文章を貼ると、ふりがな付きの「やさしい日本語」と、ベトナム語・英語などの母語の訳を並べた A4 の掲示物を作れます。' },
  ],
} satisfies LabItem
