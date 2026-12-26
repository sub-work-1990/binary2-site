import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/004-minpaku-180/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
// 中身は src/data/tools/minpaku-180.ts と同じ根拠（埼玉県・観光庁）で確かめた範囲だけ
export default {
  slug: 'minpaku-180nichi',
  no: 4,
  group: 'minpaku',
  title: '365日じゃないの？',
  topic: '民泊の年180日と定期報告',
  description: '住宅宿泊事業法で届け出た民泊は、人を泊められるのが年180日まで。4月1日の正午から数える1年、正午から翌日の正午までの1日、偶数月15日までの定期報告を漫画と解説でまとめました。',
  transcript: [
    '社長「実家の空き部屋で民泊を始めたよ！」',
    '社長「休みの時期は全部埋めたいね！」',
    '白石さん「届出の民泊なら年180日までですよ」',
    '社長「えっ、365日じゃないの？」',
    '白石さん「4月1日の正午から1年で数えるの」',
    'ミオ「正午から翌日の正午で1日…」',
    '白石さん「2か月ごとの報告もね」「偶数月の15日まで」',
    '社長「数えるの大変だ…」',
    'ミオ「カウンターで数えましょう！」',
  ],
  related: { label: '泊めた日数と残りを数える（無料ツール）', href: '/tools/minpaku-180/' },
  service: {
    lead: '2か月ごとの定期報告を毎回手で数えている方へ。予約一覧を貼るだけで、報告の数字と年180日を集計できます。',
    label: '民泊の定期報告アシスト（無料プランあり）を見る',
    href: '/lab/minpaku-report/',
  },
  basis: [
    { label: '埼玉県「住宅宿泊事業法の概要」（180日・正午から翌日正午を1日）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku01.html' },
    { label: '埼玉県「住宅宿泊事業の定期報告」', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku12.html' },
    { label: '観光庁「定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
  ],
  card: {
    heading: '届出の民泊は、年180日まで',
    points: [
      '住宅宿泊事業法の民泊は、人を泊めるのが1年で180日まで（届け出た住宅ごと）',
      '1年は4月1日の正午から翌年4月1日の正午まで。1日は正午から翌日の正午まで（同じ夜に予約が重なっても1日）',
      '定期報告は偶数月の15日までに、直前2か月分を。泊めた日が0日でも報告する',
    ],
    cta: '泊めた日数と残りを無料で数える →「民泊の年180日カウンター」',
    source: '埼玉県「住宅宿泊事業法の概要」、観光庁「定期報告方法」',
  },
  publishedAt: '2026-12-17',
} satisfies MangaItem
