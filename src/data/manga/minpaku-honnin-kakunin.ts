import type { MangaItem } from '../../manga'

// 台本：/mnt/project-files/manga/episodes/017-minpaku-honnin/script.md（プロジェクトのフォルダ）。作画は ChatGPT（人の手作業）
export default {
  slug: 'minpaku-honnin-kakunin',
  no: 17,
  group: 'minpaku',
  title: '会わなきゃダメ？',
  topic: '民泊の本人確認',
  description: '無人チェックインの民泊でも、宿泊の開始までに一人ひとりの本人確認が要ります。対面でなくてもよい条件（顔と旅券の画像・家の中や近くからの発信）を、漫画と解説でまとめました。',
  transcript: [
    '緑川さん「無人チェックインにします！」',
    '緑川さん「鍵は箱に入れときます」',
    '白石さん「本人確認は要るの」',
    '緑川さん「会わなきゃダメですか？」',
    '白石さん「ビデオ通話でもいいの」「一人ひとりね」',
    'ミオ「パスポートも？」',
    '白石さん「顔と一緒に画面でね」',
    '白石さん「家の中の端末から」「つなぐのがポイント」',
    '緑川さん「確認して名簿に」「書きます！」',
  ],
  related: { label: '民泊の定期報告アシスト（無料プランあり）を見る', href: '/lab/minpaku-report/' },
  basis: [
    { label: '観光庁「住宅宿泊事業法施行要領（ガイドライン）」（令和6年12月24日改正。宿泊者名簿の本人確認）', url: 'https://www.mlit.go.jp/kankocho/minpaku/content/001622384.pdf' },
    { label: '観光庁 民泊制度ポータルサイト「住宅宿泊事業者の責務」（宿泊者名簿の備付け等）', url: 'https://www.mlit.go.jp/kankocho/minpaku/business/host/responsibility01.html' },
  ],
  card: {
    heading: '民泊の本人確認は、会わなくても',
    points: [
      '宿泊の開始までに、宿泊者それぞれの本人確認をする',
      '対面でなくてもよい。顔と旅券が画像で鮮明に見え、画像が届出住宅の中か近くから送られていると確かめられる方法で',
      '例は家に備えたテレビ電話・タブレット。確認した内容は宿泊者名簿へ（名簿は3年間保存）',
    ],
    cta: '名簿から定期報告の数字をまとめる →「民泊の定期報告アシスト」（無料プランあり）',
    source: '観光庁 住宅宿泊事業法施行要領（ガイドライン）',
  },
  publishedAt: '2026-12-21',
} satisfies MangaItem
