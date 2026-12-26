import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/021-shinya-sakarui/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'shinya-sakarui-todokede',
  no: 21,
  group: 'omise',
  title: '0時すぎもお酒を出せる？',
  topic: '深夜酒類提供飲食店営業の届出',
  description: '午前0時〜6時にお酒を出すお店は、営業を始める10日前までに警察署へ深夜酒類提供飲食店営業の届出。届出の店では接待ができず、接待するなら風俗営業の許可が要ります。漫画と解説でまとめました。',
  transcript: [
    '社長「ママが2号店を出すんだ」',
    'ママ「よろしくね」',
    'ママ「今度は朝まで」「お酒を出したいの」',
    '白石さん「0時すぎのお酒は」「届出が要るの」',
    'ママ「あら、知らなかった」',
    '白石さん「始める10日前までに」「警察署へ出すの」',
    'ミオ「ママの接客は？」',
    '白石さん「届出の店は接待なし」',
    '白石さん「接待するなら許可」「でも0時までなの」',
    'ミオ「どっちが合うか」「確かめましょう！」',
  ],
  related: { label: '許可か届出か、答えて目安を出す（無料ツール）', href: '/tools/fueiho-kyoka-check/' },
  basis: [
    { label: '愛知県警察「深夜における酒類提供飲食店営業営業開始届出」（10日前まで・警察署の生活安全課・営業できない地域）', url: 'https://www.pref.aichi.jp/police/shinsei/fuei/kyoka/hoan/shinyaeigyou.html' },
    { label: '警視庁「風俗営業等業種一覧」（1号・深夜酒類の定義）', url: 'https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/fuzoku/gyoshu_ichiran.html' },
    { label: '警察庁「風営適正化法等の解釈運用基準」（令和8年7月1日。接待は第2の4）', url: 'https://www.npa.go.jp/laws/notification/seian/hoan/hoantsutatu2/R080701kaisiyaku.pdf' },
    { label: '神奈川県警察「風俗営業等の規制概要と営業申請（届出）手続」（営業時間）', url: 'https://www.police.pref.kanagawa.jp/tetsuzuki/eigyokankei/fuzoku/mesd0017.html' },
  ],
  card: {
    heading: '0時すぎのお酒は、届出から',
    points: [
      '午前0時〜6時にお酒を出す飲食店（ふだん主食を出す店を除く）は、深夜酒類提供飲食店営業の届出が要る',
      '営業を始める日の10日前までに、営業所の警察署（生活安全課）へ。住居系の地域など営業できない所もある',
      '届出の店は接待できない。接待するなら風俗営業の許可が要り、許可の店は原則、午前0時〜6時は営業できない',
    ],
    cta: '接し方・営業時間を答えて許可か届出かの目安 →「風営法の許可？届出？チェック」（無料）',
    source: '愛知県警察 深夜酒類提供飲食店営業の届出、警察庁 風営法の解釈運用基準',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
