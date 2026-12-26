import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/010-minpaku-gaikokugo/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-gaikokugo',
  no: 10,
  group: 'minpaku',
  title: '日本語の貼り紙だけで大丈夫？',
  topic: '民泊の外国語の案内',
  description: '届出の民泊で外国の方を泊めるときは、設備の使い方・交通手段・災害時の連絡先を外国語で案内します。騒音やごみの注意の説明も含めて、漫画と解説でまとめました。',
  transcript: [
    '社長「お湯の出し方が」「分からないって…」',
    '社長「説明は日本語で貼ったよ」',
    '白石さん「外国語の案内は？」',
    '社長「えっ、それも要るの？」',
    '白石さん「設備の使い方と交通」「外国語で案内するの」',
    '白石さん「災害時の連絡先もね」',
    'ミオ「騒音やごみの注意も？」',
    '白石さん「それも説明が要るの」「外国の方には外国語で」',
    'ミオ「スマホで読める案内に」「しましょう！」',
  ],
  related: { label: 'ハウスガイド（無料プランあり）を見る', href: '/lab/minpaku-guide/' },
  basis: [
    { label: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」（外国人観光旅客の快適性・周辺地域への説明）', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/responsibility01.html' },
  ],
  card: {
    heading: '外国の方を泊めるなら、案内も外国語で',
    points: [
      '設備の使い方、駅などへの交通手段、火災・地震などのときの通報連絡先を、外国語で案内する',
      '騒音・ごみの出し方・火の扱いなど、周りの生活環境への注意も説明する。外国の方には外国語で',
      '「外国語」は予約のときに日本語以外として示した言語。日本語を選んだ人には外国語の案内は要らない',
    ],
    cta: '設備の使い方や注意を多言語のハウスガイドにまとめる →「ハウスガイド」（無料プランあり）',
    source: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
