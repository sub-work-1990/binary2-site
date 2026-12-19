// 読みもの（解説記事）。検索から来た人を、題材のミニツールと有料のサービス（準備中の紹介ページ・テンプレ）へ案内する入口。
// - 中身は一般的な考え方に留め、法律の判断を言い切らない。数字は根拠を示せるものだけ書く
// - 「最安」「必ず」などの言い方はしない（promo/config.json の bannedPhrases と同じ考え方）
// - 記事の最後の案内（cta_click で数える）は、service があれば「ミニツール（tool）＋サービス（service）」を1つずつ、
//   無ければ /partner の相談へ1つだけ（サービスを作りたい方向けの記事）
export interface GuideLink {
  label: string // リンクの文言
  href: string // サイト内のパス（/tools/<slug>/・/lab/<slug>/ など。u() で BASE_PATH を付ける）
  lead?: string // service のボタンの前に出す一文（読んだ人が次にやりたいこと）
}

export interface GuideItem {
  slug: string // URL（/guides/<slug>/）と GA4 の label に使う
  title: string
  description: string
  publishedAt: string // YYYY-MM-DD
  tool?: GuideLink // 題材のミニツール
  service?: GuideLink // 案内先の有料サービスの紹介ページかテンプレ（あると /partner の案内の代わりになる）
}

export const GUIDES: GuideItem[] = [
  {
    slug: 'mitsumori-mikurabe',
    title: 'Webサービス・アプリ開発の見積もりの見比べ方',
    description: '開発会社やフリーランスから届いた見積もりを、作る範囲・3年間の総額・抜けやすい項目の3つで見比べる方法をまとめました。',
    publishedAt: '2026-12-16',
  },
  {
    slug: 'revenue-share',
    title: 'レベニューシェアで開発を頼むときに決めておくこと',
    description: '開発費の代わりに売上を分け合う「レベニューシェア」で開発を頼むときに、あとでもめないよう最初に決めておきたいことをまとめました。',
    publishedAt: '2026-12-16',
  },
  {
    slug: 'toriteki-freelance-hatchu',
    title: '取適法とフリーランス法の違いと見分け方｜発注メール1通で両方を満たす書き方',
    description: '2026年1月に始まった取適法（旧下請法）とフリーランス法の違い。発注する側の資本金・従業員数と相手でどちらが掛かるかの見分け方、発注書の記載事項の比べ表、両方を満たす発注メールの例、支払期日の数え方をまとめました。',
    publishedAt: '2026-12-18',
    tool: { label: 'フリーランス法の支払期日チェック（60日ルール）', href: '/tools/freelance-shiharai-kijitsu/' },
    service: { label: '発注書チェック（準備中のサービス）', href: '/lab/hatchu-check/', lead: '書いた発注文に書き漏れがないかをまとめて確かめたい方へ。' },
  },
  {
    slug: 'minpaku-gaikokugo-annai',
    title: '民泊の外国語の案内は義務？法7条・9条の8項目と英語のハウスルール文例',
    description: '民泊で外国人の宿泊者に外国語で伝える義務と英語の文例。設備・交通・災害時の連絡先・騒音・ごみ・火災など8項目を観光庁のガイドラインに沿って表にし、置き方（紙・タブレット・電話）、2026年7月の技術的助言、置く前のチェックリストもまとめました。',
    publishedAt: '2026-12-19',
    service: { label: 'ハウスガイド（準備中のサービス）', href: '/lab/minpaku-guide/', lead: 'ハウスルールを日本語で書くだけで、英語・中国語・韓国語の案内ページと部屋に貼るシートを作りたい方へ。' },
  },
]
