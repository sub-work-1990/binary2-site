import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/020-zairyu-card/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'zairyu-card-kakunin',
  no: 20,
  group: 'koyou',
  title: '在留カードは見た？',
  topic: '外国人を雇う前の確認',
  description: '外国人を雇う前に、在留カードの表の「就労制限の有無」と裏の「資格外活動許可」欄を確かめます。留学生は原則週28時間まで。確認しないで雇うと、知らなかったでも会社が罰せられます。漫画と解説でまとめました。',
  transcript: [
    '社長「留学生のバイト決定！」',
    '社長「明日から毎日」「入ってもらうよ」',
    '白石さん「在留カードは」「確認した？」',
    '社長「えっ、見てないや」',
    '白石さん「表の就労制限と」「裏の許可欄を見るの」',
    'ミオ「留学生の場合は？」',
    '白石さん「原則、週28時間まで」',
    '白石さん「知らなかったでも」「会社が罰せられるの」',
    'ミオ「期限も控えます！」',
  ],
  related: { label: '在留期限リマインダー（無料プランあり）を見る', href: '/lab/zairyu-reminder/' },
  basis: [
    { label: '出入国在留管理庁「外国人を雇用する事業主の皆様へ 不法就労防止にご協力ください」（在留カードの確認・資格外活動許可）', url: 'https://www.moj.go.jp/isa/content/001349112.pdf' },
    { label: '厚生労働省「外国人雇用状況の届出について」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/gaikokujin/todokede' },
  ],
  card: {
    heading: '雇う前に、在留カードの2か所',
    points: [
      '表面の「就労制限の有無」を見る（就労不可／一部就労制限／就労制限なし など）',
      '「就労不可」でも裏面の「資格外活動許可」欄に許可があれば働ける。原則週28時間以内（風俗営業等は不可、掛け持ちは合計で）',
      '在留カードの確認を怠るなど過失があれば、不法就労と知らなかったでも事業主は処罰を免れない',
    ],
    cta: '在留期限を登録して期限の前に知らせる →「在留期限リマインダー」（無料プランあり）',
    source: '出入国在留管理庁「不法就労防止にご協力ください」',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
