import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/013-minpaku-hyoshiki/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-hyoshiki',
  no: 13,
  group: 'minpaku',
  title: '看板は出さなくていい？',
  topic: '民泊の標識',
  description: '届出の民泊は、届け出た住宅ごとに、門や玄関の地上1.2〜1.8m程度の見やすい場所に標識を掲げます。マンションの共用入口の扱いや雨対策も、漫画と解説でまとめました。',
  transcript: [
    '社長「民泊の準備、完了だ！」',
    '社長「看板は出さなくていいよね」',
    '白石さん「標識は掲げる決まりよ」',
    '社長「えっ、外に出すの？」',
    '白石さん「届け出た家ごとに」「見やすい場所に貼るの」',
    '白石さん「玄関や門の目の高さ」',
    'ミオ「1.2〜1.8mくらいですね」',
    '白石さん「マンションは入口にも」「雨に強くしておいてね」',
    'ミオ「営業中はずっと貼ります！」',
  ],
  related: { label: '泊めた日数と残りを数える（無料ツール）', href: '/tools/minpaku-180/' },
  service: {
    lead: '2か月ごとの定期報告を毎回手で数えている方へ。予約一覧を貼るだけで、報告の数字と年180日を集計できます。',
    label: '民泊の定期報告アシスト（無料プランあり）を見る',
    href: '/lab/minpaku-report/',
  },
  basis: [
    { label: '観光庁 民泊制度ポータルサイト「標識の掲示」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/responsibility02.html' },
  ],
  card: {
    heading: '民泊の標識は、見やすい場所に',
    points: [
      '届け出た住宅ごとに、公衆の見やすい場所に標識を掲げる。事業をしている間はずっと',
      '門扉や玄関など、地上おおむね1.2m以上1.8m以下の気づきやすい位置に。雨風に耐えるようラミネートなどをする',
      'マンションなどの共同住宅は、部屋の入口に加えて共用エントランスや集合ポストにも簡素な標識を',
    ],
    cta: '泊めた日数と年180日の残りを数える →「民泊の年180日カウンター」（無料）',
    source: '観光庁 民泊制度ポータルサイト「標識の掲示」',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
