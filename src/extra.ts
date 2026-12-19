// 別枠（コンセプト外の試し）。メインの「企業がやらない小さな義務・手続きの道具」から外れる、一般向け・趣味寄りのもの（音楽・BGM・動画素材・遊びの道具など）を置く。
// 目的は2つ：どんな分野なら検索で人が来るかを見る市場調査と、自分たちで使う素材づくり（解説漫画のショート動画の BGM など）。
// 孤立ページの決まり（ops strategy/README.md「別枠」が正本）：
// - トップ・ヘッダー・フッター・一覧・ほかのページから**リンクしない**（scripts/check-prototypes.mjs --dist が見る）。sitemap には載せる（検索から来るかを見るため）
// - ページは Base の bare（サイトのメニューを出さず、運営者情報とプライバシーポリシーへの小さなリンクだけ）
// - 自社の SNS（@meru_soft_jp）では宣伝しない。素材として動画に使うのはよい
// - 計測は GA4 のページの場所 /extra/ と、イベント extra_use（label = <slug>:<何をしたか>）。日本からのアクセスだけで見る
// - 判定は公開から60日。見送りは closed: true（noindex にして sitemap から外す。ページは残す）
export interface ExtraItem {
  slug: string // URL（/extra/<slug>/）・GA4 の label の頭
  name: string
  description: string // 検索結果に出す1〜2文
  why: string // なぜメインのコンセプトの外か（ひとこと）
  startedAt: string // YYYY-MM-DD（公開した日。判定の起点）
  closed?: boolean // 見送り（noindex・sitemap から外す）
}

export const EXTRA: ExtraItem[] = [
  {
    slug: 'bgm',
    name: 'ショート動画に使えるフリーBGM',
    description: 'プログラムだけで作曲した、オリジナルの短いBGM。商用利用OK・クレジット不要で、MP3 と MIDI をダウンロードできます。',
    why: '一般向けの素材配布。義務・手続きの道具ではない。自社の解説漫画ショートの BGM を兼ねる',
    startedAt: '2026-12-18',
  },
  {
    slug: 'baken',
    name: '馬券の点数・合成オッズ計算機',
    description: 'ボックス・ながし・フォーメーションの点数と合計金額、オッズから均等買いの配分・合成オッズ・トリガミの買い目を計算します。予想はしません。無料・登録なし。',
    why: '一般向けの趣味の計算機（競馬）。義務・手続きの道具ではない。検索で人が来る分野かと、ドメインへの効き目を見る（2026-12-19 オーナー依頼）',
    startedAt: '2026-12-19',
  },
]

export const extraOf = (slug: string) => {
  const item = EXTRA.find((e) => e.slug === slug)
  if (!item) throw new Error(`src/extra.ts に ${slug} がありません`)
  return item
}

// BGM の一覧（音と MIDI は scripts/bgm/make-bgm.mjs が public/extra/bgm/ に作る。曲の中身は scripts/bgm/songs.mjs）
export interface BgmTrack {
  id: string // songs.mjs の id（ファイル名）
  title: string // 日本語の曲名
  titleEn: string // ファイルの中の曲名
  mood: string // どんな曲か
  use: string // 向いている使い方
  bpm: number
  seconds: number // 長さ（秒）
}

export const BGM: BgmTrack[] = [
  {
    id: 'asa-no-tsukue',
    title: 'あさの机',
    titleEn: 'Asa no Tsukue',
    mood: 'エレピとやわらかいベルの、ゆったりしたローファイ。主張が少なく、文字を読む邪魔をしない',
    use: '解説・勉強・作業の動画、スライドの説明、漫画のショート',
    bpm: 80,
    seconds: 50,
  },
  {
    id: 'aoi-memo',
    title: '青いメモ',
    titleEn: 'Aoi Memo',
    mood: '4つ打ち寄りの明るいポップ。テンポよく進む',
    use: '紹介・お知らせ・ハウツーの動画、商品やお店の短い紹介',
    bpm: 100,
    seconds: 41,
  },
]
