import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/009-gaikokujin-todokede/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
// 漫画では期限を雇い入れの例で短く言うので、離職の期限（被保険者は翌日から10日以内）はカードと本文で正確に書く
export default {
  slug: 'gaikokujin-todokede',
  no: 9,
  group: 'koyou',
  title: 'ハローワークにも？',
  topic: '外国人雇用状況の届出',
  description: '外国人を雇ったら、在留カードの確認とは別にハローワークへの届出が必要です。雇用保険に入る人・入らない人ごとの期限と、離職のときの届出を漫画と解説でまとめました。',
  transcript: [
    '社長「来月から海外の方が入るよ！」',
    'ミオ「在留カードは確認済みです！」',
    '白石さん「ハローワークへの届出は？」',
    'ミオ「えっ、届出も要るんですか？」',
    '白石さん「外国人を雇ったら届出」「辞めたときもね」',
    '白石さん「雇用保険に入る人は」「翌月10日まで」',
    'ミオ「入らない人は？」',
    '白石さん「翌月の末日までよ」',
    '社長「忘れると罰金もあるのか」',
    'ミオ「期限を入れておきます！」',
  ],
  related: { label: '届出の期限を日付で出す（無料ツール）', href: '/tools/gaikokujin-todokede-kigen/' },
  service: { lead: '届出のあとも、在留期限の切れ目を見落としたくない方へ。', label: '在留期限リマインダー（無料プランあり）', href: '/lab/zairyu-reminder/' },
  basis: [
    { label: '厚生労働省「外国人雇用状況の届出について」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/gaikokujin/todokede' },
  ],
  card: {
    heading: '外国人を雇ったら、ハローワークに届出',
    points: [
      '外国人を雇い入れたとき・離職したときに、氏名・在留資格・在留期間などをハローワークに届け出る（特別永住者・「外交」「公用」は対象外）',
      '雇用保険に入る人：雇入れは翌月10日まで、離職は翌日から10日以内（資格取得届・喪失届で）。入らない人：どちらも翌月末日まで',
      '届け出なかったり、うその届出をしたりすると30万円以下の罰金',
    ],
    cta: '雇入れ・離職の日から届出の期限を出す →「外国人雇用状況の届出の期限計算」（無料）',
    source: '厚生労働省「外国人雇用状況の届出について」',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
