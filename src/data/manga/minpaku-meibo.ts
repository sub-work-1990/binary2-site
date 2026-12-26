import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/005-minpaku-meibo/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-meibo',
  no: 5,
  group: 'minpaku',
  title: '代表の人だけでいい？',
  topic: '民泊の宿泊者名簿',
  description: '民泊の宿泊者名簿は、代表者だけでなく泊まる人全員分。日本に住所のない外国の方は国籍と旅券番号も書き、旅券の写しを名簿と一緒に3年間保存します。漫画と解説でまとめました。',
  transcript: [
    '社長「海外から4人の予約だ！」',
    '社長「名簿は代表の名前でいいね」',
    '白石さん「名簿は全員分なの」',
    '社長「えっ、4人とも？」',
    '白石さん「氏名・住所・職業・宿泊日」「3年間とっておくの」',
    'ミオ「海外の方は？」',
    '白石さん「国籍と旅券番号もね」',
    '白石さん「パスポートの写しも」「名簿と一緒に保存よ」',
    'ミオ「報告の人数も」「名簿から数えましょう！」',
  ],
  related: { label: '民泊の定期報告アシスト（無料プランあり）を見る', href: '/lab/minpaku-report/' },
  basis: [
    { label: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」（宿泊者名簿の備付け等）', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/responsibility01.html' },
    { label: '観光庁「定期報告方法」', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/system/regular_report.html' },
  ],
  card: {
    heading: '民泊の宿泊者名簿は、全員分',
    points: [
      '代表者だけでなく、泊まる人全員の氏名・住所・職業・宿泊日を書く',
      '日本に住所のない外国人は国籍と旅券番号も。旅券の呈示を求め、写しを名簿と一緒に保存する',
      '名簿は3年間保存し、都道府県などから求められたら出す',
    ],
    cta: '名簿の人数から定期報告の数字をまとめる →「民泊の定期報告アシスト」（無料プランあり）',
    source: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
