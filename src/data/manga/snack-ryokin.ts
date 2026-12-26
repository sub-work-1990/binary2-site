import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/011-snack-ryokin/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
// 中身は src/data/tools/ryokin-hyoji-check.ts と同じ根拠（熊本県・神奈川県警察）で確かめた範囲だけ
export default {
  slug: 'snack-ryokin',
  no: 11,
  group: 'omise',
  title: '口で伝えてるから大丈夫？',
  topic: '夜のお店の料金表示',
  description: '接待のあるスナック・キャバクラ・ラウンジは、料金を見やすく表示する決まりです（風営法第17条）。指名料・サービス料・カード手数料まで請求する料金は全部。2025年6月からの料金のうその説明の禁止も漫画と解説でまとめました。',
  transcript: [
    '社長「行きつけのママが相談だ」',
    'ママ「料金表を見てほしいの」',
    'ママ「セットとボトルは」「書いてあるわ」',
    '白石さん「指名料やサービス料は？」',
    'ママ「それは口で伝えてるの」',
    '白石さん「請求する料金は全部」「見やすく表示するの」',
    'ミオ「カードの手数料も？」',
    '白石さん「取るなら載せておくの」',
    '白石さん「料金のうその説明も」「2025年から禁止よ」',
    'ママ「全部書き出すわね」',
    'ミオ「貼れる料金表を作りましょう！」',
  ],
  related: { label: '料金表の抜けを点検する（無料ツール）', href: '/tools/ryokin-hyoji-check/' },
  service: {
    lead: '外国人のお客様が増えてきたお店へ。料金とメニューを多言語で見せるページを準備しています。',
    label: 'Yoru Menu（準備中）を見る',
    href: '/lab/yoru-menu/',
  },
  basis: [
    { label: '熊本県「風俗営業店の皆様へ」（料金の表示）', url: 'https://www.pref.kumamoto.jp/uploaded/attachment/183727.pdf' },
    { label: '神奈川県警察「風営適正化法の一部を改正する法律の施行について（令和7年6月28日施行）」', url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/eigyokankei/fuzoku/mesd0181.html' },
    { label: '国税庁 タックスアンサー No.6902「「総額表示」の義務付け」', url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6902.htm' },
  ],
  card: {
    heading: '夜のお店の料金表は、請求する料金を全部',
    points: [
      '風俗営業の許可を受けたお店は、料金を客に見やすく表示する（風営法第17条）',
      'セット・延長・指名料・サービス料（TAX）・カード手数料など、請求する料金は全部載せる（熊本県の案内）',
      '2025年6月28日から、接待飲食営業では料金のうその説明や、注文していない飲食を出すことも禁止に',
    ],
    cta: '今の料金を入れて抜けを点検し、貼れる料金表を作る →「風営法の料金表示チェック」（無料）',
    source: '熊本県「風俗営業店の皆様へ」、神奈川県警察（令和7年6月28日施行の改正）',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
