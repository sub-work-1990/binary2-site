import type { LabItem } from '../../lab'

export default {
  slug: 'minpaku-guide',
  kind: 'service',
  live: { url: 'https://minpaku-guide.meru-soft.com', free: '物件1件・翻訳は月3回まで', paid: 'soon' },
  image: '/works/minpaku-guide.webp',
  name: 'ハウスガイド',
  tagline: '民泊・小さな宿のハウスルールを、多言語の案内に',
  audience: '民泊・小さな宿のホスト',
  problem: [
    '住宅宿泊事業法で、騒音・ゴミ・火災防止などの説明や設備の使い方の案内を、外国人の宿泊者には外国語で行うことが求められている',
    'ルールを変えるたびに、何か国語も訳し直すのが大変',
    '紙の案内は読まれにくく、宿泊者からの同じ質問に何度も答えている',
  ],
  features: [
    'ハウスルールを日本語で書くだけで、英語・中国語・韓国語などの案内ページを作成',
    '宿泊者はQRコードやURLからスマホで見られる',
    '部屋に貼るA4の印刷用シート',
  ],
  plan: '無料プランあり（1物件まで）・有料プランは準備中（月額1,980円・税込の予定）',
  basis: [{ label: '観光庁「民泊制度ポータルサイト」', url: 'https://www.mlit.go.jp/kankocho/minpaku/' }],
  startedAt: '2026-12-16',
  order: 6,
  seoTitle: '民泊のハウスルールを英語・中国語・韓国語の案内に',
  faqs: [
    { q: '民泊で外国語の案内は必要ですか？', a: '住宅宿泊事業法では、騒音・ごみ・火災の防止などの説明や設備の使い方の案内を、外国人の宿泊者には外国語で行うことが求められています。詳しくは観光庁の民泊制度ポータルサイトで確かめてください。' },
  ],
} satisfies LabItem
