import type { LabItem } from '../../lab'

export default {
  slug: 'minpaku-guide',
  kind: 'service',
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
  plan: '無料プランあり（予定）・月額980円（税込・予定）',
  basis: [{ label: '観光庁「民泊制度ポータルサイト」', url: 'https://www.mlit.go.jp/kankocho/minpaku/' }],
  startedAt: '2026-12-16',
  order: 6,
} satisfies LabItem
