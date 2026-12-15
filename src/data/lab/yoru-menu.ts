import type { LabItem } from '../../lab'

export default {
  slug: 'yoru-menu',
  kind: 'service',
  image: '/works/yoru-menu.webp',
  name: 'Yoru Menu',
  tagline: '夜のお店の料金を、外国人のお客様に伝わる形に',
  audience: '外国人のお客様が来るスナック・バーなどのお店',
  problem: [
    'セット料金・延長・指名料・TAXなどの仕組みを、外国人のお客様に口頭で説明するのが難しい',
    'お会計のときに「聞いていた金額と違う」と言われないか不安',
    '翻訳を頼むと費用と時間がかかり、料金を変えるたびに作り直しになる',
  ],
  features: [
    '料金表の写真をアップするだけで、AIがセット料金・延長・指名料・TAXまで読み取り',
    '英語・中国語（繁体／簡体）・韓国語・タイ語の料金ページを作成',
    'お客様がスマホで使えるお会計シミュレーター',
    'QRコード付きの卓上POPを印刷できる',
  ],
  plan: '月額1,980円（税込・予定）・14日間無料（予定）',
  basis: [],
  startedAt: '2026-12-16',
  order: 2,
} satisfies LabItem
