import type { LabItem } from '../../lab'

export default {
  slug: 'kasuhara-kit',
  name: 'カスハラ対策キット',
  tagline: '会社として取る対策を、業種に合わせてそろえる',
  audience: '店舗・介護・医療・小売など、お客様と接する仕事の事業者',
  problem: [
    '法律の改正で、2026年10月からカスタマーハラスメントへの対策が事業主に求められるようになった',
    '何をそろえればよいか（方針・相談窓口・対応の手順）が分からない',
    '国や自治体のマニュアルは分量が多く、自分の店や事業所に合わせて書き直す時間がない',
  ],
  features: [
    '業種と規模を選ぶと、社外に示す基本方針の文案を作成',
    '従業員向けの対応手順と、相談窓口の案内文を作成',
    '店頭や受付に貼る掲示の文案を作成',
    '法改正や指針の改定があったら、直すべき箇所をお知らせ',
  ],
  plan: '年額2,980円（予定）',
  basis: [
    {
      label: '厚生労働省「令和7年の労働施策総合推進法等の一部改正について」',
      url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyoukintou/zaitaku/index_00003.html',
    },
  ],
  startedAt: '2026-12-14',
  order: 10,
} satisfies LabItem
