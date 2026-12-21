// 需要検証ダミー（準備中のサービスの事前登録ページ）。
// まだ作っていないサービスの説明ページを出し、訪問数と事前登録数で「作る価値があるか」を確かめる。
// - 存在しないものを「使える」と見せない。どのページも「準備中」「料金は予定」と明記し、お金は受け取らない
// - 他社の名前・ロゴ・デザイン・文章は使わない（同じジャンルの独自ページとして作る）
// - 事前登録のメールアドレスは「公開時のお知らせ1通」だけに使う（同意のチェック必須）
// - アイデアの段階（kind が 'service' でないもの）は検索に出さない（noindex）。訪問は SNS・ツールからの案内で集める
//   （中身の薄いページを量産すると、サイト全体の検索の評価が下がるため）。作ってある service の LP は検索に出す
// 判定のルールは ops の README「実験枠」を参照。期限が来たページは closed: true にして登録を止める
export interface LabItem {
  slug: string // URL（/lab/<slug>/）と GA4 の label に使う
  name: string
  tagline: string
  audience: string
  problem: string[] // 誰の、どんな面倒を解くか
  features: string[] // 予定している機能
  plan: string // 予定の料金（必ず「予定」と書く）
  basis: { label: string; url: string }[] // 根拠の法律・公的情報（無ければ空）
  startedAt: string // 計測の開始日（YYYY-MM-DD）
  kind?: 'service' | 'idea' // service＝作ってあり公開準備中（トップのサービス一覧から来る）、idea＝アイデア段階（既定）
  image?: string // 画面のイメージ（public/ からのパス）
  closed?: boolean // 計測を終えたら true（フォームを閉じる）
  order?: number // 一覧での並び（無ければ新しい順で後ろ）
  // 検索向けの題名（<title> の先頭）。人が検索する言葉（「民泊 定期報告」など）を前に置く。無ければ「名前（準備中）」
  // ページの見出し（h1）は name のまま。準備中であることは説明文（description）と本文で必ず伝える
  seoTitle?: string
  // よくある質問（ページの下と FAQPage の構造化データに出す）。「いつから」「料金」「だれ向け」は自動で足すので、
  // ここにはその業務の質問だけを書く（根拠の basis に書いてある事実の範囲で。法律の判断を言い切らない）
  faqs?: { q: string; a: string }[]
  // 先行版（無料で先に試してもらう）の申し込み。あるときは事前登録のかわりに「先行版の申し込み」と「払ってよい値段の1問」を出す。
  // 値段の答えは GA4 の lab_signup の label（<slug>:<value>）にだけ入れ、フォーム（Formspree）には送らない（取得する情報を増やさないため）
  earlyAccess?: {
    title: string // 例：先行版（無料・2週間）
    points: string[] // 先行版で何が届くか・期間・始める時期（予定と書く）
    priceOptions: { value: string; label: string }[] // 払ってよい値段の選択肢。value は GA4 の label に入る英数字
    sample?: { image: string; alt: string; caption: string } // 届くメールの見本（public/ からのパス）
  }
}

// よくある質問：業務の質問（faqs）＋どのページにも出す3つ（公開の時期・料金・だれ向け）。ページの Q&A と FAQPage で同じ文にする
export const labFaqs = (item: LabItem): { q: string; a: string }[] => [
  ...(item.faqs ?? []),
  { q: `${item.name}はいつから使えますか？`, a: 'いまは準備中で、まだご利用いただけません。このページの事前登録にメールアドレスを入れていただくと、公開の予定が決まったときにお知らせします。' },
  { q: `${item.name}の料金はいくらですか？`, a: `${item.plan}。内容と料金は予定で、公開のときに決めてお知らせします。` },
  { q: `${item.name}はどんな人に向いていますか？`, a: `${item.audience}を想定しています。${item.features[0]}。` },
]

// 1件ごとに src/data/lab/<slug>.ts に置く（export default { ... } satisfies LabItem）。
// 1つの配列に足していくと、同じ夜に作った試作の PR 同士がぶつかるため。
// 並び：order（小さい順、無いものは後ろ）→ startedAt の新しい順 → slug
const modules = import.meta.glob<{ default: LabItem }>('./data/lab/*.ts', { eager: true })
export const LAB: LabItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || b.startedAt.localeCompare(a.startedAt) || a.slug.localeCompare(b.slug))
