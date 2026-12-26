import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/006-kyujin-nenrei/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'kyujin-nenrei',
  no: 6,
  group: 'koyou',
  title: '「35歳まで」は書ける？',
  topic: '求人の年齢制限',
  description: '求人票に「35歳まで」と書いていませんか。募集・採用で年齢を区切るのは原則禁止で、認められる例外は6つだけ。例外を使うときの理由の示し方まで、漫画と解説でまとめました。',
  transcript: [
    '社長「求人を出すよ！」「若い人がいいな」',
    'ミオ「『35歳まで』っと…」',
    '白石さん「年齢で区切るのは」「原則ダメなの」',
    'ミオ「えっ、書けないんですか？」',
    '白石さん「年齢は不問が基本」「例外は6つだけ」',
    'ミオ「例外って？」',
    '白石さん「新卒と同じ扱いの正社員とかね」',
    '白石さん「例外でも理由を示すの」「面接で年齢で落とすのもダメ」',
    'ミオ「出す前にチェックします！」',
  ],
  related: { label: '求人票チェック（無料プランあり）を見る', href: '/lab/kyujin-check/' },
  basis: [
    { label: '厚生労働省「募集・採用における年齢制限禁止について」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/topics/tp070831-1.html' },
    { label: 'ハローワークインターネットサービス「年齢制限該当事由について」', url: 'https://www.hellowork.mhlw.go.jp/enterprise/age_limit.html' },
  ],
  card: {
    heading: '求人に年齢の上限は、原則書けない',
    points: [
      '労働施策総合推進法で、募集・採用は年齢にかかわりなく均等な機会を与える。求人の年齢制限は原則禁止',
      '例外は6つ：定年を上限に・法令の制限・長く働く若年者（新卒と同じ扱いの正社員）・技能の継承・芸術芸能・高年齢者などの雇用促進',
      '例外で65歳未満の上限年齢を付けるときは、求人票などで理由を示す。書類選考や面接で年齢を基準に落とすのも禁止',
    ],
    cta: '求人票の文を貼って、年齢・性別の表現と労働条件の書き漏れを点検 →「求人票チェック」（無料プランあり）',
    source: '厚生労働省「募集・採用における年齢制限禁止について」',
  },
  publishedAt: '2026-12-19',
} satisfies MangaItem
