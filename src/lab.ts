// サービスの紹介ページ（/lab/<slug>/）。準備中のサービスは事前登録（需要検証ダミー）、公開したサービス（live）は本体の無料登録へ案内する。
// まだ作っていないサービスの説明ページを出し、訪問数と事前登録数で「作る価値があるか」を確かめる。
// - 存在しないものを「使える」と見せない。live の無いページは「準備中」「料金は予定」と明記し、お金は受け取らない
// - 本体を公開したら live を入れる。バッジ・ボタン・よくある質問・一覧・窓口・トップが「公開中」に変わる。止めたら live を消す
// - 他社の名前・ロゴ・デザイン・文章は使わない（同じジャンルの独自ページとして作る）
// - 事前登録のメールアドレスは「公開時のお知らせ1通」だけに使う（同意のチェック必須）
// - アイデアの段階（kind が 'service' でないもの）は検索に出さない（noindex）。訪問は SNS・ツールからの案内で集める
//   （中身の薄いページを量産すると、サイト全体の検索の評価が下がるため）。作ってある service の LP は検索に出す
// 判定のルールは ops の README「実験枠」を参照。期限が来たページは closed: true にして登録を止める
export interface LabFaq { q: string; a: string; link?: { href: string; label: string } }
// このサービスを使わなくても足りる場面の案内（LabFree.astro）
export interface LabFree { title: string; rows: { want: string; use: string; link?: { href: string; label: string } }[] }

export interface LabItem {
  slug: string // URL（/lab/<slug>/）と GA4 の label に使う
  name: string
  tagline: string
  audience: string
  problem: string[] // 誰の、どんな面倒を解くか
  features: string[] // 予定している機能
  // 先頭のすぐ下に出す「選ばれる理由」（3つまで）。他社の名前や優劣は書かず、うちができること（body）と、できないこと・自分ですること（note）を並べる
  points?: { title: string; body: string; note: string }[]
  plan: string // 料金（有料プランの申し込みを受け付けるまでは必ず「予定」と書く）
  basis: { label: string; url: string }[] // 根拠の法律・公的情報（無ければ空）
  startedAt: string // 計測の開始日（YYYY-MM-DD）
  updatedAt?: string // 中身を大きく直した日（YYYY-MM-DD）。sitemap の lastmod に出る
  kind?: 'service' | 'idea' // service＝作ってあり公開準備中（トップのサービス一覧から来る）、idea＝アイデア段階（既定）
  // 本体が公開されて登録できるサービスだけに入れる。url は末尾の / なし。free は無料プランでできる量（本体の料金表と同じにする）。
  // paid は有料プランの申し込み：open＝受付中、soon＝準備中（料金は予定）。tools の scripts/launch/modes.json の live／free に合わせる
  live?: { url: string; free: string; paid: 'open' | 'soon' }
  image?: string // 画面のイメージ（public/ からのパス）
  closed?: boolean // 計測を終えたら true（フォームを閉じる）
  order?: number // 一覧での並び（無ければ新しい順で後ろ）
  // 検索向けの題名（<title> の先頭）。人が検索する言葉（「民泊 定期報告」など）を前に置く。無ければ「名前（準備中）」
  // ページの見出し（h1）は name のまま。準備中であることは説明文（description）と本文で必ず伝える
  seoTitle?: string
  // 検索結果の説明文。無ければ tagline・audience・plan から作る。answer（検索した人が最初に知りたいこと）から始める
  seoDescription?: string
  // 先頭のすぐ下に出す「そのまま使える例文」（LabExamples.astro）。easy（やさしい日本語。無くてもよい）は {漢字|かんじ} でふりがなを付ける。
  // tr は訳。copy を true にすると、言語ごとに全部の例文をまとめてコピーするボタンを出す
  // free は、このサービスを使わなくても公的な無料の素材などで足りる場面の案内
  examples?: {
    title: string
    lead: string
    jaLabel: string // 日本語の行の見出し（「元の貼り紙」「日本語」など）
    copy?: boolean
    rows: { ja: string; easy?: string; tr: { lang: string; label: string; text: string }[] }[]
    note: string
    cta: string
    free: LabFree
  }
  // 先頭のすぐ下に出す計算の例（LabWorked.astro）。表は1列目が行の見出し。数字はサービスの計算と同じになることを確かめて書く
  worked?: {
    title: string
    lead: string
    tables: { title: string; head: string[]; rows: string[][] }[]
    note: string
    cta: string
    free: LabFree
  }
  // よくある質問（ページの下と FAQPage の構造化データに出す）。「いつから」「料金」「だれ向け」は自動で足すので、
  // ここにはその業務の質問だけを書く（根拠の basis に書いてある事実の範囲で。法律の判断を言い切らない）
  // link は答えの下に出すサイト内のリンク（構造化データには入れない）
  faqs?: LabFaq[]
  // 先行版（無料で先に試してもらう）の申し込み。あるときは事前登録のかわりに「先行版の申し込み」と「払ってよい値段の1問」を出す。
  // 値段の答えは GA4 の lab_signup の label（<slug>:<value>）にだけ入れ、フォーム（Formspree）には送らない（取得する情報を増やさないため）
  earlyAccess?: {
    title: string // 例：先行版（無料・2週間）
    points: string[] // 先行版で何が届くか・期間・始める時期（予定と書く）
    priceOptions: { value: string; label: string }[] // 払ってよい値段の選択肢。value は GA4 の label に入る英数字
    sample?: { image: string; alt: string; caption: string } // 届くメールの見本（public/ からのパス）
  }
}

// 公開したサービスの「使えるか」「料金」の答え
const liveFaqs = (item: LabItem, live: NonNullable<LabItem['live']>) => [
  { q: `${item.name}はもう使えますか？`, a: `はい、公開中です。メールアドレスだけで登録でき、無料プラン（${live.free}）から使えます。無料プランにクレジットカードの登録は要りません。` },
  { q: `${item.name}の料金はいくらですか？`, a: live.paid === 'open' ? `${item.plan}。有料プランは管理画面からいつでも解約できます。` : `${item.plan}。有料プランが始まるまでは無料プランだけで、お金はかかりません。` },
]

// よくある質問：業務の質問（faqs）＋どのページにも出す3つ（公開の時期・料金・だれ向け）。ページの Q&A と FAQPage で同じ文にする
export const labFaqs = (item: LabItem): LabFaq[] => [
  ...(item.faqs ?? []),
  ...(item.live ? liveFaqs(item, item.live) : [
  { q: `${item.name}はいつから使えますか？`, a: 'いまは準備中で、まだご利用いただけません。このページの事前登録にメールアドレスを入れていただくと、公開の予定が決まったときにお知らせします。' },
  { q: `${item.name}の料金はいくらですか？`, a: `${item.plan}。内容と料金は予定で、公開のときに決めてお知らせします。` },
  ]),
  { q: `${item.name}はどんな人に向いていますか？`, a: `${item.audience}を想定しています。${item.features[0]}。` },
]

// 1件ごとに src/data/lab/<slug>.ts に置く（export default { ... } satisfies LabItem）。
// 1つの配列に足していくと、同じ夜に作った試作の PR 同士がぶつかるため。
// 並び：order（小さい順、無いものは後ろ）→ startedAt の新しい順 → slug
const modules = import.meta.glob<{ default: LabItem }>('./data/lab/*.ts', { eager: true })
export const LAB: LabItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || b.startedAt.localeCompare(a.startedAt) || a.slug.localeCompare(b.slug))

// 紹介ページの状態のバッジ（一覧・窓口・トップで同じ言葉にする）
export const labBadge = (item: LabItem) => (item.live ? '公開中' : '準備中')
