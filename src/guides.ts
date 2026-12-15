// 読みもの（サービスを作りたい方向けの解説記事）。検索から来た人を /partner へ案内する入口。
// - 中身は一般的な考え方に留め、法律の判断を言い切らない。数字は根拠を示せるものだけ書く
// - 「最安」「必ず」などの言い方はしない（promo/config.json の bannedPhrases と同じ考え方）
// - 記事の最後で /partner の相談へ1つだけ案内する（cta_click で数える）
export interface GuideItem {
  slug: string // URL（/guides/<slug>/）と GA4 の label に使う
  title: string
  description: string
  publishedAt: string // YYYY-MM-DD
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
]
