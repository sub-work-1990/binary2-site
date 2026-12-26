import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/019-kasuhara/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'kasuhara-taisaku',
  no: 19,
  group: 'koyou',
  title: 'お客さまだからがまん？',
  topic: 'カスハラ対策の義務化（2026年10月から）',
  description: '2026年10月1日から、人を雇うすべての事業主にカスタマーハラスメント対策が義務になりました。カスハラの3つの要件と、会社がする措置（方針・相談窓口・起きたあとの対応など）を、漫画と解説でまとめました。',
  transcript: [
    'ミオ「同じ電話、もう2時間…」',
    '社長「お客さまだし」「がまんしてくれ」',
    '白石さん「ここは会社が」「守る番なの」',
    '社長「えっ、会社が？」',
    '白石さん「カスハラ対策は」「どの会社も義務よ」',
    'ミオ「何をするんですか？」',
    '白石さん「方針と相談窓口ね」',
    '白石さん「対応の手順を決めて」「一人にさせないの」',
    '社長「まず方針を書こう！」',
  ],
  related: { label: 'カスハラ対策の10項目を自己点検する（無料ツール）', href: '/tools/kasuhara-sochi-check/' },
  service: {
    lead: '方針の文案・対応の手順・相談窓口の案内を、業種に合わせて一式そろえるキットを準備しています。',
    label: 'カスハラ対策キット（準備中）を見る',
    href: '/lab/kasuhara-kit/',
  },
  basis: [
    { label: '厚生労働省「令和7年の労働施策総合推進法等の一部改正について」', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyoukintou/zaitaku/index_00003.html' },
    { label: '厚生労働省「事業主が職場における顧客等の言動に起因する問題に関して雇用管理上講ずべき措置等についての指針」（令和8年厚生労働省告示第51号）', url: 'https://www.mhlw.go.jp/content/001662625.pdf' },
    { label: '厚生労働省「職場におけるハラスメントの防止のために」（企業マニュアル・ポスター・相談先）', url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyoukintou/seisaku06/' },
  ],
  card: {
    heading: 'カスハラ対策は、会社の義務に',
    points: [
      '2026年10月1日から、人を雇うすべての事業主にカスハラ対策の措置が義務（改正労働施策総合推進法）',
      'カスハラ＝顧客などの言動で、社会通念上許される範囲を超え、働く人の就業環境を害するもの',
      '主な措置：方針を決めて周知／相談体制／起きたら迅速・適切に対応／抑止の措置／相談者のプライバシー保護と不利益扱いの禁止',
    ],
    cta: '自社の対策が足りているか10の質問で点検 →「カスハラ対策の措置チェック」（無料）',
    source: '厚生労働省 労働施策総合推進法等の改正、カスハラ指針（令和8年告示第51号）',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
