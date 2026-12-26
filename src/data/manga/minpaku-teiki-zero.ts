import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/014-minpaku-teiki/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
// slug は記事 /guides/minpaku-teiki-houkoku/ と GA4 の label が重ならないよう、台本の案から変えた
export default {
  slug: 'minpaku-teiki-zero',
  no: 14,
  group: 'minpaku',
  title: '泊まりゼロなら報告なし？',
  topic: '民泊の定期報告',
  description: '届出の民泊は、偶数月の15日までに前の2か月分を定期報告します。予約がなく泊めた日数が0日でも報告が要ります。報告する4つの数字とあわせて、漫画と解説でまとめました。',
  transcript: [
    '緑川さん「今月は予約ゼロでした」',
    '緑川さん「報告もお休みですね」',
    '白石さん「ゼロでも報告するの」',
    '緑川さん「えっ、0泊でも？」',
    '白石さん「2か月ごとに」「偶数月の15日までよ」',
    'ミオ「何を書くんですか？」',
    '白石さん「日数と人数と国籍よ」',
    '白石さん「国のシステムで」「ネットから出せるの」',
    '緑川さん「締め日を登録します！」',
  ],
  related: { label: '民泊の定期報告アシスト（無料プランあり）を見る', href: '/lab/minpaku-report/' },
  basis: [
    { label: '観光庁「住宅宿泊事業法施行要領（ガイドライン）」（令和6年12月24日改正。定期報告の項目・0日でも報告）', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '観光庁「電子宿泊者名簿・定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
    { label: '埼玉県「定期報告について」（偶数月15日まで・0日でも報告）', url: 'https://www.pref.saitama.lg.jp/a0806/minpaku/jutaku-shukuhaku12.html' },
  ],
  card: {
    heading: '民泊の定期報告は、0泊でも',
    points: [
      '届け出た住宅ごとに、偶数月の15日までに、前の2か月分を都道府県知事など（保健所設置市などではその市）へ',
      '報告するのは、泊めた日数・宿泊者数・延べ宿泊者数・国籍別の宿泊者数の内訳',
      '貸していない・休業中などで0日でも報告が要る。原則として国の「民泊制度運営システム」から出す',
    ],
    cta: '予約の一覧を貼るだけで報告の数字をまとめる →「民泊の定期報告アシスト」（無料プランあり）',
    source: '観光庁 住宅宿泊事業法施行要領（ガイドライン）、埼玉県「定期報告について」',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
